// Two boards of the grid game. Host-picks mode: a TV, the host's phone and the two leaders' phones play a board of
// Bangla words to the end, with clues typed now and then (checking the number + 1 limit), a cancelled mis-tap, a host
// "End turn" and the leader's hide-colours toggle. Only the words are in Bangla: the phones (the host's with Polashi's
// language set to Bangla) and the TV show everything else in English. Everyone-votes mode: six phones join, one picks
// a team, the host shuffles the teams and picks leaders, and the guessers vote words open (checking the live markers on teammates' phones and the TV),
// vote a turn to an end, and finally vote for the assassin. Every view the server sends to the TV and to a phone that
// isn't leading a team is checked for the colour of a hidden card, and so are their screens.
// Then who is in a board, with phones as plain WebSocket clients in vote mode: an offline guesser is waited for (and the
// host told); a newcomer watches; a kicked guesser's vote is dropped and only the next vote settles it; a kicked
// leader loses the key and the host picks a new one; a leaver comes back by name to watch; a ban keeps token, phone and
// name out until unbanned; everyone here plays the next board and is in the next lobby, where kick and ban work too.
// Set E2E_SHOTS to a folder to save screenshots of the TV and phones along the way.
import { mkdirSync } from 'node:fs';
import { banglaOutsideWords, phone, saveScreens, sleep, visible } from '../lib.mjs';
import { until as wsUntil, wsRoom } from '../ws.mjs';

const SHOTS = process.env.E2E_SHOTS;
const PHONE = { deviceScaleFactor: 2 };
const CLUE = 'Signal';
const other = (team) => (team === 'a' ? 'b' : 'a');

async function until(check, what, ms = 10_000) {
  const end = Date.now() + ms;
  for (;;) {
    const value = await check();
    if (value) return value;
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await sleep(100);
  }
}

/** One game's bookkeeping: the latest view each screen got, and every key leak seen. */
function session() {
  const views = new Map();
  const problems = [];
  let frames = 0;
  const watch = (page, who) =>
    page.on('websocket', (ws) =>
      ws.on('framereceived', ({ payload }) => {
        let msg;
        try {
          msg = JSON.parse(payload);
        } catch {
          return;
        }
        if (msg.type !== 'view' || msg.view?.kind !== 'grid') return;
        const v = msg.view;
        views.set(who, v);
        frames += 1;
        if (!v.board || v.phase !== 'play' || v.you?.leader) return;
        const leaked = v.board.cards.filter((c) => !c.revealed && c.kind !== null).length;
        if (leaked) problems.push(`${who} was sent the colour of ${leaked} hidden cards`);
      }),
    );
  return { views, problems, watch, frames: () => frames };
}

async function shot(page, name) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
}

async function openTv(browser, base, code, s, errors) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  const tv = await ctx.newPage();
  tv.on('pageerror', (e) => errors.push(`tv: ${e.message}`));
  s.watch(tv, 'tv');
  await tv.goto(`${base}/tv/${code}`);
  return tv;
}

/** `lang` presets Polashi's language on the phone, which the grid game ignores. */
async function join(browser, base, code, name, s, errors, lang = 'en') {
  const p = await phone(browser, errors, lang, PHONE);
  p.name = name;
  s.watch(p.page, name);
  await p.page.goto(`${base}/play/${code}`);
  await p.page.getByPlaceholder('Your name').fill(name);
  await p.page.getByRole('button', { name: 'Join', exact: true }).click();
  await p.page.getByText(`· ${code}`).first().waitFor();
  return p;
}

async function newRoom(base) {
  const { code } = await (await fetch(`${base}/api/rooms`, { method: 'POST', body: JSON.stringify({ game: 'grid' }) })).json();
  const info = await (await fetch(`${base}/api/rooms/${code}`)).json();
  if (info.game !== 'grid') throw new Error(`room reports game ${info.game}`);
  return code;
}

/** No screen but a leader's may mark a hidden card with its colour while a board is on. */
async function checkScreens(s, pages) {
  for (const [who, page] of pages) {
    const v = s.views.get(who);
    if (v?.phase !== 'play' || v.you?.leader) continue;
    const marked = () => page.locator('li[data-card][data-kind]:not([data-revealed])').count();
    if (!(await marked())) continue;
    // The newest view can arrive a moment before the screen redraws (e.g. a leader just replaced): look again once it
    // has, and only then count it, if the view still says this phone doesn't lead.
    await sleep(800);
    const now = s.views.get(who);
    const still = await marked();
    if (still && now?.phase === 'play' && !now.you?.leader) s.problems.push(`${who}'s screen marks ${still} hidden cards`);
  }
}

/** The leader of the turn types a clue, and the TV shows it. */
async function typeClue(s, leader, count) {
  const tv = s.views.get('tv');
  if (tv.board.cards.some((c) => c.word.toLowerCase() === CLUE.toLowerCase())) return false;
  const page = leader.page;
  await page.getByPlaceholder('One word').fill(CLUE);
  await page.getByRole('group', { name: 'Number' }).getByRole('button', { name: String(count), exact: true }).click();
  await page.getByRole('button', { name: /Show on TV/ }).click();
  await until(() => s.views.get('tv')?.board?.clue?.word === CLUE, 'the clue on the TV');
  return true;
}

/**
 * What a reveal must do, worked out from the leader's key before it happens, checked against the TV's view after.
 * Returns 'limit' when the turn ended because the typed clue's guesses ran out.
 */
function checkReveal(before, after, kinds, card) {
  const team = before.board.turn;
  const kind = kinds[card];
  const tvCard = after.board.cards[card];
  if (!tvCard.revealed || tvCard.kind !== kind) throw new Error(`card ${card} shows ${tvCard.kind} on the TV, the key says ${kind}`);
  const left = (t) => after.board.cards.filter((c, i) => kinds[i] === t && !c.revealed).length;
  if (kind === 'assassin') {
    if (after.phase !== 'over' || after.board.winner !== other(team) || after.board.ending !== 'assassin') throw new Error('the assassin did not end the board');
    return 'assassin';
  }
  for (const t of ['a', 'b']) {
    if (left(t) === 0) {
      if (after.phase !== 'over' || after.board.winner !== t) throw new Error(`${t} found every word but did not win`);
      return 'won';
    }
  }
  if (after.phase !== 'play') throw new Error(`the board ended after a ${kind} card`);
  if (kind !== team) {
    if (after.board.turn !== other(team)) throw new Error(`a ${kind} card did not end ${team}'s turn`);
    return 'miss';
  }
  const limit = before.board.clue && before.board.guesses + 1 >= before.board.clue.count + 1;
  if (after.board.turn !== (limit ? other(team) : team)) throw new Error(`after a right guess the turn is ${after.board.turn} (clue ${JSON.stringify(before.board.clue)}, ${before.board.guesses} guesses before)`);
  return limit ? 'limit' : 'hit';
}

const hidden = (v, kinds, kind) => v.board.cards.flatMap((c, i) => (!c.revealed && kinds[i] === kind ? [i] : []));

async function hostMode(browser, base, artifacts, errors) {
  const s = session();
  const code = await newRoom(base);
  const tv = await openTv(browser, base, code, s, errors);
  const host = await join(browser, base, code, 'Hana Host', s, errors, 'bn');
  const ada = await join(browser, base, code, 'Ada', s, errors);
  const ben = await join(browser, base, code, 'Benedict Long-Name', s, errors);
  const phones = [host, ada, ben];
  const pages = [['tv', tv], ...phones.map((p) => [p.name, p.page])];
  /** With a board of Bangla words, every screen's interface is still English. */
  let englishChecks = 0;
  const checkEnglish = async (where) => {
    for (const [who, page] of pages) {
      const bangla = await banglaOutsideWords(page, phones.map((p) => p.name));
      if (bangla) throw new Error(`${who} shows Bangla outside the words ${where}: ${bangla}`);
    }
    englishChecks += 1;
  };
  try {
    const h = host.page;
    await h.getByRole('button', { name: 'বাংলা', exact: true }).click();
    await h.getByRole('button', { name: 'Hard', exact: true }).click();
    await until(() => s.views.get('tv')?.settings.hardness === 'hard', 'the hard setting');
    if (!(await h.getByRole('button', { name: 'Choose a leader for each team' }).isDisabled())) throw new Error('Start was allowed without leaders');
    await h.locator('[data-team="a"]').getByRole('button', { name: 'Ada', exact: true }).click();
    await h.locator('[data-team="b"]').getByRole('button', { name: ben.name, exact: true }).click();
    await until(() => s.views.get('tv')?.leaders.b, 'both leaders');
    await shot(tv, 'tv-lobby');
    await h.getByRole('button', { name: 'Start', exact: true }).click();
    // The TV can hear of the board a moment before the phones do.
    await until(() => ['tv', 'Ada', 'Hana Host', ben.name].every((who) => s.views.get(who)?.phase === 'play'), 'the board');
    const leaderOf = (team) => (s.views.get('tv').leaders[team] === s.views.get('Ada').you.id ? ada : ben);
    const kinds = s.views.get('Ada').board.cards.map((c) => c.kind);
    if (kinds.some((k) => k === null)) throw new Error("a leader's phone has no key");
    if (!s.views.get('tv').board.cards.every((c) => /^[\u0980-\u09FF]+$/.test(c.word))) throw new Error('the board is not in Bangla');
    const tvCells = await tv.locator('li[data-card]').allInnerTexts();
    if (tvCells.length !== 25 || !tvCells.every((w) => /^[\u0980-\u09FF]+$/.test(w.trim()))) throw new Error(`the TV's board is not in Bangla: ${tvCells.join(', ')}`);
    await checkEnglish('on the first turn');
    if (s.views.get('Hana Host').board.cards.some((c) => c.kind !== null)) throw new Error("the host's phone got the key");
    // Before the first clue, the host swaps a word nobody knows: the card keeps its colour, and every screen gets the new word.
    if (await ada.page.getByRole('button', { name: /Replace a word/ }).count()) throw new Error('a leader can replace words');
    const dealt = s.views.get('tv').board.cards.map((c) => c.word);
    await h.getByRole('button', { name: /Replace a word/ }).click();
    await h.locator('li[data-card="4"] button').click();
    await h.getByRole('button', { name: 'Replace', exact: true }).waitFor();
    await shot(h, 'phone-host-replace');
    await h.getByRole('button', { name: 'Replace', exact: true }).click();
    const swapped = await until(() => (s.views.get('tv').board.cards[4].word !== dealt[4] ? s.views.get('tv').board.cards[4].word : null), 'the word to be replaced');
    if (dealt.includes(swapped) || !/^[\u0980-\u09FF]+$/.test(swapped)) throw new Error(`replaced "${dealt[4]}" with "${swapped}"`);
    await until(() => ['Ada', ben.name, 'Hana Host'].every((who) => s.views.get(who).board.cards[4].word === swapped), 'the new word on every phone');
    if (s.views.get('Ada').board.cards.some((c, i) => c.kind !== kinds[i])) throw new Error('replacing a word changed the key');
    await h.locator('li[data-card]').nth(4).getByText(swapped).waitFor();
    await h.getByRole('button', { name: 'Done', exact: true }).click();

    const tally = { hit: 0, miss: 0, limit: 0, cancelled: 0, ended: 0, clues: 0 };
    let hidOnce = false;
    // The host's phone and the TV describe the same moment of the board (on a slow network, one view lands later).
    const sameBoard = (x, y) =>
      x?.phase === y?.phase && x?.board?.turn === y?.board?.turn && x?.board?.guesses === y?.board?.guesses && x?.board?.cards.filter((c) => c.revealed).length === y?.board?.cards.filter((c) => c.revealed).length;
    for (let step = 0; step < 90; step++) {
      await until(() => sameBoard(s.views.get('Hana Host'), s.views.get('tv')), "the host's phone to catch up with the TV");
      const before = s.views.get('tv');
      if (before.phase !== 'play') break;
      const turn = before.board.turn;

      if (before.board.guesses === 0 && !before.board.clue && step % 3 === 0) {
        const count = Math.min(2, hidden(before, kinds, turn).length);
        const leader = leaderOf(turn);
        if (await typeClue(s, leader, count)) {
          tally.clues += 1;
          if (!(await tv.locator('[data-clue]').innerText()).includes(CLUE)) throw new Error('the TV does not show the clue');
          if (tally.clues === 1) {
            // Play has started: no more swapping words.
            await until(async () => !(await h.getByRole('button', { name: /Replace a word/ }).count()), 'Replace a word to go');
            await checkEnglish('with a clue on the TV');
            await shot(tv, 'tv-clue');
            await shot(leader.page, 'phone-leader');
          }
          continue;
        }
      }

      if (!hidOnce) {
        // The leader can hide the colours, e.g. while someone looks over their shoulder.
        hidOnce = true;
        await ada.page.getByRole('button', { name: /Hide colours/ }).click();
        await ada.page.getByText('Colours hidden').waitFor();
        if (await ada.page.locator('li[data-card] .text-sun, li[data-card] .ring-mafia').count()) throw new Error('hidden colours still show');
        await ada.page.getByRole('button', { name: /Show colours/ }).click();
      }

      // A confirm stays open when another word is revealed meanwhile (here from a second phone on the host's seat), and
      // closes once its own word is revealed.
      if (step === 2 && hidden(before, kinds, turn).length >= 3) {
        const [mine, meanwhile] = hidden(before, kinds, turn);
        const token = await h.evaluate((c) => localStorage.getItem(`sus.token.${c}`), code);
        const second = new WebSocket(`${base.replace(/^http/, 'ws')}/api/rooms/${code}/ws?token=${token}`);
        await new Promise((r) => (second.onopen = r));
        const reveal = async (card) => {
          second.send(JSON.stringify({ type: 'command', command: { type: 'admin', action: { kind: 'reveal', card, team: turn } } }));
          await until(() => s.views.get('Hana Host')?.board.cards[card].revealed, `card ${card} to be revealed`);
          await sleep(300);
        };
        await h.locator(`li[data-card="${mine}"] button`).click();
        const sheet = h.getByRole('button', { name: 'Reveal', exact: true });
        await sheet.waitFor();
        await reveal(meanwhile);
        if (!(await visible(sheet))) throw new Error('the confirm closed when another word was revealed');
        await reveal(mine);
        if (await visible(sheet)) throw new Error('the confirm stayed open after its own word was revealed');
        second.close();
        tally.kept = 1;
        continue;
      }

      // A mis-tap, cancelled.
      if (step === 1) {
        const card = before.board.cards.findIndex((c) => !c.revealed);
        await h.locator(`li[data-card="${card}"] button`).click();
        await shot(h, 'phone-host-confirm');
        await h.getByRole('button', { name: 'Cancel', exact: true }).click();
        await sleep(300);
        if (s.views.get('tv').board.cards[card].revealed) throw new Error('a cancelled tap revealed a card');
        tally.cancelled += 1;
      }

      // The host ends a turn by hand once a guess has been made.
      if (before.board.guesses > 0 && tally.ended === 0 && !before.board.clue) {
        await h.getByRole('button', { name: /^⏭ End turn$/ }).click();
        await h.getByRole('button', { name: 'End turn', exact: true }).click();
        await until(() => s.views.get('tv').board.turn !== turn, 'the turn to end');
        tally.ended += 1;
        continue;
      }

      // The team mostly finds its own words; now and then it hits a bystander or the other team's word.
      const own = hidden(before, kinds, turn);
      const wrong = [...hidden(before, kinds, 'neutral'), ...hidden(before, kinds, other(turn))];
      const card = Math.random() < 0.8 || !wrong.length ? own[0] : wrong[Math.floor(Math.random() * wrong.length)];
      await h.locator(`li[data-card="${card}"] button`).click();
      await h.getByRole('button', { name: 'Reveal', exact: true }).click();
      const after = await until(() => (s.views.get('tv').board.cards[card].revealed ? s.views.get('tv') : null), `card ${card} to be revealed`);
      const outcome = checkReveal(before, after, kinds, card);
      tally[outcome] = (tally[outcome] ?? 0) + 1;
      if (step === 2) await shot(tv, 'tv-play');
      await checkScreens(s, pages);
    }

    const end = s.views.get('tv');
    if (end.phase !== 'over') throw new Error('the host-mode board did not finish');
    await tv.locator('li[data-card][data-kind]').nth(24).waitFor();
    // The TV is in English, whatever the words' language.
    if (!(await tv.getByText(/(Gold|Purple) wins!$/).first().isVisible())) throw new Error('the TV has no winner headline');
    await checkEnglish('at the end of the board');
    await shot(tv, 'tv-over');
    await h.getByRole('button', { name: 'New board', exact: true }).waitFor();
    if (await ada.page.getByRole('button', { name: 'New board' }).count()) throw new Error('a leader can deal a new board');
    if (!tally.clues) throw new Error('no clue was typed');
    if (s.problems.length) throw new Error(s.problems.slice(0, 3).join(' | '));
    return `host mode, hard board of Bangla words (one replaced before play), English on every screen (${englishChecks} checks): ${tally.hit ?? 0} right, ${tally.miss ?? 0} wrong, ${tally.limit} clue limits, ${tally.clues} clues, ${tally.ended} turn ended by the host, ${tally.kept ? 'a confirm kept through another reveal' : 'no confirm overlap (too few words)'}, won by ${end.board.winner}; ${s.frames()} views checked`;
  } catch (error) {
    await saveScreens(artifacts, pages.map(([, page]) => page));
    throw error;
  }
}

async function voteMode(browser, base, artifacts, errors) {
  const s = session();
  const code = await newRoom(base);
  const tv = await openTv(browser, base, code, s, errors);
  const names = ['Hana Host', 'Ada', 'Benedict Long-Name', 'Cleo', 'Dev', 'Esme'];
  const phones = [];
  for (const name of names) phones.push(await join(browser, base, code, name, s, errors));
  const byName = new Map(phones.map((p) => [p.name, p]));
  const pages = [['tv', tv], ...phones.map((p) => [p.name, p.page])];
  try {
    const h = phones[0].page;
    await h.getByRole('button', { name: 'English', exact: true }).click();
    await h.getByRole('button', { name: 'Everyone votes', exact: true }).click();
    // A player picks a team themselves.
    await phones[3].page.getByRole('button', { name: 'Join Purple', exact: true }).click();
    await until(() => s.views.get('tv')?.players.find((p) => p.name === 'Cleo')?.team === 'b', 'Cleo on Purple');
    await h.getByRole('button', { name: /Shuffle teams/ }).click();
    await until(() => s.views.get('tv').players.every((p) => p.team), 'everyone on a team');
    for (const team of ['a', 'b']) await h.locator(`[data-team="${team}"]`).getByRole('button', { name: /^Make leader/ }).first().click();
    await until(() => s.views.get('tv').leaders.a && s.views.get('tv').leaders.b, 'two leaders');
    await shot(h, 'phone-host-lobby-vote');
    await shot(tv, 'tv-lobby-vote');
    await h.getByRole('button', { name: 'Start', exact: true }).click();
    // The TV can hear of the board a moment before the phones do.
    await until(() => s.views.get('tv')?.phase === 'play' && names.every((who) => s.views.get(who)?.phase === 'play'), 'the board');

    const tvView = () => s.views.get('tv');
    const nameOf = (id) => tvView().players.find((p) => p.id === id).name;
    const leaderOf = (team) => byName.get(nameOf(tvView().leaders[team]));
    const kinds = s.views.get(leaderOf('a').name).board.cards.map((c) => c.kind);
    const tally = { hit: 0, miss: 0, limit: 0, votedEnd: 0, hostEnd: 0, markers: 0 };
    let reveals = 0;

    for (let step = 0; step < 40; step++) {
      const before = tvView();
      if (before.phase !== 'play') break;
      const turn = before.board.turn;
      const expected = tvView().players.filter((p) => p.team === turn && !p.leader).length;
      const canVote = () => phones.filter((p) => s.views.get(p.name)?.you?.canVote && s.views.get(p.name)?.board?.turn === turn);
      // The TV can hear of a new turn a moment before the phones do.
      await until(() => canVote().length === expected, `${expected} phones able to vote`).catch(() => {
        throw new Error(`${canVote().length} phones can vote, expected ${expected}`);
      });
      if (expected < 1) throw new Error('nobody on the team can vote');
      const guessers = canVote();
      // The other team's phones have nothing to tap.
      const outsider = phones.find((p) => s.views.get(p.name).you.team === other(turn) && !s.views.get(p.name).you.leader && !s.views.get(p.name).you.isHost);
      if (outsider && (await outsider.page.locator('li[data-card] button').count())) throw new Error(`${outsider.name} can tap words on the other team's turn`);

      if (step === 0) {
        await typeClue(s, leaderOf(turn), 1);
        continue;
      }

      // The host ends one turn directly (as long as the host isn't voting on it).
      if (tally.hostEnd === 0 && !guessers.some((g) => g.name === 'Hana Host') && before.board.guesses > 0) {
        await h.getByRole('button', { name: /^⏭ End turn$/ }).click();
        await h.getByRole('button', { name: 'End turn', exact: true }).click();
        await until(() => tvView().board.turn !== turn, 'the host to end the turn');
        tally.hostEnd += 1;
        continue;
      }

      // The guessers vote the turn to an end once.
      if (tally.votedEnd === 0 && before.board.guesses > 0 && reveals >= 2) {
        for (const g of guessers) await g.page.getByRole('button', { name: /Vote to end turn/ }).click();
        await until(() => tvView().board.turn !== turn, 'the vote to end the turn');
        tally.votedEnd += 1;
        continue;
      }

      const own = hidden(before, kinds, turn);
      const card = reveals >= 6 ? kinds.indexOf('assassin') : reveals === 3 ? hidden(before, kinds, 'neutral')[0] : own[0];
      // The vote that would reveal a word asks first; cancelling it sends nothing.
      const vote = async (g) => {
        await g.page.locator(`li[data-card="${card}"] button`).click();
        const confirm = g.page.getByRole('button', { name: 'Reveal', exact: true });
        if (!(await visible(confirm))) return;
        if (!tally.cancelled) {
          await g.page.getByRole('button', { name: 'Cancel', exact: true }).click();
          if (tvView().board.cards[card].revealed) throw new Error('a cancelled deciding vote revealed the word');
          tally.cancelled = 1;
          await g.page.locator(`li[data-card="${card}"] button`).click();
        }
        await confirm.click();
      };
      // The first vote shows as a marker for teammates and on the TV, and reveals nothing on its own.
      if (guessers.length === 1) await vote(guessers[0]);
      else await guessers[0].page.locator(`li[data-card="${card}"] button`).click();
      if (guessers.length > 1) {
        await until(() => tvView().board.votes.length === 1, 'the first vote');
        await tv.locator(`li[data-card="${card}"] [data-votes="1"]`).waitFor({ timeout: 5000 });
        const mark = await guessers[1].page.locator(`li[data-card="${card}"] [data-votes="1"]`).innerText({ timeout: 5000 });
        if (mark.trim() !== guessers[0].name[0].toUpperCase()) throw new Error(`a teammate sees the vote marked "${mark}"`);
        if (tvView().board.cards[card].revealed) throw new Error('one vote of several revealed a word');
        tally.markers += 1;
        if (tally.markers === 1) {
          await shot(tv, 'tv-votes');
          await shot(guessers[1].page, 'phone-voter');
        }
        for (const g of guessers.slice(1, tvView().board.needed)) await vote(g);
      }
      const after = await until(() => (tvView().board.cards[card].revealed ? tvView() : null), `the vote to reveal card ${card}`);
      const outcome = checkReveal(before, after, kinds, card);
      tally[outcome] = (tally[outcome] ?? 0) + 1;
      reveals += 1;
      await checkScreens(s, pages);
    }

    const end = tvView();
    if (end.phase !== 'over' || end.board.ending !== 'assassin') throw new Error(`the vote-mode board ended with ${end.board?.ending}`);
    await tv.getByText(/found the assassin/).first().waitFor();
    if ((await tv.locator('li[data-card][data-kind]').count()) !== 25) throw new Error('the TV does not show the full key at the end');
    await shot(tv, 'tv-over-assassin');
    if (!tally.votedEnd || !tally.hostEnd || !tally.markers || !tally.cancelled) throw new Error(`not every vote check ran: ${JSON.stringify(tally)}`);
    if (s.problems.length) throw new Error(s.problems.slice(0, 3).join(' | '));
    return `vote mode: ${reveals} words voted open, a turn voted to an end, one ended by the host, ${tally.markers} vote markers checked, ended by the assassin; ${s.frames()} views checked`;
  } catch (error) {
    await saveScreens(artifacts, pages.map(([, page]) => page));
    throw error;
  }
}

async function roomRules(base) {
  const room = await wsRoom(base, { game: 'grid' });
  const { open, admin, command, attempt } = room;
  const errorOf = async (p, cmd) => (await attempt(p, cmd)) ?? 'no error';
  const problems = [];
  // Every view any phone gets: no hidden card's colour unless it's a current leader's, mid-board.
  const watch = (p) =>
    p.socket.addEventListener('message', (e) => {
      const msg = JSON.parse(e.data);
      const v = msg.type === 'view' ? msg.view : null;
      if (!v?.board || v.phase !== 'play') return;
      const leaked = v.board.cards.filter((c) => !c.revealed && c.kind !== null).length;
      if (leaked && (!v.you?.leader || v.you.out)) problems.push(`${p.name} (${v.you?.out ?? 'in'}) was sent ${leaked} hidden colours`);
    });
  const join = async (args) => {
    const r = await open(args);
    if (r.ok) watch(r.p);
    return r;
  };
  try {
    const names = ['Hana', 'Ada', 'Abe', 'Amy', 'Bo', 'Bill', 'Bea'];
    const phones = [];
    for (const name of names) {
      const r = await join({ name });
      if (!r.ok) throw new Error(`${name} couldn't join: ${r.error}`);
      phones.push(r.p);
    }
    const [host] = phones;
    const byName = (name) => phones.find((p) => p.name === name);
    const id = (p) => p.view.you.id;
    command(host, { type: 'configure', settings: { mode: 'vote' } });
    for (const p of phones.slice(1)) command(p, { type: 'pickTeam', team: p.name.startsWith('A') ? 'a' : 'b' });
    await wsUntil(() => host.view.players.filter((p) => p.team).length === 6, 'the teams');
    admin(host, { kind: 'leader', team: 'a', player: id(byName('Ada')) });
    admin(host, { kind: 'leader', team: 'b', player: id(byName('Bo')) });
    await wsUntil(() => host.view.leaders.a && host.view.leaders.b, 'the leaders');
    command(host, { type: 'start' });
    await wsUntil(() => phones.every((p) => p.view?.phase === 'play'), 'the board');
    const T = host.view.board.turn;
    const O = T === 'a' ? 'b' : 'a';
    const team = (t) => phones.filter((p) => p.view.you.team === t && !p.view.you.leader);
    const leaderOf = (t) => phones.find((p) => p.view.you.leader === t);
    const leaderT = leaderOf(T);
    const kinds = leaderT.view.board.cards.map((c) => c.kind);
    const own = () => kinds.flatMap((k, i) => (k === T && !host.view.board.cards[i].revealed ? [i] : []));
    let [g1, g2] = team(T);
    const [o1, o2] = team(O);

    // 1. A guesser's phone goes offline: still in the board, still counted, the host is told; their vote is waited for.
    g2.socket.close();
    await wsUntil(() => host.options?.offline?.some((o) => o.name === g2.name), "the host's offline notice");
    const x = own()[0];
    command(g1, { type: 'vote', card: x });
    await wsUntil(() => host.view.board.votes.length === 1, 'the first vote');
    await sleep(300);
    // Checked only now: g1's phone has had the updates after its own vote, so it can't be behind the host's notice.
    if (g1.options?.offline) throw new Error('a player who is not the host sees the offline notice');
    if (host.view.board.cards[x].revealed) throw new Error('a vote settled without the offline guesser');
    if (host.view.board.needed !== 2 || host.view.board.voters !== 2) throw new Error(`an offline guesser changed the majority: ${host.view.board.needed}/${host.view.board.voters}`);
    if (host.view.players.find((p) => p.name === g2.name).absent) throw new Error('an offline guesser was taken out');
    const back = await join({ name: g2.name, token: g2.token });
    if (!back.ok) throw new Error(`the offline phone couldn't reconnect: ${JSON.stringify(back)}`);
    phones[phones.indexOf(g2)] = back.p;
    g2 = back.p;
    await wsUntil(() => !host.options?.offline?.length, 'the offline notice to go');
    command(g2, { type: 'vote', card: x });
    await wsUntil(() => host.view.board.cards[x].revealed, 'the vote to reveal once they are back');

    // 2. Eve arrives mid-board: she watches, with nothing secret, and can't vote.
    const eve = await join({ name: 'Eve' });
    if (!eve.ok || eve.p.view.you?.out !== 'watching') throw new Error(`a newcomer mid-board got ${eve.error ?? JSON.stringify(eve.p.view?.you)}`);
    const eveTried = await errorOf(eve.p, { type: 'vote', card: own()[0] });
    if (!/not in this game/.test(eveTried)) throw new Error(`a newcomer could vote: ${eveTried}`);

    // 3. The host kicks a guesser who has voted: still connected, out, their vote dropped; the next vote settles it.
    const y = own()[0];
    command(g2, { type: 'vote', card: y });
    await wsUntil(() => host.view.board.votes.length === 1, "the guesser's vote");
    admin(host, { kind: 'kick', player: id(g2) });
    await wsUntil(() => g2.view.you?.out === 'kicked', "the kicked guesser's phone to show they're out");
    if (g2.socket.readyState !== WebSocket.OPEN) throw new Error("a kicked guesser's phone was closed");
    // The host's update comes over its own socket and can land after the kicked phone's (on the live site it does).
    await wsUntil(() => !host.view.board.votes.length && host.view.board.needed === 1, "the kicked guesser's vote to be dropped on the host's phone").catch(() => {
      throw new Error(`a kicked guesser's vote still counts: ${JSON.stringify({ votes: host.view.board.votes, needed: host.view.board.needed })}`);
    });
    if (host.view.board.cards[y].revealed) throw new Error('a kick settled a vote');
    const kickedTried = await errorOf(g2, { type: 'vote', card: y });
    if (!/not in this game/.test(kickedTried)) throw new Error(`a kicked guesser could vote: ${kickedTried}`);
    command(g1, { type: 'vote', card: y });
    await wsUntil(() => host.view.board.cards[y].revealed, 'the next vote to settle it');

    // 4. The host kicks the guessing team's leader: no key for them; the team waits for the host's new pick.
    admin(host, { kind: 'kick', player: id(leaderT) });
    await wsUntil(() => leaderT.view.you?.out === 'kicked' && host.view.leaders[T] === null, 'the leader to be out');
    if (leaderT.view.you.leader || leaderT.view.board.cards.some((c) => !c.revealed && c.kind !== null)) throw new Error('a kicked leader still sees the key');
    const leaderTried = await errorOf(leaderT, { type: 'clue', word: 'zebra', count: 1 });
    if (!/not in this game/.test(leaderTried)) throw new Error(`a kicked leader could give a clue: ${leaderTried}`);
    admin(host, { kind: 'leader', team: T, player: id(g1) });
    await wsUntil(() => g1.view.you?.leader === T, 'the new leader');
    if (g1.view.board.cards.some((c) => c.kind === null)) throw new Error('the new leader has no key');
    admin(host, { kind: 'endTurn', team: T });
    await wsUntil(() => host.view.board.turn === O, 'the turn to pass');

    // 5. A guesser leaves: every phone on the seat closed, the old token gets nowhere; back by name, they watch.
    const leaverToken = o1.token;
    command(o1, { type: 'leave' });
    await wsUntil(() => o1.closed !== null, "the leaver's phone to be closed");
    const old = await join({ name: o1.name, token: leaverToken });
    if (!old.needJoin) throw new Error(`a left player's old token got back in: ${JSON.stringify(old)}`);
    const returned = await join({ name: o1.name, phone: o1.phone });
    if (!returned.ok || returned.p.view.you?.out !== 'left') throw new Error(`the leaver came back as ${returned.error ?? JSON.stringify(returned.p.view?.you)}`);
    const leaverTried = await errorOf(returned.p, { type: 'vote', card: own()[0] });
    if (!/not in this game/.test(leaverTried)) throw new Error(`a player who left could vote: ${leaverTried}`);

    // 6. A ban: the phone is closed; token, phone key and name are refused, until the host unbans.
    const bannedToken = o2.token;
    admin(host, { kind: 'ban', player: id(o2) });
    await wsUntil(() => o2.closed !== null, "the banned player's phone to be closed");
    await wsUntil(() => host.options?.banned?.some((b) => b.name === o2.name), 'the banned list');
    const byToken = await join({ name: o2.name, token: bannedToken });
    if (!byToken.banned) throw new Error(`a banned token got ${JSON.stringify(byToken)}`);
    const byPhone = await join({ name: 'Someone New', phone: o2.phone });
    if (!byPhone.banned) throw new Error(`a banned phone got ${JSON.stringify(byPhone)}`);
    const byBannedName = await join({ name: o2.name.toUpperCase() });
    if (byBannedName.ok || !/banned/.test(byBannedName.error ?? '')) throw new Error(`a banned name got ${JSON.stringify(byBannedName)}`);
    admin(host, { kind: 'unban', player: id(o2) });
    await wsUntil(() => !host.options?.banned?.length, 'the unban');
    const unbanned = await join({ name: o2.name, phone: o2.phone });
    if (!unbanned.ok || !unbanned.p.view.you?.out) throw new Error(`the unbanned player came back as ${unbanned.error ?? JSON.stringify(unbanned.p.view?.you)}`);

    // 7. The board ends: everyone here plays the next one, and is in the next lobby.
    admin(host, { kind: 'end' });
    await wsUntil(() => host.view.phase === 'over', 'the board to end');
    const watchers = [eve.p, g2, leaderT, returned.p, unbanned.p];
    await wsUntil(() => watchers.every((p) => p.view.phase === 'over' && !p.view.you?.out), 'everyone to be back in between boards');
    admin(host, { kind: 'lobby' });
    await wsUntil(() => host.view.phase === 'lobby', 'the next lobby');
    const lobby = host.view.players.map((p) => p.name).sort();
    if (lobby.join() !== [...names, 'Eve'].sort().join()) throw new Error(`the next lobby holds ${lobby.join(', ')}`);

    // 8. In the lobby: a kick removes Eve (closing her phone) and she can join again; a ban keeps her out.
    admin(host, { kind: 'kick', player: id(eve.p) });
    await wsUntil(() => eve.p.closed !== null, "Eve's phone to be closed");
    const eveAgain = await join({ name: 'Eve', phone: eve.p.phone });
    if (!eveAgain.ok) throw new Error(`Eve couldn't join again after a kick: ${eveAgain.error}`);
    admin(host, { kind: 'ban', player: id(eveAgain.p) });
    await wsUntil(() => eveAgain.p.closed !== null, "Eve's phone to be closed by the ban");
    const eveBanned = await join({ name: 'Evelyn', phone: eve.p.phone });
    if (!eveBanned.banned) throw new Error(`a banned phone joined the lobby: ${JSON.stringify(eveBanned)}`);

    if (problems.length) throw new Error(problems.slice(0, 3).join(' | '));
    return 'room rules: an offline guesser was waited for (host told); a newcomer watched; a kicked guesser\'s vote was dropped until the next vote; a kicked leader lost the key to the host\'s new pick; a leaver came back to watch; a ban refused token, phone and name until unbanned; all were back for the next board and lobby; lobby kick and ban worked; no hidden colour reached anyone out';
  } finally {
    room.close();
  }
}

export async function play(browser, base, artifacts) {
  const errors = [];
  const results = [
    await hostMode(browser, base, `${artifacts}/host`, errors),
    await voteMode(browser, base, `${artifacts}/vote`, errors),
    await roomRules(base),
  ];
  if (errors.length) throw new Error(`page errors: ${errors.slice(0, 3).join(' | ')}`);
  return results.join('; ');
}

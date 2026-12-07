// Two boards of the grid game. Host-picks mode: a TV, the host's phone and the two leaders' phones play a board of
// Bangla words to the end (the phones' own screens stay in English), with clues typed now and then (checking the number + 1 limit), a cancelled mis-tap, a host "End turn" and the
// leader's hide-colours toggle. Everyone-votes mode: six phones join, one picks a team, the host shuffles the teams
// and picks leaders, and the guessers vote words open (checking the live markers on teammates' phones and the TV),
// vote a turn to an end, and finally vote for the assassin. Every view the server sends to the TV and to a phone that
// isn't leading a team is checked for the colour of a hidden card, and so are their screens.
// Set E2E_SHOTS to a folder to save screenshots of the TV and phones along the way.
import { mkdirSync } from 'node:fs';
import { phone, saveScreens, sleep, visible } from '../lib.mjs';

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

async function join(browser, base, code, name, s, errors) {
  const p = await phone(browser, errors, 'en', PHONE);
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
    const marked = await page.locator('li[data-card][data-kind]:not([data-revealed])').count();
    if (marked) s.problems.push(`${who}'s screen marks ${marked} hidden cards`);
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
  const host = await join(browser, base, code, 'Hana Host', s, errors);
  const ada = await join(browser, base, code, 'Ada', s, errors);
  const ben = await join(browser, base, code, 'Benedict Long-Name', s, errors);
  const phones = [host, ada, ben];
  const pages = [['tv', tv], ...phones.map((p) => [p.name, p.page])];
  try {
    const h = host.page;
    await h.getByRole('button', { name: 'বাংলা', exact: true }).click();
    if (!(await h.getByRole('button', { name: 'Choose a leader for each team' }).isDisabled())) throw new Error('Start was allowed without leaders');
    await h.locator('[data-team="a"]').getByRole('button', { name: 'Ada', exact: true }).click();
    await h.locator('[data-team="b"]').getByRole('button', { name: ben.name, exact: true }).click();
    await until(() => s.views.get('tv')?.leaders.b, 'both leaders');
    await shot(tv, 'tv-lobby');
    await h.getByRole('button', { name: 'Start', exact: true }).click();
    await until(() => s.views.get('tv')?.phase === 'play', 'the board');
    const leaderOf = (team) => (s.views.get('tv').leaders[team] === s.views.get('Ada').you.id ? ada : ben);
    const kinds = s.views.get('Ada').board.cards.map((c) => c.kind);
    if (kinds.some((k) => k === null)) throw new Error("a leader's phone has no key");
    if (!s.views.get('tv').board.cards.every((c) => /^[\u0980-\u09FF]+$/.test(c.word))) throw new Error('the board is not in Bangla');
    if (s.views.get('Hana Host').board.cards.some((c) => c.kind !== null)) throw new Error("the host's phone got the key");

    const tally = { hit: 0, miss: 0, limit: 0, cancelled: 0, ended: 0, clues: 0 };
    let hidOnce = false;
    for (let step = 0; step < 90; step++) {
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
    // The TV speaks the room's word language.
    if (!(await tv.getByText(/জিতেছে!$/).first().isVisible())) throw new Error('the TV has no winner headline');
    await shot(tv, 'tv-over');
    await h.getByRole('button', { name: 'New board', exact: true }).waitFor();
    if (await ada.page.getByRole('button', { name: 'New board' }).count()) throw new Error('a leader can deal a new board');
    if (!tally.clues) throw new Error('no clue was typed');
    if (s.problems.length) throw new Error(s.problems.slice(0, 3).join(' | '));
    return `host mode: ${tally.hit ?? 0} right, ${tally.miss ?? 0} wrong, ${tally.limit} clue limits, ${tally.clues} clues, ${tally.ended} turn ended by the host, won by ${end.board.winner}; ${s.frames()} views checked`;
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
    await until(() => s.views.get('tv')?.phase === 'play', 'the board');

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
        const confirm = g.page.getByRole('button', { name: /^(Reveal|খুলুন)$/ });
        if (!(await visible(confirm))) return;
        if (!tally.cancelled) {
          await g.page.getByRole('button', { name: /^(Cancel|বাতিল)$/ }).click();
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

export async function play(browser, base, artifacts) {
  const errors = [];
  const results = [await hostMode(browser, base, `${artifacts}/host`, errors), await voteMode(browser, base, `${artifacts}/vote`, errors)];
  if (errors.length) throw new Error(`page errors: ${errors.slice(0, 3).join(' | ')}`);
  return results.join('; ');
}

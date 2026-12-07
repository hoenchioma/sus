// A murder mystery evening on bot-driven phones plus a TV. Six phones join and the host picks the first story that
// fits six players exactly (min ≤ 6 ≤ max), re-rolls and swaps the casting, and starts. Everyone reads their sheet
// (exactly one phone holds the killer's truth) and is ready; the intro and three acts follow, with the host switching to
// reading the script for act 2. One phone reloads in act 1; another is away from act 1 until act 3 (the host is told
// it's offline, it keeps its character) and must find everything that arrived meanwhile; a seventh phone arrives in
// act 2 and plays a detective. In act 3 the host kicks a character from the host menu (their phone stays, out of the
// story, with nothing private; the character goes unplayed) and the detective leaves, then comes back by name from the
// same phone to watch. Then the secret accusation, the honest report, the stepped reveal and the scores, which must
// follow the scoring rules (nobody out of the story is scored, or counted).
//
// Throughout, every view any phone or the TV receives is checked: no phone gets another character's private material
// (sheet, secrets, goals, what they know, inbox), the TV gets none, and nobody learns who accused whom. Each act's items
// must arrive at that act's start, and not before.
//
// MYSTERY_SHOTS=<dir> also saves screenshots of the main screens (phones at 390px, scale 2), for a person to look at.
import { phone, saveScreens, sleep, tap, visible } from '../lib.mjs';
import { until as waitUntil } from '../ws.mjs';

const NAMES = ['Ada Lovelace', 'Bram Stoker', 'Clara Oswald', 'Dev Patel', 'Edith Piaf', 'Femi Kuti', 'Grace Hopper'];
const SHOTS = process.env.MYSTERY_SHOTS;

/** Records every room view a page receives over its socket. Attach before the page loads. */
function track(p) {
  p.views ??= [];
  p.page.on('websocket', (ws) =>
    ws.on('framereceived', (f) => {
      try {
        const msg = JSON.parse(f.payload);
        if (msg.type === 'view') {
          p.views.push(msg.view);
          p.options = msg.options;
        }
      } catch {
        // Not JSON: nothing to record.
      }
    }),
  );
}

const last = (p) => p.views.at(-1);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function waitFor(check, what, ms = 20_000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (await check()) return;
    await sleep(200);
  }
  throw new Error(`timed out waiting for ${what}`);
}

async function newPhone(browser, errors) {
  if (!SHOTS) return phone(browser, errors);
  // Screenshots: a 390px-wide phone at scale 2.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => localStorage.setItem('sus.test', 'true'));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  return { ctx, page };
}

async function join(browser, base, code, errors, i) {
  const p = await newPhone(browser, errors);
  p.name = NAMES[i];
  track(p);
  await p.page.goto(`${base}/play/${code}`);
  await p.page.getByPlaceholder('Your name').fill(p.name);
  await p.page.getByRole('button', { name: 'Join', exact: true }).click();
  await p.page.getByText(`· ${code}`).first().waitFor();
  return p;
}

/** Reopens a phone's page, as when a phone locks or the browser is closed: its saved token brings it back in. */
async function reopen(p, base, code, errors) {
  p.page = await p.ctx.newPage();
  p.page.on('pageerror', (e) => errors.push(e.message));
  p.page.on('dialog', (d) => d.accept());
  track(p);
  await p.page.goto(`${base}/play/${code}`);
  await p.page.getByText(`${p.name} · ${code}`).waitFor({ timeout: 15_000 });
}

const tabButton = (page, name) => page.locator('nav').getByRole('button', { name: new RegExp(name) });

/** Strings worth checking for leaks: long enough not to turn up by chance. */
const worth = (s) => typeof s === 'string' && s.trim().length >= 12;
/** How a string appears inside a JSON message. */
const asJson = (s) => JSON.stringify(s).slice(1, -1);

/** A character's private material, from what their own phone received: everything but the public bio. */
function privateOf(view) {
  const out = new Set();
  const sheet = view?.you?.sheet;
  if (sheet) {
    for (const part of sheet.backstory.split(/\n\s*\n/)) out.add(part.trim());
    for (const s of sheet.secrets) out.add(s.text);
    for (const g of sheet.goals) out.add(g.text);
    for (const k of sheet.knows) out.add(k);
    out.add(sheet.costume);
    if (sheet.killerTruth) out.add(sheet.killerTruth);
  }
  for (const item of view?.you?.inbox ?? []) out.add(item.text);
  return [...out].filter(worth);
}

export async function play(browser, base, artifacts) {
  const errors = [];
  const shot = async (page, name) => {
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
  };
  const res = await fetch(`${base}/api/rooms`, { method: 'POST', body: JSON.stringify({ game: 'mystery' }) });
  const { code } = await res.json();
  const info = await (await fetch(`${base}/api/rooms/${code}`)).json();
  if (info.game !== 'mystery') throw new Error(`room reports game ${info.game}`);

  const players = [];
  for (let i = 0; i < 6; i++) players.push(await join(browser, base, code, errors, i));
  const host = players[0];
  const tvCtx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: SHOTS ? 1.5 : 1 });
  const tv = { page: await tvCtx.newPage(), name: 'TV' };
  tv.page.on('pageerror', (e) => errors.push(`tv: ${e.message}`));
  track(tv);
  await tv.page.goto(`${base}/tv/${code}`);
  const all = () => [...players, tv];

  try {
    /* ---------- lobby ---------- */
    const pick = host.page.locator('button[aria-pressed]', { hasText: /✓ Fits 6$/ }).first();
    await waitFor(() => visible(host.page.getByText('Pick a story').first()), 'the story picker');
    if (!(await visible(pick))) throw new Error('no story in STORIES fits 6 players (min ≤ 6 ≤ max)');
    const title = (await pick.locator('div.text-lg').innerText()).trim();
    await pick.click();
    await waitFor(() => last(host)?.settings.story && last(host).players.every((p) => p.part), 'the casting');
    const story = last(host).story;
    if (story.title !== title) throw new Error(`picked ${title} but the room has ${story.title}`);
    if (last(host).cast.length !== 6) throw new Error(`cast of ${last(host).cast.length} for 6 players`);
    if (!(await visible(tv.page.getByText(story.title).first()))) await tv.page.getByText(story.title).first().waitFor();

    // Re-roll, then swap two players' parts.
    const partsOf = () => Object.fromEntries(last(host).players.map((p) => [p.name, p.part]));
    const before = JSON.stringify(partsOf());
    for (let i = 0; i < 5 && JSON.stringify(partsOf()) === before; i++) {
      await host.page.getByRole('button', { name: '🎲 Re-roll' }).click();
      await sleep(300);
    }
    if (JSON.stringify(partsOf()) === before) throw new Error('re-roll never changed the casting');
    const ahead = partsOf();
    await host.page.locator('li button[aria-pressed]', { hasText: NAMES[1] }).click();
    await host.page.locator('li button[aria-pressed]', { hasText: NAMES[2] }).click();
    await waitFor(() => partsOf()[NAMES[1]] === ahead[NAMES[2]] && partsOf()[NAMES[2]] === ahead[NAMES[1]], 'the swap');
    await shot(host.page, 'phone-lobby');
    await shot(tv.page, 'tv-lobby');
    if (SHOTS) {
      await host.page.setViewportSize({ width: 320, height: 700 });
      await shot(host.page, 'phone-lobby-320');
      await host.page.setViewportSize({ width: 390, height: 844 });
    }

    await host.page.getByRole('button', { name: 'Start the story' }).click();
    await waitFor(() => players.every((p) => last(p)?.phase === 'briefing'), 'the briefing');

    /* ---------- briefing: everyone reads their sheet ---------- */
    const killers = [];
    for (const p of players) {
      const v = last(p);
      const sheet = v.you.sheet;
      if (!sheet) throw new Error(`${p.name} has no character`);
      p.character = sheet.id;
      await p.page.getByRole('heading', { name: sheet.name }).waitFor();
      // The backstory and secrets start folded (a glance at the phone shows nothing); opening them shows them.
      const backstory = p.page.getByText(sheet.backstory.split('\n')[0].slice(0, 40)).first();
      if (await visible(backstory)) throw new Error(`${p.name}'s backstory shows before it's unfolded`);
      await p.page.getByRole('button', { name: /Who you are/ }).click();
      await backstory.waitFor();
      await p.page.getByRole('button', { name: /Your secrets/ }).click();
      await p.page.getByText(sheet.secrets[0].text.slice(0, 40)).first().waitFor();
      // Everyone's phone has the same hold-to-read card; only the killer's says so.
      const holdCard = p.page.getByText('Hold to read the truth');
      await holdCard.scrollIntoViewIfNeeded();
      const box = await holdCard.boundingBox();
      await p.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await p.page.mouse.down();
      await sleep(150);
      const truth = await p.page.getByText(/You are the killer|You didn't do it/).innerText();
      if (p === players[2]) await shot(p.page, 'phone-sheet-held');
      await p.page.mouse.up();
      if (/killer/i.test(truth) !== sheet.killer) throw new Error(`${p.name}'s truth card says "${truth}"`);
      if (sheet.killer) killers.push(p);
    }
    if (killers.length !== 1) throw new Error(`${killers.length} phones hold the killer's truth`);
    const killer = killers[0];
    await shot(players[1].page, 'phone-sheet');
    if (SHOTS) {
      await players[1].page.setViewportSize({ width: 320, height: 700 });
      await shot(players[1].page, 'phone-sheet-320');
      await players[1].page.setViewportSize({ width: 390, height: 844 });
    }
    await shot(tv.page, 'tv-briefing');
    for (const p of players) await p.page.getByRole('button', { name: "I'm ready" }).click();
    await waitFor(() => last(tv)?.phase === 'intro', 'the intro to start once everyone is ready');
    await tv.page.getByRole('button', { name: '🔊 Narrate' }).click();
    await tv.page.getByText(story.title).first().waitFor();

    /* ---------- acts ---------- */
    let inboxShot = false;
    const next = async (stage) => {
      const until = Date.now() + 25_000;
      while (Date.now() < until) {
        const v = last(host);
        if (v.stage === stage) return;
        const label = v.you?.script?.next;
        if (label) await tap(host.page.getByRole('button', { name: `${label} →` }));
        await sleep(900);
      }
      throw new Error(`the host couldn't move on to ${stage}`);
    };
    /**
     * Opens a phone's inbox when it has anything unread: the phone shows how many are new, and the inbox shows them
     * marked new. The bot remembers what it has opened, as the phone does.
     */
    const readInbox = async (p) => {
      p.opened ??= new Set();
      const unread = last(p).you.inbox.filter((i) => !p.opened.has(i.id));
      if (!unread.length) return;
      await p.page.getByText(`📬 ${unread.length} new in your inbox`).waitFor({ timeout: 10_000 });
      await tabButton(p.page, 'Inbox').click();
      const inbox = p.page.getByLabel('Inbox');
      await inbox.waitFor();
      // Items start folded (a glance at the phone shows nothing); opening one shows its text.
      for (const item of unread) {
        if (await visible(inbox.getByText(item.text.slice(0, 30)).first())) throw new Error(`${p.name}'s inbox shows an item before it's unfolded`);
      }
      const folded = inbox.locator('button[aria-expanded="false"]');
      while ((await folded.count()) > 0) await folded.first().click();
      for (const item of unread) await inbox.getByText(item.text.slice(0, 30)).first().waitFor();
      const marked = await p.page.getByLabel('Inbox').getByText('New', { exact: true }).count();
      if (marked < unread.length) throw new Error(`${p.name} has ${unread.length} new items but ${marked} marked new`);
      if (SHOTS && !inboxShot && unread.length > 1) {
        await shot(p.page, 'phone-inbox');
        inboxShot = true;
      }
      for (const item of last(p).you.inbox) p.opened.add(item.id);
      await tabButton(p.page, 'Me').click();
    };
    /** Items each phone had seen, by act, before each act began. */
    const seenActs = (p) => new Set(p.views.flatMap((v) => (v.you?.inbox ?? []).map((i) => i.act)));
    const away = players[4];
    const late = { name: NAMES[6] };
    let kicked = null;
    let rerouted = '0 of 0';
    /** Still in the story: not kicked, not left. */
    const inStory = (p) => p !== kicked && p !== late;
    const deliveredPerAct = [0, 0, 0, 0];

    for (const act of [1, 2, 3]) {
      for (const p of players) if (p !== away && seenActs(p).has(act)) throw new Error(`${p.name} got act ${act} items before it began`);
      if (act === 2) {
        // A phone goes away from act 1 to act 3: everything sent meanwhile must be waiting when it's back. The host is
        // told it's offline; it stays in the story.
        away.before = (last(away).you.inbox ?? []).length;
        await away.page.close();
        await waitFor(() => host.options?.offline?.some((o) => o.name === away.name), "the host's offline notice");
        if (players.some((p) => p !== host && p !== away && p.options?.offline)) throw new Error("a player who isn't host sees the offline notice");
        await host.page.getByText(`📵 ${away.name} is offline`).waitFor();
        await host.page.getByRole('button', { name: 'Keep waiting' }).click();
      }
      await next(`act:${act}`);
      const live = players.filter((p) => p !== away || act === 1);
      await waitFor(() => live.every((p) => last(p)?.stage === `act:${act}`) && last(tv)?.stage === `act:${act}`, `every phone to reach act ${act}`);
      const fresh = live.map((p) => (last(p).you.inbox ?? []).filter((i) => i.act === act));
      deliveredPerAct[act] = fresh.reduce((n, f) => n + f.length, 0);

      // The TV shows the act's title, its narration and its new public evidence.
      const actTitle = story.acts[act - 1];
      await tv.page.getByRole('heading', { name: actTitle }).waitFor();
      const narration = last(tv).narration.text;
      await tv.page.getByText(narration.split('\n')[0].slice(0, 30)).first().waitFor();
      for (const e of last(tv).evidence.filter((x) => x.act === act)) await tv.page.locator('aside').getByText(e.text.slice(0, 30)).first().waitFor();

      // Phones with anything new show how many, and their inbox shows the items marked new.
      for (const p of live) await readInbox(p);

      await tabButton(players[3].page, 'Evidence').click();
      if (act === 1) {
        await shot(players[3].page, 'phone-evidence');
        await shot(tv.page, 'tv-narration');
        // A phone reloads mid-act and comes back as the same character, with its inbox.
        const had = last(players[3]).you.inbox.length;
        await players[3].page.close();
        await reopen(players[3], base, code, errors);
        await waitFor(() => last(players[3])?.you?.sheet?.id === players[3].character, `${players[3].name} to come back as the same character`);
        if (last(players[3]).you.inbox.length !== had) throw new Error(`${players[3].name}'s inbox changed on reload`);
      }
      if (act === 2) {
        // Someone arrives late and plays the detective.
        Object.assign(late, await join(browser, base, code, errors, 6));
        players.push(late);
        await waitFor(() => last(late)?.you?.part === 'detective', 'the late arrival to be a detective');
        await late.page.getByRole('heading', { name: new RegExp(esc(last(late).story.detective.name)) }).waitFor();
        if (await visible(late.page.getByRole('button', { name: /Your secrets/ }))) throw new Error('the detective has secrets');

        // The host switches to reading the script, reads it, and hands back to the TV.
        await host.page.getByRole('button', { name: 'Menu' }).click();
        await host.page.getByRole('button', { name: '📜 I read it' }).click();
        await host.page.getByRole('button', { name: 'Close' }).click({ position: { x: 20, y: 20 } });
        await tabButton(host.page, 'Script').click();
        await waitFor(() => last(host).settings.narration === 'host', 'host narration');
        await host.page.getByText('Read aloud').waitFor();
        await host.page.getByRole('heading', { name: `Act 2: ${actTitle}` }).waitFor();
        if (last(host).you.script.notes) await host.page.getByText('Stage notes').waitFor();
        await shot(host.page, 'phone-host-script');
        if (SHOTS) {
          await host.page.setViewportSize({ width: 320, height: 700 });
          await host.page.evaluate(() => window.scrollTo(0, 0));
          await shot(host.page, 'phone-host-script-320');
          await host.page.setViewportSize({ width: 390, height: 844 });
        }
        host.notes = last(host).you.script.notes;
        await host.page.getByRole('button', { name: 'Menu' }).click();
        await host.page.getByRole('button', { name: '📺 The TV' }).click();
        await host.page.getByRole('button', { name: 'Close' }).click({ position: { x: 20, y: 20 } });
        await tabButton(host.page, 'Me').click();
      }
      if (act === 3) {
        if (last(host).players.find((p) => p.name === away.name)?.absent) throw new Error('an offline player was taken out');
        await reopen(away, base, code, errors);
        await waitFor(() => last(away)?.you?.sheet?.id === away.character, `${away.name} to come back`);
        await waitFor(() => !host.options?.offline?.length, 'the offline notice to go');
        const inbox = last(away).you.inbox;
        const later = inbox.filter((i) => i.act >= 2);
        // Every character gets new private material in at least two of the three acts, so some came while away.
        if (!later.length) throw new Error(`${away.name} came back to nothing from acts 2 and 3`);
        if (inbox.length < away.before + later.length) throw new Error(`${away.name} lost items while away`);
        await readInbox(away);

        // The host kicks a character from the host menu: their phone stays, out of the story, with nothing private.
        kicked = [players[5], players[3], players[2]].find((p) => p !== killer);
        const kickedName = last(kicked).you.sheet.name;
        const theirs = last(kicked).you.inbox.filter((i) => i.kind === 'clue').map((i) => i.text);
        await host.page.getByRole('button', { name: 'Menu' }).click();
        await host.page.getByRole('button', { name: '🚪 Leave' }).waitFor();
        await shot(host.page, 'phone-host-menu-top');
        const row =host.page.locator('li', { hasText: kicked.name }).filter({ has: host.page.getByRole('button', { name: 'Kick' }) });
        await row.scrollIntoViewIfNeeded();
        await shot(host.page, 'phone-host-menu');
        await row.getByRole('button', { name: 'Kick' }).click();
        const dialog = host.page.getByRole('alertdialog');
        await dialog.getByText('Their character goes unplayed').waitFor();
        await shot(host.page, 'phone-kick-confirm');
        await dialog.getByRole('button', { name: 'Kick' }).click();
        await host.page.getByRole('button', { name: 'Close' }).click({ position: { x: 20, y: 20 } });
        await kicked.page.getByText('The host took you out of this game').waitFor();
        const out = last(kicked);
        if (out.you.out !== 'kicked' || out.you.sheet || out.you.inbox.length || out.you.part !== 'none') throw new Error(`the kicked phone still has ${JSON.stringify(out.you).slice(0, 200)}`);
        if (await visible(tabButton(kicked.page, 'Inbox'))) throw new Error('the kicked phone has an inbox tab');
        if (SHOTS) await sleep(800); // Let the card's rise animation finish.
        await shot(kicked.page, 'phone-kicked');
        await tabButton(kicked.page, 'Cast').click();
        await kicked.page.getByText(kickedName).first().waitFor();
        if (last(tv).cast.find((c) => c.name === kickedName)?.player !== null) throw new Error('the kicked character is still played');
        // The clues the character had went on: to a fallback's inbox, or (a key clue) to the board.
        const holders = () => [...players.filter((p) => p !== kicked).flatMap((p) => last(p).you.inbox.map((i) => i.text)), ...last(tv).evidence.map((e) => e.text)];
        // Wait for the other phones' new views, then note how many went on (a clue that isn't key and has no fallback
        // goes nowhere, by design; the engine tests check which).
        const handedOn = () => theirs.filter((t) => holders().includes(t)).length;
        await waitUntil(() => handedOn() === theirs.length, 'the kicked character\'s clues to be handed on', 3000).catch(() => {});
        rerouted = `${handedOn()} of ${theirs.length}`;
        // Anything handed on says who it was meant for.
        for (const p of players.filter((x) => x !== kicked)) {
          for (const i of last(p).you.inbox) if (theirs.includes(i.text) && i.insteadOf !== kickedName) throw new Error(`${p.name} got ${kickedName}'s clue without "meant for ${kickedName}"`);
        }
        if (await visible(kicked.page.getByRole('button', { name: "I'm ready" }))) throw new Error('the kicked phone can still act');

        // The detective leaves: the confirmation says what it means, and back by name from the same phone, they watch.
        await late.page.getByRole('button', { name: 'Menu' }).click();
        await late.page.getByRole('button', { name: '🚪 Leave' }).click();
        await late.page.getByRole('alertdialog').getByText('your character goes unplayed, and its clues go to others').waitFor();
        await late.page.getByRole('alertdialog').getByRole('button', { name: 'Leave' }).click();
        await late.page.waitForURL((u) => !u.pathname.startsWith('/play'));
        await late.page.goto(`${base}/play/${code}`);
        await late.page.getByPlaceholder('Your name').fill(late.name);
        await late.page.getByRole('button', { name: 'Join', exact: true }).click();
        await late.page.getByText('You left this game').waitFor();
        if (last(late).you.out !== 'left' || last(late).you.part !== 'none') throw new Error(`the detective came back as ${JSON.stringify(last(late).you).slice(0, 200)}`);
      }
    }
    if (deliveredPerAct.slice(1).some((n) => n === 0)) throw new Error(`no private items in some act: ${deliveredPerAct.join(', ')}`);

    // Each phone's screens, all tabs open, show nothing private but its own.
    const privates = new Map(players.map((p) => [p, privateOf(last(p))]));
    const owned = (s) => players.filter((p) => privates.get(p).includes(s));
    for (const p of players) {
      let text = '';
      for (const t of inStory(p) ? ['Me', 'Inbox', 'Evidence', 'Cast'] : ['Evidence', 'Cast']) {
        await tabButton(p.page, t).click();
        const closed = p.page.locator('section > button[aria-expanded="false"]');
        while (t === 'Me' && (await closed.count())) await closed.first().click();
        text += await p.page.locator('body').innerText();
      }
      for (const [q, list] of privates) {
        if (q === p) continue;
        for (const s of list) if (!owned(s).includes(p) && text.includes(s)) throw new Error(`${p.name}'s phone shows ${q.name}'s "${s.slice(0, 50)}"`);
      }
      if (inStory(p)) await tabButton(p.page, 'Me').click();
    }

    /* ---------- accusation ---------- */
    await next('accusation');
    await shot(tv.page, 'tv-accusation-empty');
    const killerChar = killer.character;
    const accusedBy = new Map();
    for (const p of players) {
      if (!inStory(p)) {
        await p.page.getByText('Everyone is choosing in secret').waitFor();
        continue;
      }
      await p.page.getByText(/^Who killed/).waitFor();
      const card = p.page.locator('div.rounded-card', { has: p.page.getByText(/^Who killed/) });
      const choices = card.locator('button[aria-pressed]');
      const names = (await choices.allInnerTexts()).map((t) => t.split('\n')[0].trim());
      const cast = last(p).cast;
      if (names.includes(cast.find((c) => c.id === p.character)?.name)) throw new Error(`${p.name} can accuse themselves`);
      const killerName = cast.find((c) => c.id === killerChar).name;
      const right = p !== killer && Math.random() < 0.6;
      const target = right ? names.indexOf(killerName) : Math.floor(Math.random() * names.length);
      await choices.nth(target).click();
      const chosen = cast.find((c) => c.name === names[target]).id;
      await waitFor(() => last(p).you.accused === chosen, `${p.name}'s accusation`);
      accusedBy.set(p, chosen);
      if (p === players[1]) await shot(p.page, 'phone-accusation');
    }
    const playing = players.filter(inStory);
    await waitFor(() => last(tv).progress.accused === playing.length && last(tv).progress.of === playing.length, `the TV to count ${playing.length} accusations`);
    await shot(tv.page, 'tv-accusation');

    /* ---------- report ---------- */
    await next('report');
    for (const p of players) {
      if (!inStory(p)) {
        await p.page.getByText('The characters are adding up their points').waitFor();
        continue;
      }
      const boxes = p.page.getByRole('checkbox');
      const n = await boxes.count();
      for (let i = 0; i < n; i++) if (Math.random() < 0.5) await boxes.nth(i).click();
      if (p === players[1]) await shot(p.page, 'phone-report');
      await p.page.getByRole('button', { name: 'Done' }).click();
      await waitFor(() => last(p).you.report?.done, `${p.name}'s report`);
    }
    await waitFor(() => last(tv).progress.reported === 5 && last(tv).progress.characters === 5, 'every report');

    /* ---------- reveal ---------- */
    await next('reveal:0');
    const total = last(host).reveal.total;
    for (let step = 0; step < total; step++) {
      await next(`reveal:${step}`);
      const text = last(host).reveal.steps[step];
      await tv.page.locator('main').getByText(text.split('\n')[0].slice(0, 40)).first().waitFor();
      await players[2].page.getByText(text.split('\n')[0].slice(0, 40)).first().waitFor();
      if (step === 1 || total === 1) {
        await shot(tv.page, 'tv-reveal');
        await shot(players[2].page, 'phone-reveal');
      }
    }
    await next(`reveal:${total}`);
    const killerName = last(tv).cast.find((c) => c.id === killerChar).name;
    await tv.page.getByRole('heading', { name: new RegExp(esc(killerName)) }).waitFor();
    if (last(tv).reveal.solution.killer !== killerChar) throw new Error('the reveal names someone else');
    for (const c of last(tv).reveal.secrets) for (const s of c.secrets) await tv.page.getByText(s.text.slice(0, 40)).first().waitFor();
    await shot(tv.page, 'tv-secrets');
    await shot(players[2].page, 'phone-secrets');

    /* ---------- scores ---------- */
    await next('scores');
    await waitFor(() => players.every((p) => last(p)?.phase === 'scores'), 'the scores');
    const others = playing.filter((p) => p !== killer && accusedBy.has(p));
    const onKiller = others.filter((p) => accusedBy.get(p) === killerChar).length;
    const escaped = onKiller * 2 < others.length || others.length === 0;
    const expected = new Map();
    for (const p of playing) {
      const v = last(p);
      const sheet = p.views.findLast((x) => x.you?.sheet)?.you.sheet;
      const report = v.you.report;
      let points = accusedBy.get(p) === killerChar ? 3 : 0;
      if (sheet && report) {
        points += sheet.goals.filter((g) => report.goals.includes(g.id)).reduce((a, g) => a + g.points, 0);
        points += sheet.secrets.filter((s) => report.secrets.includes(s.id)).reduce((a, s) => a + s.weight, 0);
      }
      if (p === killer && escaped) points += 5;
      expected.set(p.name, points);
    }
    const rows = await players[1].page.evaluate(() =>
      [...document.querySelectorAll('ol[aria-label="Scores"] > li')].map((li) => {
        const spans = li.querySelectorAll(':scope > div:first-child > span');
        return { label: spans[0]?.textContent ?? '', total: Number(spans[1]?.textContent ?? NaN) };
      }),
    );
    if (rows.length !== playing.length) throw new Error(`the scoreboard has ${rows.length} rows for ${playing.length} players`);
    for (const row of rows) {
      const name = playing.map((p) => p.name).find((n) => row.label.replace(/^★ /, '').startsWith(`${n} ·`));
      if (!name) throw new Error(`unknown scoreboard row ${row.label}`);
      if (expected.get(name) !== row.total) throw new Error(`${name} scored ${row.total}, expected ${expected.get(name)}`);
    }
    await tv.page.getByText('Final scores').waitFor();
    await shot(players[1].page, 'phone-scores');
    await shot(tv.page, 'tv-scores');

    /* ---------- nothing leaked, at any point ---------- */
    const publicText = new Set(tv.views.flatMap((v) => [...v.evidence.map((e) => e.text), ...v.chapters.map((c) => c.text), ...v.cast.map((c) => c.publicBio)]));
    const isPrivate = (s) => !publicText.has(s);
    for (const p of players) {
      // Everything this phone ever held, sheet and inbox, across the game.
      p.secretsAll = [...new Set(p.views.flatMap((v) => privateOf(v)))].filter(isPrivate);
    }
    if (host.notes && worth(host.notes)) host.secretsAll.push(host.notes);
    for (const viewer of all()) {
      for (const v of viewer.views) {
        const revealed = v.phase === 'reveal' || v.phase === 'scores';
        const json = JSON.stringify(v);
        // Who accused whom stays secret until the scores: a phone only ever holds its own pick.
        if (v.phase !== 'scores' && (json.match(/"accused":"/g) ?? []).length > (viewer === tv ? 0 : 1)) throw new Error(`${viewer.name} was told someone else's accusation`);
        for (const owner of players) {
          if (owner === viewer) continue;
          for (const s of owner.secretsAll) {
            if (viewer !== tv && viewer.secretsAll?.includes(s)) continue;
            // In the reveal, every character's secrets are shown to everyone.
            if (revealed && v.reveal?.secrets?.some((c) => c.secrets.some((x) => x.text === s))) continue;
            if (json.includes(asJson(s))) throw new Error(`${viewer.name} received ${owner.name}'s "${s.slice(0, 50)}" (${v.stage})`);
          }
        }
      }
    }

    /* ---------- another story ---------- */
    await host.page.getByRole('button', { name: 'Play another story' }).click();
    await host.page.getByText('Pick a story').first().waitFor();
    await waitFor(() => last(tv)?.phase === 'lobby', 'the TV back in the lobby');

    // Every view a phone or the TV got was sane, and nothing crashed.
    if (errors.length) throw new Error(`page errors: ${errors.slice(0, 3).join(' | ')}`);
    const counted = players.reduce((n, p) => n + p.views.length, 0) + tv.views.length;
    return `${story.title}: ${players.length} phones, ${deliveredPerAct.slice(1).join('/')} private items in acts 1/2/3, ${onKiller} of ${others.length} named the killer${escaped ? ' (got away)' : ''}; offline player waited for, a kick (${rerouted} of its clues handed on) and a leave; ${counted} views checked for leaks`;
  } catch (error) {
    await saveScreens(artifacts, all().map((p) => p.page));
    throw error;
  }
}

// The console. Paper facts come from answers.js. News, papers, teaching and contact
// are read from the page itself, so updating index.html updates those answers too.
'use strict';
{
  const log = $('log'), form = $('ask'), input = $('cmd'), cam = $('cam'), pupil = $('pupil');
  const text = (el, sel) => el.querySelector(sel).textContent.trim();
  const all = sel => [...document.querySelectorAll(sel)];
  const past = [];
  let at = 0, moodTimer;

  function say(line, cls) {
    const p = document.createElement('p');
    if (cls) p.className = cls;
    p.append(line);
    log.append(p);
    return p;
  }
  function mood(name, ms = 2200) {
    cam.setAttribute('class', name);
    clearTimeout(moodTimer);
    moodTimer = setTimeout(() => cam.removeAttribute('class'), ms);
  }
  const go = id => $(id).scrollIntoView({ block: 'start' });
  const papers = () => all('.papers li').map(li => ({
    li, name: text(li, 'h3').split(':')[0], heading: text(li, 'h3'),
    venue: text(li, '.venue'), meta: text(li, '.meta'), pdf: li.querySelector('h3 a')?.href,
  }));
  const entry = work => papers().find(p => p.heading.startsWith(work.title));

  /* Buttons under the input: follow-ups, or suggestions while typing */
  const START = ['Can a laser fool a camera?', 'How do I find a hidden camera?', 'What can you do?'];
  const chips = document.querySelector('.chips');
  let next = START;
  function offer(list) {
    chips.replaceChildren(...list.map(q => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = q;
      b.addEventListener('click', () => { input.value = ''; run(q); });
      return b;
    }));
  }
  function link(label, href) {
    const p = say('', 'dim'), a = document.createElement('a');
    a.textContent = label; a.href = href;
    if (!href.startsWith('#')) { a.target = '_blank'; a.rel = 'noopener'; }
    p.append(a);
  }

  /* Understanding a question */
  const STOP = new Set('a an and are be but can could did do does for from get give has have i if in is it its me my of or please so tell that the their them there these they this to was we were will with would you your yan he his paper papers work works'.split(' '));
  const VOCAB = new Set([...WORKS.flatMap(w => [...w.names, ...w.words, ...w.weak]), ...Object.values(ASPECTS).flat()]);
  const split = line => line.toLowerCase().replace(/[’']/g, '').replace(/wi-fi/g, 'wifi').replace(/ccs ?(20)?(\d\d)\b/g, 'ccs20$2')
    .replace(/\b(phantom|motion|camera|weak) (motion|compass|decipher|blinder|cam ?id)\b/g, '$1$2').split(/[^a-z0-9]+/).filter(Boolean);
  function typos(a, b) {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const now = [i];
      for (let k = 1; k <= b.length; k++) now[k] = Math.min(now[k - 1] + 1, row[k] + 1, row[k - 1] + (a[i - 1] !== b[k - 1]));
      row = now;
    }
    return row[b.length];
  }
  function same(word, key) {
    if (word === key || (key.length > 3 && word.startsWith(key))) return true;
    if (VOCAB.has(word) || STOP.has(word) || key.length < 5 || word.length < 4) return false;
    return typos(word, key) <= (key.length > 7 ? 2 : 1);
  }
  const has = (words, keys) => keys.some(k => words.some(w => same(w, k)));
  function rank(words) {
    const useful = words.filter(w => !STOP.has(w));
    const count = (keys, value) => keys.filter(k => useful.some(w => same(w, k))).length * value;
    return WORKS.map(work => ({ work, score: count(work.names, 9) + count(work.words, 3) + count(work.weak, 1) }))
      .filter(r => r.score > 2).sort((a, b) => b.score - a.score);
  }
  const aspectOf = words => Object.keys(ASPECTS).find(k => ASPECTS[k].some(key => words.includes(key) || words.includes(key + 's')));

  /* Answering */
  let topic = null, aspect = 'what', told = new Set();
  function follow() { next = Object.keys(FOLLOW).filter(k => topic[k] && !told.has(k)).slice(0, 2).map(k => FOLLOW[k]).concat(`Show ${short(topic)}`); }
  const short = w => w.id.replace(/^the /, '');
  function answer(work, about) {
    if (work !== topic) { topic = work; told = new Set(); }
    const p = entry(work);
    aspect = about;
    if (about === 'people') { say(`${p.name}, ${p.venue}. ${p.meta}.`.replace(/\.\.$/, '.')); }
    else if (work[about]) say(work[about]);
    else { say(work.what); if (work.how) say('I don’t have notes on that part. The paper may cover it.', 'dim'); }
    told.add(about).add('what');
    if (p?.pdf) link(`${p.name.length > 40 ? work.id[0].toUpperCase() + work.id.slice(1) : p.name}, ${p.venue} (PDF)`, p.pdf);
    follow();
  }
  function reveal(work) {
    const { li } = entry(work);
    topic = work; told = new Set(['what']); follow(); next.pop();
    say(`Here is ${work.id}.`);
    if (innerWidth < 760) show(false);
    li.scrollIntoView({ block: 'center' });
    li.classList.add('found');
    setTimeout(() => li.classList.remove('found'), 3500);
  }
  function openPaper(p) {
    if (!p.pdf) say(`${p.name} has no PDF here yet.`);
    else { say(`Opening ${p.name}`); window.open(p.pdf, '_blank', 'noopener'); }
  }
  async function cite(work) {
    topic = work; told = new Set(['what']); follow();
    const code = say(work.cite, 'code'), status = say('Copying…', 'dim');
    let ok = false;
    try { await navigator.clipboard.writeText(work.cite); ok = true; } catch {
      // Plain http pages have no clipboard access, so select the text and copy that.
      const r = document.createRange(), s = getSelection();
      r.selectNodeContents(code); s.removeAllRanges(); s.addRange(r);
      try { ok = document.execCommand('copy'); } catch { /* selected, so it can still be copied by hand */ }
    }
    status.textContent = ok ? 'Copied to your clipboard.' : 'Select the text above to copy it.';
    if (ok) mood('happy', 1500);
  }
  function list(items) { items.forEach(p => say(`${papers().findIndex(q => q.heading === p.heading) + 1}. ${p.name} (${p.venue})`)); }

  const commands = {
    help() {
      say('Ask me about Yan’s research in your own words. For example:');
      ['Can a laser fool a camera?', 'then: How far away?', 'Cite PhantomMotion', 'Show me the VR paper', 'Play the camera game', 'I’m a student'].forEach(q => say(`  ${q}`, 'dim'));
      say('Single words work too: papers, news, contact, cv, laser, clear.');
    },
    about() { say(text(document, '.about > p')); next = ['What does Yan teach?', 'What is the newest paper?', 'How do I contact Yan?']; },
    news() { all('.news dl div').forEach(d => say(`${text(d, 'dt')}: ${text(d, 'dd')}`)); },
    papers() { list(papers()); say('Type "open 2" to read one, or ask me about it.', 'dim'); },
    contact() { say(text(document, '.mail')); link('Write an email', document.querySelector('.mail').href); },
    cv() { say('Opening the CV'); window.open('cv.pdf', '_blank', 'noopener'); },
    laser() { say('Ow, my lens.'); mood('dazzled', 4500); if (innerWidth < 760) show(false); go('top'); $('sweep').click(); next = ['Can a laser fool a camera?', 'Play the laser game']; },
    pet() { say('Thank you.'); mood('happy'); },
    clear() { log.replaceChildren(); topic = null; next = START; },
    game() { link('Play the seven puzzles, one per paper', 'game.html'); },
  };

  // Questions about Yan and this page. The first match wins.
  const general = [
    [/^(hi|hello|hey|hiya|good (morning|afternoon|evening))\b/, () => { say('Hi. Ask me anything about Yan’s research.'); next = START; }],
    [/^(thanks|thank you|thx|cool|nice|wow|awesome|great)\b/, () => { say('Glad to help.'); mood('happy'); }],
    [/\b(are|r) (you|u) .*(ai|bot|robot|real|human|chatgpt|claude|person)\b|who are you|what are you/, () => say('I’m a small script, not an AI. I match your question to notes written from Yan’s papers. Nothing you type leaves this page.')],
    [/what can (you|i) (do|ask)|how do(es)? (you|this) work$|^\?+$/, () => commands.help()],
    [/\b(im|i am) (a |an )?.*(student|undergrad|freshman|phd)/, () => {
      say('Welcome. Start with the game: seven short puzzles, one per paper. Then try PhantomMotion, which needs only a little physics to follow.');
      link('Play the game', 'game.html'); next = ['What does Yan teach?', 'What is PhantomMotion?', 'How do I contact Yan?'];
    }],
    [/\b(im|i am) (a |an )?.*(reporter|journalist|writer|press)|\bmedia\b/, () => {
      say('Three findings in plain words:');
      say('• A laser can make a security camera record nobody, from up to 120 meters away.');
      say('• Many cameras without a paid plan save no video, and their Wi-Fi traffic shows it.');
      say('• A PIN typed in VR can be worked out from video of the hand.');
      say(`For an interview, write to ${text(document, '.mail')}.`);
      next = ['Can a laser fool a camera?', 'Is my camera really recording?', 'Did any vendor pay a bug bounty?'];
    }],
    [/\bi (own|have|bought) (a |an |some )?.*camera|(protect|secure|defend|safe).*\b(my|a|our|home|house|security) .*(camera|home|house)|(camera|home).*(safer|secure)\b/, () => {
      say('Three things Yan’s papers suggest:');
      say('• Check that your camera really saves video. Many send only an alert without a paid plan.');
      say('• Treat alerts with nothing in the video with care. Motion sensors can be fooled by heat.');
      say('• Wi-Fi traffic can show what a camera is doing even when it is encrypted.');
      next = ['Is my camera really recording?', 'Can a laser fool a camera?'];
    }],
    [/bug bount|paid.*bounty/, () => { say('Yes, Arlo paid a bug bounty twice: for WeakCamID (CCS 2023) and for PhantomMotion (NDSS 2026).'); next = ['What is WeakCamID?', 'What is PhantomMotion?']; }],
    [/\b(teach(es|ing)?|courses?|class(es)?)\b(?! me)/, () => { say(all('#teaching h3, #teaching li, #teaching p').map(e => (e.tagName === 'LI' ? '• ' : '') + e.textContent.trim()).join('\n')); }],
    [/\bpatents?\b/, () => all('#patents h3').forEach(h => { say(h.textContent.trim()); say(h.nextElementSibling.textContent.trim(), 'dim'); })],
    [/work(s|ed|ing)? with|collaborat|co-?authors?$|colleagues/, () => {
      const names = new Set(papers().flatMap(p => p.meta.split('.')[0].split(',').map(n => n.trim())));
      names.delete('Yan He');
      say(`Yan’s co-authors: ${[...names].join(', ')}.`);
      say(`To work together, write to ${text(document, '.mail')}.`, 'dim');
    }],
    [/e-?mail|contact|reach|get in touch|\b(join|hire|hiring|openings?|positions?|internships?|advis)/, () => commands.contact()],
    [/linkedin|scholar/, () => all('footer a').filter(a => /linkedin|scholar/i.test(a.textContent)).forEach(a => link(a.textContent, a.href))],
    [/who (is|s) (yan|he|this)|whos yan|about (yan|him|you)$|\bbio\b|where (is|does) (yan|he)|\bdegree\b|\bphd\b/, () => commands.about()],
    [/(newest|latest|recent|last|new) (paper|work|publication|research)|whats new|what is new/, () => { const p = papers()[0]; say(`The newest is ${p.heading} (${p.venue}).`); const w = WORKS.find(w => entry(w)?.heading === p.heading); if (w) { topic = w; told = new Set(['what']); } next = [`What is ${p.name}?`, 'papers', 'news']; }],
    [/how many (papers|publications)/, () => { say(`${papers().length} papers, from ${papers().at(-1).venue.slice(-4)} to ${papers()[0].venue.slice(-4)}.`); next = ['papers', 'What is the newest paper?']; }],
    [/\b(all|list|which|what) (the |his |of the |your )?(papers|publications)\b(?!.*\b20\d\d)/, () => commands.papers()],
    [/what (does|do) (yan|he|you) (do|study|research)|research (interests?|areas?|topics?)/, () => { commands.about(); next = ['Can a laser fool a camera?', 'Can someone steal my VR PIN?', 'papers']; }],
  ];

  function understand(line) {
    const words = split(line), plain = line.toLowerCase().replace(/[’']/g, '').trim();
    if (words.length === 1 && Object.hasOwn(commands, words[0])) return commands[words[0]]();

    const found = rank(words), best = found[0]?.work, verb = words.find(w => !['please', 'can', 'you', 'could', 'just'].includes(w));
    const number = plain.match(/^\w+ (?:paper )?#?(\d)$/)?.[1];
    const picked = number ? papers()[number - 1] : null;
    const chosen = picked ? WORKS.find(w => entry(w)?.heading === picked.heading) : best || topic;

    if (has(words, ['cite', 'citation', 'bibtex'])) {
      if (chosen) return cite(chosen);
      say('Which one should I cite?'); next = ['Cite PhantomMotion', 'Cite MotionDecipher', 'Cite MotionCompass']; return;
    }
    if (['open', 'read', 'download'].includes(verb)) {
      if (number && !picked) return say(`Pick a number from 1 to ${papers().length}.`);
      if (words.includes('cv') || words.includes('resume')) return commands.cv();
      if (chosen) { topic = chosen; follow(); return openPaper(entry(chosen)); }
      return commands.papers();
    }
    if (words.includes('resume') || words.includes('cv')) return commands.cv();
    if (['play', 'game', 'games', 'puzzle', 'puzzles'].some(w => words.includes(w))) {
      if (best) return link(`Play the ${best.id.replace(/^the /, '')} puzzle`, `game.html#${best.game}`);
      return commands.game();
    }
    if (['show', 'scroll', 'where'].includes(verb) && best && verb !== 'where') return reveal(best);

    const year = plain.match(/\b(20[12]\d)\b/)?.[1];
    if (year && /paper|publish|publication|work|^in |^from /.test(plain) && !(best && found[0].score > 8)) {
      const hits = papers().filter(p => p.venue.includes(year));
      return hits.length ? list(hits) : say(`No papers listed from ${year}.`);
    }
    if (/\b(compare|versus|vs|difference)\b/.test(plain) && found.length > 1) {
      found.slice(0, 2).forEach(r => { say(r.work.id, 'name'); say(r.work.what); });
      next = found.slice(0, 2).map(r => `What is ${short(r.work)}?`); return;
    }

    const strong = found[0]?.score > 8;
    if (!strong) for (const [test, act] of general) if (test.test(plain)) return act();

    let about = /^(which|what) (cameras|headsets|devices|brands|models)\b/.test(plain) ? 'devices' : aspectOf(words);
    if (best) {
      // "What about WeakCamID?" keeps the last kind of question.
      if (/^(and|what about|how about)\b/.test(plain) && topic && topic !== best) return answer(best, aspect);
      // "How do I find..." wants the idea first. "How does it work" wants the method.
      if (about === 'how' && !/\b(works?|method|explain)\b/.test(plain) && topic !== best) about = 'what';
      // A brand or a time word alone doesn't make a question about devices or speed.
      if (about === 'speed' && !/how (long|fast|quick)|\b(seconds|speed)\b/.test(plain)) about = 'what';
      if (about === 'accuracy' && !/how|accura|reliab|success|error|percent|result/.test(plain)) about = 'what';
      return answer(best, about || 'what');
    }
    if (topic && /^(tell me )?(more|go on|next|continue|else|and)\b|\bmore\b/.test(plain)) {
      const left = Object.keys(FOLLOW).find(k => topic[k] && !told.has(k));
      return left ? answer(topic, left) : say('That’s all I have on this one. The paper has the rest.');
    }
    if (topic && about && words.length < 9) return answer(topic, about);
    if (about && about !== 'what' && about !== 'how') { say('Which work do you mean?'); next = ['PhantomMotion', 'MotionDecipher', 'MotionCompass']; return; }
    say('I don’t know that one. I only know Yan’s research and this page.');
    say(`You can ask Yan: ${text(document, '.mail')}`, 'dim');
    next = START;
  }

  function run(line) {
    line = line.trim();
    if (!line) return;
    past.push(line); at = past.length;
    const asked = say(line, 'you');
    next = START;
    understand(line);
    offer(next);
    log.scrollTop = asked.isConnected ? asked.offsetTop - log.offsetTop : 0;
  }

  input.addEventListener('input', () => {
    const typed = split(input.value);
    if (!typed.length) return offer(next);
    const hits = QUESTIONS.filter(q => { const w = split(q); return typed.every(t => w.some(x => x.startsWith(t))); }).slice(0, 3);
    offer(hits.length ? hits : next);
  });
  form.addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', e => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
    input.value = past[at] || '';
  });

  // The camera button in the corner opens and closes the console.
  const panel = $('panel'), toggle = $('toggle');
  function show(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', open);
    // Skip focusing on touch screens, where it would pop up the keyboard.
    if (open && matchMedia('(pointer: fine)').matches) input.focus();
  }
  toggle.addEventListener('click', () => show(panel.hidden));
  $('close').addEventListener('click', () => { show(false); toggle.focus(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) { show(false); toggle.focus(); }
  });

  // The camera keeps an eye on the pointer.
  document.addEventListener('pointermove', e => {
    const b = cam.getBoundingClientRect();
    const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
    const d = Math.hypot(dx, dy) || 1, reach = Math.min(2.5, d / 28);
    pupil.setAttribute('transform', `translate(${(dx / d * reach).toFixed(1)} ${(dy / d * reach / 2).toFixed(1)})`);
  }, { passive: true });

  say('Ask me about Yan’s research, in your own words.', 'dim');
  offer(START);
}

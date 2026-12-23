// The little console. It reads its answers from the page itself,
// so updating index.html updates the console too.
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
    name: text(li, 'h3').split(':')[0],
    venue: text(li, '.venue'),
    pdf: li.querySelector('h3 a')?.href,
  }));

  const commands = {
    help: ['list commands', () => { for (const [k, v] of Object.entries(commands)) say(`${k.padEnd(8)} ${v[0]}`); }],
    about: ['who is Yan?', () => say(text(document, '.about > p'))],
    news: ['what is new', () => all('.news dl div').forEach(d => say(`${text(d, 'dt')}: ${text(d, 'dd')}`))],
    papers: ['list papers', () => {
      papers().forEach((p, i) => say(`${i + 1}. ${p.name} (${p.venue})`));
      say('Type "open 2" to read one.', 'dim');
    }],
    open: ['open a paper, e.g. open 2', n => {
      const list = papers(), p = list[n - 1];
      if (!p) say(`Pick a number from 1 to ${list.length}.`);
      else if (!p.pdf) say(`${p.name} has no PDF here yet.`);
      else { say(`Opening ${p.name}`); window.open(p.pdf, '_blank', 'noopener'); }
    }],
    contact: ['say hello', () => say(text(document, '.mail'))],
    cv: ['open the CV', () => { say('Opening the CV'); window.open('cv.pdf', '_blank', 'noopener'); }],
    laser: ['point a laser at the camera', () => { say('Ow, my lens.'); mood('dazzled', 4500); if (innerWidth < 760) show(false); go('top'); $('sweep').click(); }],
    pet: ['pet the camera', () => { say('Thank you.'); mood('happy'); }],
    clear: ['tidy up', () => log.replaceChildren()],
  };

  function run(line) {
    line = line.trim();
    if (!line) return;
    past.push(line); at = past.length;
    const asked = say(line, 'you');
    const [name, arg] = line.toLowerCase().split(/\s+/);
    if (Object.hasOwn(commands, name)) commands[name][1](arg);
    else { say(`I don’t know "${name}". Try help.`); }
    log.scrollTop = asked.isConnected ? asked.offsetTop - log.offsetTop : 0;
  }

  form.addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', e => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
    input.value = past[at] || '';
  });
  all('.chips button').forEach(b => b.addEventListener('click', () => run(b.textContent)));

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

  say('Pick one below, or type help to see everything.', 'dim');
}

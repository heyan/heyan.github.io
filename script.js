// Simple typewriter effect (kept for potential reuse)
function typewriterEffect(el, text, speed = 45, done) {
  if (!el) return;
  let i = 0;
  el.textContent = '';
  (function type() {
    if (i < text.length) {
      el.textContent += text.charAt(i);
      i++;
      setTimeout(type, speed);
    } else if (done) {
      done();
    }
  })();
}

const CONTACT = {
  email: 'heyan@ou.edu',
  location: 'University of Oklahoma, Norman, OK',
  linkedin: 'https://www.linkedin.com/in/heyanok/',
  scholar: 'https://scholar.google.com/citations?user=JjMvRJMAAAAJ'
};

const PUBLICATIONS = [
  {
    key: 'ndss2026',
    title: 'PhantomMotion: Laser-Based Motion Injection Attacks on Wireless Security Surveillance Systems',
    venue: 'NDSS 2026 (San Diego)',
    status: 'Accepted',
    pdf: 'ndss.pdf',
    note: 'Laser-based motion injection attacks on wireless security surveillance systems.'
  },
  {
    key: 'raid2025',
    title: 'MotionDecipher: General Video-assisted Passcode Inference In Virtual Reality',
    venue: 'RAID 2025',
    status: 'Published',
    pdf: 'RAID25.pdf'
  },
  {
    key: 'tmc2023',
    title: 'Precise wireless camera localization leveraging traffic-aided spatial analysis',
    venue: 'IEEE TMC 2023',
    status: 'Published',
    pdf: 'TMC.pdf'
  },
  {
    key: 'ccs2023',
    title: 'When free tier becomes free to enter: Identifying security cameras with no cloud subscription',
    venue: 'CCS 2023',
    status: 'Published',
    pdf: 'CCS.pdf'
  },
  {
    key: 'mobisys2021',
    title: 'MotionCompass: Pinpointing wireless cameras via motion-activated traffic',
    venue: 'MobiSys 2021',
    status: 'Published',
    pdf: 'MobiSys.pdf'
  },
  {
    key: 'mass2020',
    title: 'Virtual Step PIN Pad: Towards foot-input authentication using geophones',
    venue: 'MASS 2020',
    status: 'Published',
    pdf: 'MASS.pdf'
  }
];

const COURSES = [
  'CS202 Secure Programming',
  'CS365 Computer Networking',
  'CS335 Introduction to Cybersecurity',
  'Embedded Systems',
  'Operating Systems',
  'Computer Security',
  'Machine Learning',
  'Database Management',
  'Computer Organization'
];

let gameActive = false;
let gameNumber = null;
let gameAttempts = 0;

function appendLine(container, text, className) {
  const line = document.createElement('div');
  line.className = className ? `terminal-line ${className}` : 'terminal-line';
  line.textContent = text;
  container.appendChild(line);
  container.scrollTop = container.scrollHeight;
  return line;
}

function publicationLines() {
  return PUBLICATIONS.map(p => {
    const pdfPart = p.pdf ? `pdf: ${p.pdf}` : 'pdf pending';
    return `${p.title} — ${p.venue} (${p.status}) [${pdfPart}] [key: ${p.key}]`;
  });
}

function formatPublicationDetail(key) {
  const pub = PUBLICATIONS.find(p => p.key === key.toLowerCase());
  if (!pub) return `No publication found for key '${key}'. Try 'publications' to see keys.`;
  const link = pub.pdf ? `Link: ${pub.pdf}` : 'Link: pending';
  const note = pub.note ? `Note: ${pub.note}` : '';
  return `${pub.title}\n${pub.venue} — ${pub.status}\n${link}${note ? `\n${note}` : ''}`;
}

function appendContactLines(outputEl) {
  appendLine(outputEl, `Email: ${CONTACT.email}`);
  appendLine(outputEl, `Location: ${CONTACT.location}`);
  appendLine(outputEl, `LinkedIn: linkedin.com/in/heyanok`);
  appendLine(outputEl, 'Google Scholar: scholar.google.com/citations?user=JjMvRJMAAAAJ');
}

function startGame(outputEl) {
  gameActive = true;
  gameNumber = Math.floor(Math.random() * 20) + 1;
  gameAttempts = 0;
  appendLine(outputEl, 'Guess a number between 1 and 20. Type quit to exit.');
}

function handleGameGuess(outputEl, input) {
  const guess = Number(input);
  if (Number.isNaN(guess)) {
    appendLine(outputEl, 'Enter a number between 1 and 20, or type quit to exit.');
    return;
  }
  gameAttempts += 1;
  if (guess === gameNumber) {
    appendLine(outputEl, `Correct! You guessed it in ${gameAttempts} tries.`);
    gameActive = false;
    gameNumber = null;
    gameAttempts = 0;
  } else if (guess < gameNumber) {
    appendLine(outputEl, 'Too low.');
  } else {
    appendLine(outputEl, 'Too high.');
  }
}

function initTerminal() {
  const outputEl = document.getElementById('terminal-output');
  const form = document.getElementById('terminal-form');
  const input = document.getElementById('terminal-input');
  const windowEl = document.querySelector('.os-window');
  const minimizeButton = document.querySelector('.minimize-window');
  const clockEl = document.getElementById('os-clock');
  if (!outputEl || !form || !input) return;

  const history = [];
  let historyIndex = 0;
  let matrixTimer = null;

  const helpText = [
    "help                show available commands",
    "neofetch            display workstation profile",
    "matrix              run a tiny glyph animation",
    "audit               inspect this page locally",
    "stop                stop an animation",
    "ls                  list workstation files",
    "whoami              show the current guest profile",
    "open <app>          launch profile, research, courses, contact, or cv",
    "about               brief bio",
    "contact             email, location, LinkedIn, Scholar",
    "cat contact.txt     print contact info",
    "email               print email",
    "linkedin            print LinkedIn profile",
    "scholar             print Google Scholar",
    "location            print location",
    "publications        list all publications (keys)",
    "pub <key>           details for a publication",
    "courses             list courses assisted",
    "cv                  link to CV",
    "game                play a number guess (1-20)",
    "quit                exit game mode",
    "clear               clear the terminal"
  ];

  function runMatrix() {
    if (matrixTimer) window.clearInterval(matrixTimer);
    const glyphs = '01{}[]<>/\\|*+-';
    const line = appendLine(outputEl, '', 'matrix-output');
    let frame = 0;
    const drawFrame = () => {
      line.textContent = Array.from({ length: 5 }, () =>
        Array.from({ length: 30 }, () => glyphs[Math.floor(Math.random() * glyphs.length)]).join('')
      ).join('\n');
      frame += 1;
      if (frame >= 22) {
        window.clearInterval(matrixTimer);
        matrixTimer = null;
        line.textContent += '\n[simulation complete]';
      }
    };
    drawFrame();
    matrixTimer = window.setInterval(drawFrame, 90);
  }

  function showNeofetch() {
    [
      '    __   __       YAN HE / CYBERSECURITY',
      '   / /  / /       ───────────────────────',
      '  / /__/ /        OS      YANOS 0.26',
      ' /______/         ROLE    Assistant Professor',
      '                  CAMPUS  Park University',
      '                  FOCUS   Cyber-physical security',
      '                  MODE    Guest session'
    ].forEach((line) => appendLine(outputEl, line, 'system-info'));
  }

  function auditPage() {
    const links = [...document.querySelectorAll('a[href]')];
    const internalLinks = links.filter((link) => {
      try { return new URL(link.href, window.location.href).origin === window.location.origin; }
      catch { return false; }
    }).length;
    const externalLinks = links.length - internalLinks;
    const images = document.querySelectorAll('img').length;
    appendLine(outputEl, 'LOCAL PAGE AUDIT  /  read-only');
    appendLine(outputEl, `Navigation links ........ ${links.length}`);
    appendLine(outputEl, `Same-site links ......... ${internalLinks}`);
    appendLine(outputEl, `External links .......... ${externalLinks}`);
    appendLine(outputEl, `Image elements .......... ${images}`);
    appendLine(outputEl, 'Network requests ........ 0');
    appendLine(outputEl, 'Scope: current page DOM only.');
  }

  function runCommand(raw) {
    const cmd = raw.trim();
    if (!cmd) {
      appendLine(outputEl, "Welcome to my page! Type 'help' to explore this cute terminal.");
      return;
    }
    appendLine(outputEl, `$ ${cmd}`, 'user');

    const [base, ...rest] = cmd.split(/\s+/);
    const arg = rest.join(' ');

    if (gameActive && base.toLowerCase() !== 'quit') {
      handleGameGuess(outputEl, cmd);
      return;
    }

    switch (base.toLowerCase()) {
      case 'help':
        helpText.forEach(line => appendLine(outputEl, line));
        break;
      case 'neofetch':
        showNeofetch();
        break;
      case 'matrix':
        runMatrix();
        break;
      case 'audit':
        auditPage();
        break;
      case 'stop':
        if (matrixTimer) {
          window.clearInterval(matrixTimer);
          matrixTimer = null;
          appendLine(outputEl, 'Animation stopped.');
        } else {
          appendLine(outputEl, 'Nothing is running.');
        }
        break;
      case 'about':
        appendLine(outputEl, 'Yan He — Assistant Professor of Cybersecurity at Park University, since August 2026.');
        appendLine(outputEl, 'Research: security and privacy in cyber-physical, embedded, and vision systems.');
        break;
      case 'whoami':
        appendLine(outputEl, 'guest — visitor session on yanhe.dev');
        break;
      case 'ls':
        ['about.txt', 'publications/', 'courses/', 'contact.txt', 'cv.pdf'].forEach(item => appendLine(outputEl, item));
        break;
      case 'open': {
        const apps = {
          profile: ['about', 'Profile'],
          research: ['publications', 'Research'],
          courses: ['courses', 'Courses'],
          contact: ['contact', 'Contact']
        };
        const app = apps[arg.toLowerCase()];
        if (app) {
          appendLine(outputEl, `Launching ${app[1]}…`);
          runCommand(app[0]);
        } else if (arg.toLowerCase() === 'cv') {
          appendLine(outputEl, 'Launching CV…');
          window.open('cv.pdf', '_blank', 'noopener');
        } else {
          appendLine(outputEl, 'Usage: open <profile|research|courses|contact|cv>');
        }
        break;
      }
      case 'contact':
        appendContactLines(outputEl);
        break;
      case 'cat':
        if (arg.toLowerCase() === 'contact.txt') {
          appendContactLines(outputEl);
        } else {
          appendLine(outputEl, "Usage: cat contact.txt");
        }
        break;
      case 'email':
        appendLine(outputEl, CONTACT.email);
        break;
      case 'linkedin':
        appendLine(outputEl, CONTACT.linkedin);
        break;
      case 'scholar':
        appendLine(outputEl, CONTACT.scholar);
        break;
      case 'location':
        appendLine(outputEl, CONTACT.location);
        break;
      case 'publications':
        publicationLines().forEach(line => appendLine(outputEl, line));
        break;
      case 'pub':
        if (!arg) {
          appendLine(outputEl, "Usage: pub <key>. Run 'publications' to see keys.");
        } else {
          const pub = PUBLICATIONS.find(p => p.key === arg.toLowerCase());
          if (!pub) {
            appendLine(outputEl, `No publication found for key '${arg}'. Try 'publications' to see keys.`);
          } else {
            appendLine(outputEl, formatPublicationDetail(arg));
            if (pub.pdf) {
              appendLine(outputEl, `Opening ${pub.pdf}`);
              window.open(pub.pdf, '_blank');
            }
          }
        }
        break;
      case 'courses':
        COURSES.forEach(c => appendLine(outputEl, c));
        break;
      case 'cv':
        appendLine(outputEl, 'Opening CV: cv.pdf');
        window.location.href = 'cv.pdf';
        break;
      case 'game':
        startGame(outputEl);
        break;
      case 'quit':
        if (gameActive) {
          appendLine(outputEl, 'Exited game.');
          gameActive = false;
          gameNumber = null;
          gameAttempts = 0;
        } else {
          appendLine(outputEl, 'No active game to quit.');
        }
        break;
      case 'clear':
        if (matrixTimer) window.clearInterval(matrixTimer);
        matrixTimer = null;
        outputEl.innerHTML = '';
        break;
      default:
        appendLine(outputEl, `Command not found: ${base}. Try 'help'.`);
    }
  }

  appendLine(outputEl, 'YANOS session ready. Type help to explore the workstation.');

  minimizeButton?.addEventListener('click', (event) => {
    event.stopPropagation();
    windowEl?.classList.add('is-minimized');
  });
  windowEl?.querySelector('.os-titlebar')?.addEventListener('click', (event) => {
    if (event.target.closest('.window-controls')) return;
    windowEl.classList.remove('is-minimized');
  });

  const updateClock = () => {
    if (clockEl) clockEl.textContent = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date());
  };
  updateClock();
  window.setInterval(updateClock, 30000);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value.slice(0, 120);
    if (value.trim()) {
      history.push(value);
      historyIndex = history.length;
    }
    runCommand(value);
    input.value = '';
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
    } else if (event.key === 'ArrowDown' && history.length) {
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] || '';
    } else if (event.ctrlKey && event.key.toLowerCase() === 'l') {
      event.preventDefault();
      outputEl.replaceChildren();
    }
  });
}

function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const targetId = anchor.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

function initHeroType() {
  const el = document.getElementById('hero-type');
  typewriterEffect(el, '');
}

window.addEventListener('DOMContentLoaded', () => {
  initHeroType();
  initTerminal();
  initSmoothAnchors();
  initReveal();
});

function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  elements.forEach(el => observer.observe(el));
}

document.documentElement.classList.add('ready');
// Menú móvil
const toggle = document.querySelector('.nav-toggle');
const menu = document.getElementById('menu');

toggle.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
menu.querySelectorAll('a').forEach(link =>
  link.addEventListener('click', () => {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  })
);

// Cabecera compacta al hacer scroll
const header = document.querySelector('.site-header');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Contadores
function countUp(el) {
  const target = Number(el.dataset.to);
  if (reduce) { el.textContent = target; return; }
  const start = performance.now();
  const duration = 1600;
  const tick = now => {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Aparición al hacer scroll
const targets = document.querySelectorAll('[data-reveal], [data-stagger]');
const counters = document.querySelectorAll('.count');

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  targets.forEach(t => io.observe(t));

  const co = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      countUp(entry.target);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.6 });
  counters.forEach(c => co.observe(c));
} else {
  targets.forEach(t => t.classList.add('in'));
}

// Seguridad: si algo falla, el contenido se muestra igualmente
setTimeout(() => {
  document.querySelectorAll('[data-reveal], [data-stagger]').forEach(t => t.classList.add('in'));
}, 2500);

// Selector de avería -> WhatsApp
const helperText = document.getElementById('helper-text');
const helperMsg = document.getElementById('helper-msg');
const helperLink = document.getElementById('helper-link');
const WA = 'https://api.whatsapp.com/send?phone=34672093572&text=';
function updateHelperLink() {
  helperLink.href = WA + encodeURIComponent(helperMsg.value.trim() || 'Hola, quiero pedir cita en el taller.');
}
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('on'));
    chip.classList.add('on');
    helperText.textContent = chip.dataset.r;
    const t = chip.dataset.t;
    helperMsg.value = 'Hola, ' + t.charAt(0).toLowerCase() + t.slice(1) + '. ¿Podéis darme cita?';
    updateHelperLink();
  });
});
helperMsg.addEventListener('input', updateHelperLink);
helperLink.addEventListener('click', updateHelperLink);

// Barra de progreso
const bar = document.querySelector('.progress');
function progress() {
  const h = document.documentElement.scrollHeight - window.innerHeight;
  bar.style.transform = 'scaleX(' + (h > 0 ? window.scrollY / h : 0) + ')';
}
window.addEventListener('scroll', progress, { passive: true });
progress();

// Palabras que se escriben solas
const typed = document.getElementById('typed');
if (typed && !reduce) {
  const words = ['camiones', 'tacógrafos', 'vehículos eléctricos', 'flotas', 'recambios'];
  let w = 0, ch = words[0].length, del = true;
  (function loop() {
    const word = words[w];
    typed.textContent = word.slice(0, ch);
    let wait = del ? 45 : 85;
    if (del) { ch--; if (ch < 0) { del = false; w = (w + 1) % words.length; ch = 0; wait = 300; } }
    else { ch++; if (ch > words[w].length) { del = true; ch = words[w].length; wait = 1600; } }
    setTimeout(loop, wait);
  })();
}

// Cartel que se inclina con el ratón (solo escritorio)
const sign = document.querySelector('.sign');
if (sign && !reduce && window.matchMedia('(hover: hover)').matches) {
  const panel = sign.querySelector('.sign-panel');
  sign.addEventListener('mousemove', e => {
    const r = sign.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    panel.style.animation = 'none';
    panel.style.transform = 'rotateY(' + (x * 14) + 'deg) rotateX(' + (-y * 12) + 'deg)';
  });
  sign.addEventListener('mouseleave', () => {
    panel.style.transform = '';
    panel.style.animation = '';
  });
}

// Sección activa en el menú
const links = [...document.querySelectorAll('.nav a[href^="#"]:not(.btn)')];
const secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(sec => spy.observe(sec));
}

// Parallax suave y botón de volver arriba
const gears = document.querySelectorAll('.hero-gear');
const scene = document.querySelector('.live .scene');
const toTop = document.querySelector('.to-top');
let ticking = false;
function onScrollFx() {
  const y = window.scrollY;
  if (!reduce) {
    gears.forEach(g => g.style.setProperty('--py', (y * 0.25).toFixed(1)));
    if (scene) {
      const r = scene.parentElement.getBoundingClientRect();
      scene.style.setProperty('--sy', ((r.top + r.height / 2 - window.innerHeight / 2) * -0.06).toFixed(1));
    }
  }
  toTop.classList.toggle('show', y > 700);
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(onScrollFx); }
}, { passive: true });
onScrollFx();
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Letras que aparecen una a una (títulos)
if (!reduce) {
  const heads = document.querySelectorAll('h1, h2, .why-title');
  heads.forEach(h => {
    const text = h.textContent;
    h.setAttribute('aria-label', text.trim());
    h.classList.add('split');
    h.textContent = '';
    let i = 0;
    text.trim().split(/\s+/).forEach((word, wi, arr) => {
      const w = document.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      [...word].forEach(letter => {
        const ch = document.createElement('span');
        ch.className = 'ch';
        ch.style.setProperty('--i', i++);
        ch.textContent = letter;
        w.appendChild(ch);
      });
      h.appendChild(w);
      if (wi < arr.length - 1) h.appendChild(document.createTextNode(' '));
    });
  });
  const ltObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('lt-in');
      obs.unobserve(e.target);
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('.split').forEach(h => ltObs.observe(h));
}

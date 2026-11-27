document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Toasts ---------- */
  const box = $('#toasts');
  function toast(msg, ms = 3200) {
    const t = document.createElement('div');
    t.className = 'toast-msg';
    t.textContent = msg;
    box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, ms);
  }

  /* ---------- Modo claro / oscuro ---------- */
  const toggle = $('#theme-toggle'), icon = $('#theme-icon');
  function applyTheme(dark) {
    body.classList.toggle('dark', dark);
    icon.className = dark ? 'fas fa-sun' : 'fas fa-moon';
    toggle.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
  }
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  applyTheme(saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches);
  toggle.addEventListener('click', () => {
    const dark = !body.classList.contains('dark');
    applyTheme(dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    toast(dark ? 'Modo oscuro activado 🌙' : 'Modo claro activado ☀️');
  });

  /* ---------- Scroll suave + menú móvil ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const id = a.getAttribute('href');
    if (id.length > 1) $(id)?.scrollIntoView({ behavior: 'smooth' });
    const menu = $('#menu');
    if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  }));

  /* ---------- Mensaje de agradecimiento en cualquier clic + chispas ---------- */
  const thanks = ['¡Gracias por tu clic! ✨', 'Gracias por explorar mi portafolio 🚀', '¡Clic recibido, gracias! 💜', 'Gracias por tu visita 🙌'];
  let last = 0;
  document.addEventListener('click', e => {
    if (e.target.closest('#toasts, input, textarea, #search-form, #theme-toggle, form')) return;
    if (!reduce) {
      const colors = ['#c9a24b', '#e6c97a', '#ffffff', '#7ea6e0'];
      for (let i = 0; i < 8; i++) {
        const s = document.createElement('span');
        const ang = (i / 8) * Math.PI * 2;
        s.className = 'spark';
        s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;background:${colors[i % 4]};--dx:${Math.cos(ang) * 40}px;--dy:${Math.sin(ang) * 40}px`;
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 700);
      }
    }
    const now = Date.now();
    if (now - last < 900) return;
    last = now;
    const el = e.target.closest('[data-msg]');
    toast(el ? el.dataset.msg : thanks[Math.floor(Math.random() * thanks.length)]);
  });

  /* ---------- Efecto de escritura ---------- */
  const roles = ['Bases de datos con SQL Server', 'Desarrollo de aplicaciones', 'Análisis y reportes', 'Soporte técnico'];
  const typed = $('#typed');
  let r = 0, c = 0, del = false;
  (function type() {
    const word = roles[r];
    typed.textContent = word.slice(0, c);
    if (!del && c === word.length) { del = true; return setTimeout(type, 1400); }
    if (del && c === 0) { del = false; r = (r + 1) % roles.length; }
    c += del ? -1 : 1;
    setTimeout(type, del ? 35 : 80);
  })();

  /* ---------- Fondo animado de partículas (hero) ---------- */
  const cv = $('#net'), ctx = cv.getContext('2d');
  let W, H, pts = [], mouse = { x: -999, y: -999 };
  function size() { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; pts = Array.from({ length: Math.min(70, Math.floor(W / 18)) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .6, vy: (Math.random() - .5) * .6 })); }
  size(); window.addEventListener('resize', size);
  cv.parentElement.addEventListener('mousemove', e => { const b = cv.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; });
  (function draw() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach((p, i) => {
      if (!reduce) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 7); ctx.fill();
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 120) { ctx.strokeStyle = `rgba(255,255,255,${.35 - d / 400})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
      const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < 150) { ctx.strokeStyle = 'rgba(230,201,122,.6)'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    });
    requestAnimationFrame(draw);
  })();

  /* ---------- Brillo del cursor, barra de progreso e inclinación 3D ---------- */
  const glow = $('#glow'), prog = $('#progress');
  document.addEventListener('mousemove', e => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    prog.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
  }, { passive: true });
  $$('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const b = card.getBoundingClientRect();
      card.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 12 + 'deg');
      card.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 12 + 'deg');
    });
    card.addEventListener('mouseleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  });

  /* ---------- Aparición, barras, contadores y menú activo ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target;
    el.classList.add('in');
    $$('.bar i', el).forEach(b => b.style.width = b.dataset.level + '%');
    $$('[data-count]', el).forEach(n => {
      const to = +n.dataset.count; let v = 0;
      const t = setInterval(() => { n.textContent = ++v; if (v >= to) clearInterval(t); }, 250);
    });
    io.unobserve(el);
  }), { threshold: .2 });
  $$('.reveal').forEach(el => io.observe(el));

  const spy = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) $$('.nav-link').forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
  }), { threshold: .5 });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- Buscador funcional ---------- */
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const input = $('#search'), items = $$('.searchable');
  function search(scroll) {
    const q = norm(input.value.trim());
    items.forEach(i => i.classList.remove('match', 'dim'));
    if (!q) return;
    const hits = items.filter(i => norm(i.textContent).includes(q));
    const sec = $$('main section[data-keys]').find(s => norm(s.dataset.keys).split(' ').some(k => k && (k.startsWith(q) || q.startsWith(k))));
    if (hits.length) {
      items.forEach(i => i.classList.add(hits.includes(i) ? 'match' : 'dim'));
      hits.forEach(h => h.classList.remove('dim'));
      if (scroll) { hits[0].scrollIntoView({ behavior: 'smooth', block: 'center' }); toast(`🔎 ${hits.length} resultado(s) para "${input.value.trim()}"`); }
    } else if (sec) {
      if (scroll) { sec.scrollIntoView({ behavior: 'smooth' }); toast('📍 Te llevé a la sección que buscabas'); }
    } else if (scroll) {
      toast(`Sin resultados para "${input.value.trim()}". Prueba con: proyectos, SQL, experiencia…`);
    }
  }
  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => search(false), 250); });
  $('#search-form').addEventListener('submit', e => { e.preventDefault(); search(true); });

  /* ---------- Formulario con confirmación ---------- */
  const form = $('#contact-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.classList.add('was-validated'); toast('Completa todos los campos con un correo válido 📝'); return; }
    alert('¡Mensaje enviado! 📧');
    toast('Mensaje enviado. Gracias, espera respuesta 💌', 5000);
    form.reset();
  });

  $('#year').textContent = new Date().getFullYear();
});

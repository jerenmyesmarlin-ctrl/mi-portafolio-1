document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const videoEmbed = $('#video-embed');
  const videoFallback = $('#video-fallback');
  if (window.location.protocol === 'file:' && videoEmbed && videoFallback) {
    videoEmbed.remove();
    videoFallback.classList.remove('d-none');
  } else if (videoEmbed) {
    const videoFrame = $('iframe', videoEmbed);
    if (videoFrame && videoFrame.dataset.src) videoFrame.src = videoFrame.dataset.src;
  }

  /* ---------- Toasts ---------- */
  const box = $('#toasts');
  function toast(msg, ms = 3200) {
    if (!box) return;
    const t = document.createElement('div');
    t.className = 'toast-msg';
    t.textContent = msg;
    box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => {
      t.classList.add('out');
      setTimeout(() => t.remove(), 400);
    }, ms);
  }

  /* ---------- Modo claro / oscuro ---------- */
  const toggle = $('#theme-toggle');
  const icon = $('#theme-icon');
  function applyTheme(dark) {
    body.classList.toggle('dark', dark);
    if (icon) icon.className = dark ? 'fas fa-sun' : 'fas fa-moon';
    if (toggle) {
      toggle.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    }
  }
  let saved = null;
  try {
    saved = localStorage.getItem('theme');
  } catch (e) {}
  applyTheme(saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches);

  if (toggle) {
    toggle.addEventListener('click', () => {
      const dark = !body.classList.contains('dark');
      applyTheme(dark);
      try {
        localStorage.setItem('theme', dark ? 'dark' : 'light');
      } catch (e) {}
      toast(dark ? 'Modo oscuro activado' : 'Modo claro activado');
    });
  }

  /* ---------- Scroll suave + menú móvil ---------- */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (!id || id === '#') {
        e.preventDefault();
        return;
      }
      const targetEl = $(id);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
      const menu = $('#menu');
      if (menu && menu.classList.contains('show') && window.bootstrap?.Collapse) {
        window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  });

  /* ---------- Mensaje de agradecimiento en cualquier clic + chispas ---------- */
  const thanks = [
    '¡Gracias por tu clic!',
    'Gracias por explorar mi portafolio',
    '¡Clic recibido, gracias!',
    'Gracias por tu visita'
  ];
  let last = 0;
  document.addEventListener('click', e => {
    if (e.target.closest('#toasts, input, textarea, select, #search-form, #theme-toggle, #audio-toggle, #play-pause-card, #prev-track, #next-track, .filter-btn, .modal, form')) {
      return;
    }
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
  const roles = [
    'Bases de datos con SQL Server',
    'Desarrollo de aplicaciones',
    'Análisis y reportes',
    'Soporte técnico'
  ];
  const typed = $('#typed');
  let r = 0;
  let c = 0;
  let del = false;
  if (typed) {
    (function type() {
      const word = roles[r];
      typed.textContent = word.slice(0, c);
      if (!del && c === word.length) {
        del = true;
        return setTimeout(type, 1400);
      }
      if (del && c === 0) {
        del = false;
        r = (r + 1) % roles.length;
      }
      c += del ? -1 : 1;
      setTimeout(type, del ? 35 : 80);
    })();
  }

  /* ---------- Fondo animado de partículas (hero) ---------- */
  const cv = $('#net');
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    let W = 0;
    let H = 0;
    let pts = [];
    const mouse = { x: -999, y: -999 };

    function size() {
      W = cv.width = cv.offsetWidth || window.innerWidth;
      H = cv.height = cv.offsetHeight || window.innerHeight;
      pts = Array.from({ length: Math.min(70, Math.floor(W / 18)) }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6
      }));
    }

    size();
    window.addEventListener('resize', size);
    if (cv.parentElement) {
      cv.parentElement.addEventListener('mousemove', e => {
        const b = cv.getBoundingClientRect();
        mouse.x = e.clientX - b.left;
        mouse.y = e.clientY - b.top;
      });
    }

    (function draw() {
      ctx.clearRect(0, 0, W, H);
      pts.forEach((p, i) => {
        if (!reduce) {
          p.x += p.vx;
          p.y += p.vy;
        }
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            ctx.strokeStyle = `rgba(255,255,255,${0.35 - d / 400})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 150) {
          ctx.strokeStyle = 'rgba(230,201,122,.6)';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      });
      requestAnimationFrame(draw);
    })();
  }

  /* ---------- Brillo del cursor, barra de progreso e inclinación 3D ---------- */
  const glow = $('#glow');
  const prog = $('#progress');
  if (glow) {
    document.addEventListener('mousemove', e => {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    });
  }
  if (prog) {
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      const maxScroll = h.scrollHeight - h.clientHeight;
      prog.style.width = maxScroll > 0 ? (h.scrollTop / maxScroll) * 100 + '%' : '0%';
    }, { passive: true });
  }
  $$('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const b = card.getBoundingClientRect();
      card.style.setProperty('--ry', ((e.clientX - b.left) / b.width - 0.5) * 12 + 'deg');
      card.style.setProperty('--rx', (0.5 - (e.clientY - b.top) / b.height) * 12 + 'deg');
    });
    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });

  /* ---------- Aparición, barras, contadores y menú activo ---------- */
  function revealElement(el) {
    el.classList.add('in');
    $$('.bar i', el).forEach(b => {
      b.style.width = b.dataset.level + '%';
    });
    $$('[data-count]', el).forEach(n => {
      const to = Number(n.dataset.count) || 0;
      let v = 0;
      if (to <= 0) {
        n.textContent = '0';
        return;
      }
      const t = setInterval(() => {
        v += 1;
        n.textContent = String(v);
        if (v >= to) clearInterval(t);
      }, 250);
    });
  }

  if (typeof window.IntersectionObserver === 'function') {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        revealElement(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.2 });
    $$('.reveal').forEach(el => io.observe(el));

    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          $$('.nav-link').forEach(l => {
            l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id);
          });
        }
      });
    }, { threshold: 0.5 });
    $$('main section[id]').forEach(s => spy.observe(s));
  } else {
    $$('.reveal').forEach(revealElement);
  }

  /* ---------- Buscador funcional ---------- */
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const input = $('#search');
  const items = $$('.searchable');
  function search(scroll) {
    if (!input) return;
    const q = norm(input.value.trim());
    items.forEach(i => i.classList.remove('match', 'dim'));
    if (!q) return;
    const hits = items.filter(i => norm(i.textContent).includes(q));
    const sec = $$('main section[data-keys]').find(s =>
      norm(s.dataset.keys).split(' ').some(k => k && (k.startsWith(q) || q.startsWith(k)))
    );
    if (hits.length) {
      items.forEach(i => i.classList.add(hits.includes(i) ? 'match' : 'dim'));
      hits.forEach(h => h.classList.remove('dim'));
      if (scroll) {
        hits[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        toast(`${hits.length} resultado(s) para "${input.value.trim()}"`);
      }
    } else if (sec) {
      if (scroll) {
        sec.scrollIntoView({ behavior: 'smooth' });
        toast('Te llevé a la sección que buscabas');
      }
    } else if (scroll) {
      toast(`Sin resultados para "${input.value.trim()}". Prueba con: proyectos, SQL, experiencia…`);
    }
  }
  let timer;
  if (input) {
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => search(false), 250);
    });
  }
  const searchForm = $('#search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', e => {
      e.preventDefault();
      search(true);
    });
  }

  /* ---------- Formulario con confirmación ---------- */
  const form = $('#contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        toast('Completa todos los campos con un correo válido.');
        return;
      }
      alert('El formulario no está conectado a un servicio de envío.');
      toast('No se pudo enviar el mensaje. Configura un servicio de contacto para habilitar el envío.', 5000);
    });
  }

  /* ---------- Plug-in GLightbox (imágenes) ---------- */
  if (typeof window.GLightbox === 'function') {
    window.GLightbox({ selector: '.glightbox', touchNavigation: true, loop: true });
  }

  /* ---------- Reproductor de música con pistas reales ---------- */
  const audioExperiences = [
    {
      name: '1. Piano instrumental',
      desc: 'Piano suave y sencillo para acompañar la lectura o el estudio.',
      src: '../audio/piano-relajado.wav',
      credit: '<a href="https://commons.wikimedia.org/wiki/File:Relaxing-piano-music-351844.wav" target="_blank" rel="noopener">Clavier Music · CC0</a>'
    },
    {
      name: '2. Jazz en vivo',
      desc: 'Improvisación natural de flauta y saxofón tenor en un parque.',
      src: '../audio/jazz-en-vivo.ogg',
      credit: '<a href="https://commons.wikimedia.org/wiki/File:Jazz_at_the_park.ogg" target="_blank" rel="noopener">Manwithmetalpig · CC0</a>'
    },
    {
      name: '3. Clásica instrumental',
      desc: 'Una composición instrumental de estilo clásico.',
      src: '../audio/clasica-instrumental.mp3',
      credit: '<a href="https://commons.wikimedia.org/wiki/File:Classical_music_Instrumental_(Antti_Luode).mp3" target="_blank" rel="noopener">“Classical music Instrumental” de Antti Luode</a> · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>'
    },
    {
      name: '4. Rock instrumental',
      desc: 'Guitarras y ritmo de rock ligero, sin voces.',
      src: '../audio/rock-instrumental.mp3',
      credit: '<a href="https://commons.wikimedia.org/wiki/File:John_Bartmann_-_17_-_Secret_Agent_Rock.ogg" target="_blank" rel="noopener">Secret Agent Rock · John Bartmann · CC0</a>'
    },
    {
      name: '5. Electrónica experimental',
      desc: 'Una pieza instrumental electrónica con un sonido más alternativo.',
      src: '../audio/electronica-experimental.mp3',
      credit: '<a href="https://commons.wikimedia.org/wiki/File:Monplaisir_-_03_-_Dance_of_the_electronic_fairies.ogg" target="_blank" rel="noopener">Dance of the electronic fairies · Monplaisir · CC0</a>'
    },
    {
      name: '6. Folk acústico',
      desc: 'Melodía acústica instrumental con un aire folk.',
      src: '../audio/folk-acustico.mp3',
      credit: '<a href="https://commons.wikimedia.org/wiki/File:Axletree_-_02_-_Song_for_a_Sunlit_Moth_Instrumental_Version.ogg" target="_blank" rel="noopener">Song for a Sunlit Moth · Axletree</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'
    }
  ];

  const audioBtn = $('#audio-toggle');
  const audioIcon = $('#audio-icon');
  const audioPlayer = $('#audio-player');
  const expSelect = $('#music-experience');
  const trackDesc = $('#track-desc');
  const eqBars = $('#eq-bars');
  const cardPlayBtn = $('#play-pause-card');
  const cardPlayIcon = $('#card-play-icon');
  const cardPlayText = $('#card-play-text');
  let currentExp = 0;
  let isAudioPlaying = false;

  function syncAudioUI() {
    if (audioBtn) audioBtn.setAttribute('aria-pressed', String(isAudioPlaying));
    if (audioIcon) audioIcon.className = isAudioPlaying ? 'fas fa-volume-up' : 'fas fa-volume-mute';
    if (eqBars) eqBars.classList.toggle('playing', isAudioPlaying);
    if (cardPlayIcon) cardPlayIcon.className = isAudioPlaying ? 'fas fa-pause me-1' : 'fas fa-play me-1';
    if (cardPlayText) cardPlayText.textContent = isAudioPlaying ? 'Pausar' : 'Reproducir';
  }

  function updateExperienceText() {
    const exp = audioExperiences[currentExp];
    if (expSelect) expSelect.value = String(currentExp);
    if (trackDesc) {
      const estado = isAudioPlaying ? 'Reproduciendo' : 'Pausado';
      trackDesc.innerHTML = `<i class="fas fa-music text-primary me-1"></i> <strong>${estado} — ${exp.name}:</strong> ${exp.desc}<br><small>Créditos/licencia: ${exp.credit}</small>`;
    }
  }

  async function playCurrentExperience() {
    if (!audioPlayer) return false;
    const exp = audioExperiences[currentExp];
    if (audioPlayer.dataset.experience !== String(currentExp)) {
      audioPlayer.src = exp.src;
      audioPlayer.dataset.experience = String(currentExp);
      audioPlayer.load();
    }
    try {
      await audioPlayer.play();
      return true;
    } catch (error) {
      if (error.name === 'AbortError') {
        if (audioPlayer.paused) {
          isAudioPlaying = false;
          syncAudioUI();
          updateExperienceText();
        }
        return false;
      }
      console.error('No se pudo reproducir la pista seleccionada.', error);
      if (!audioPlayer.error) {
        toast('No se pudo iniciar el audio. Inténtalo de nuevo.');
      }
      return false;
    }
  }

  function selectExperience(index, shouldPlay = true) {
    currentExp = (index + audioExperiences.length) % audioExperiences.length;
    if (audioPlayer) {
      audioPlayer.pause();
      audioPlayer.src = audioExperiences[currentExp].src;
      audioPlayer.dataset.experience = String(currentExp);
      audioPlayer.load();
    }
    updateExperienceText();
    if (shouldPlay) {
      playCurrentExperience().then(started => {
        if (started) toast(`Reproduciendo: ${audioExperiences[currentExp].name}`);
      });
    }
  }

  function toggleAudioExperience() {
    if (isAudioPlaying) {
      if (audioPlayer) audioPlayer.pause();
    } else {
      playCurrentExperience().then(started => {
        if (started) toast(`Reproduciendo: ${audioExperiences[currentExp].name}`);
      });
    }
  }

  if (audioPlayer) {
    audioPlayer.addEventListener('playing', () => {
      isAudioPlaying = true;
      syncAudioUI();
      updateExperienceText();
    });
    audioPlayer.addEventListener('pause', () => {
      isAudioPlaying = false;
      syncAudioUI();
      updateExperienceText();
    });
    audioPlayer.addEventListener('abort', () => {
      if (audioPlayer.paused) {
        isAudioPlaying = false;
        syncAudioUI();
        updateExperienceText();
      }
    });
    audioPlayer.addEventListener('ended', () => {
      isAudioPlaying = false;
      syncAudioUI();
      updateExperienceText();
    });
    audioPlayer.addEventListener('error', () => {
      isAudioPlaying = false;
      syncAudioUI();
      updateExperienceText();
      console.error('No se pudo cargar la pista seleccionada.', audioPlayer.error);
      toast('No se pudo cargar la pista. Comprueba tu conexión e inténtalo de nuevo.');
    });
  }

  if (audioPlayer) {
    audioPlayer.src = audioExperiences[currentExp].src;
    audioPlayer.dataset.experience = String(currentExp);
  }
  updateExperienceText();
  if (audioBtn) audioBtn.addEventListener('click', toggleAudioExperience);
  if (cardPlayBtn) cardPlayBtn.addEventListener('click', toggleAudioExperience);
  if (expSelect) {
    expSelect.addEventListener('change', () => selectExperience(Number(expSelect.value), true));
  }
  $('#prev-track')?.addEventListener('click', () => selectExperience(currentExp - 1, true));
  $('#next-track')?.addEventListener('click', () => selectExperience(currentExp + 1, true));

  /* ---------- Filtro de contenido complementario ---------- */
  const filterBtns = $$('.filter-btn');
  const projectCols = $$('#proyectos [data-category]');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.filter;
      filterBtns.forEach(b => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.classList.toggle('btn-primary', active);
        b.classList.toggle('btn-outline-primary', !active);
      });
      projectCols.forEach(col => {
        col.classList.toggle('d-none', target !== 'all' && col.dataset.category !== target);
      });
    });
  });

  /* ---------- Modal de información complementaria ---------- */
  const infoModal = $('#infoModal');
  if (infoModal) {
    infoModal.addEventListener('show.bs.modal', e => {
      const trigger = e.relatedTarget;
      if (!trigger) return;
      const modalTitle = $('#infoModalLabel');
      const modalBody = $('#infoModalBody');
      if (modalTitle) modalTitle.textContent = trigger.dataset.infoTitle || 'Detalle';
      if (modalBody) modalBody.textContent = trigger.dataset.infoBody || '';
    });
  }

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});

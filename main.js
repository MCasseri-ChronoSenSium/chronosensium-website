/* ══════════════════════════════════════════════════════════════════════════════
   ChronoSenSium Technologies — main.js
   Loader · Cursor · Canvas particles · Navbar · Reveal · Mobile menu · FAQ · Form
   ══════════════════════════════════════════════════════════════════════════════ */

/* ── LOADER ─────────────────────────────────────────────────────────────────
   Progression simulée jusqu'à 90%, puis passage à 100% au window.load.
   Délai max 3.8s pour éviter le blocage sur connexions lentes.
   ─────────────────────────────────────────────────────────────────────────── */
(function () {
  var lbar   = document.getElementById('lbar');
  var lpct   = document.getElementById('lpct');
  var loader = document.getElementById('loader');

  function hideLoader() {
    if (lbar) lbar.style.width = '100%';
    if (lpct) lpct.textContent = '100%';
    setTimeout(function () {
      if (loader) {
        loader.classList.add('out');
        // Libère l'espace mémoire après l'animation de sortie
        setTimeout(function () { if (loader) loader.remove(); }, 1000);
      }
    }, 420);
  }

  var prog = 0;
  var iv = setInterval(function () {
    prog = Math.min(prog + Math.random() * 11 + 3, 90);
    if (lbar) lbar.style.width = prog + '%';
    if (lpct) lpct.textContent = Math.round(prog) + '%';
  }, 110);

  window.addEventListener('load', function () {
    clearInterval(iv);
    hideLoader();
  });

  // Failsafe — ne jamais bloquer le site
  setTimeout(function () {
    clearInterval(iv);
    hideLoader();
  }, 3800);
})();

/* ── CURSOR CUSTOM ──────────────────────────────────────────────────────────
   Deux éléments superposés : point précis + anneau à inertie.
   Désactivé automatiquement sur tactile (hover:none).
   ─────────────────────────────────────────────────────────────────────────── */
(function () {
  var cur  = document.getElementById('cur');
  var curR = document.getElementById('cur-ring');
  if (!cur || !curR) return;
  if (window.matchMedia('(hover: none)').matches) return;

  var mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX;
    my = e.clientY;
    cur.style.left = mx + 'px';
    cur.style.top  = my + 'px';
  });

  (function animCursor() {
    rx += (mx - rx) * 0.1;
    ry += (my - ry) * 0.1;
    curR.style.left = rx + 'px';
    curR.style.top  = ry + 'px';
    requestAnimationFrame(animCursor);
  })();

  var hoverEls = document.querySelectorAll(
    'a, button, .card, .bt, .faq-q, .pill, .founder, .tl-item, .part-tier, .gov-p, .nav-cta'
  );
  hoverEls.forEach(function (el) {
    el.addEventListener('mouseenter', function () {
      cur.classList.add('hov');
      curR.classList.add('hov');
    });
    el.addEventListener('mouseleave', function () {
      cur.classList.remove('hov');
      curR.classList.remove('hov');
    });
  });
})();

/* ── CANVAS PARTICLES ───────────────────────────────────────────────────────
   80 particules dorées interconnectées (distance < 100px).
   Vitesses très faibles pour un effet ambient discret.
   ─────────────────────────────────────────────────────────────────────────── */
(function () {
  var cvs = document.getElementById('cvs');
  if (!cvs) return;
  // Désactive sur mobile pour économiser la batterie
  if (window.innerWidth < 768) { cvs.style.display = 'none'; return; }

  var ctx = cvs.getContext('2d');
  var W, H, pts = [];

  function resize() {
    W = cvs.width  = window.innerWidth;
    H = cvs.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function Particle() { this.reset(); }
  Particle.prototype.reset = function () {
    this.x  = Math.random() * W;
    this.y  = Math.random() * H;
    this.vx = (Math.random() - 0.5) * 0.17;
    this.vy = (Math.random() - 0.5) * 0.17;
    this.s  = Math.random() * 0.9 + 0.2;
    this.a  = Math.random() * 0.18 + 0.04;
  };
  Particle.prototype.update = function () {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
  };
  Particle.prototype.draw = function () {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.s, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(184,150,46,' + this.a + ')';
    ctx.fill();
  };

  for (var i = 0; i < 80; i++) pts.push(new Particle());

  function drawConnections() {
    for (var i = 0; i < pts.length; i++) {
      for (var j = i + 1; j < pts.length; j++) {
        var d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 100) {
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = 'rgba(184,150,46,' + (0.055 * (1 - d / 100)) + ')';
          ctx.lineWidth = 0.3;
          ctx.stroke();
        }
      }
    }
  }

  (function animate() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach(function (p) { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(animate);
  })();
})();

/* ── NAVBAR SCROLL ──────────────────────────────────────────────────────────
   Ajoute la classe .scrolled dès 60px de scroll (fond + blur).
   ─────────────────────────────────────────────────────────────────────────── */
(function () {
  var navbar = document.getElementById('navbar');
  if (!navbar) return;

  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ── ACTIVE NAV LINKS ───────────────────────────────────────────────────────
   Souligne le lien correspondant à la section visible la plus haute.
   ─────────────────────────────────────────────────────────────────────────── */
(function () {
  var navLinks = document.querySelectorAll('.nav-links a');
  if (!navLinks.length) return;

  function onScroll() {
    var current = '';
    document.querySelectorAll('section[id]').forEach(function (s) {
      if (window.scrollY >= s.offsetTop - 200) current = s.id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ── REVEAL ON SCROLL ───────────────────────────────────────────────────────
   IntersectionObserver — ajoute .on à chaque élément .rv qui entre dans le viewport.
   ─────────────────────────────────────────────────────────────────────────── */
(function () {
  var rvEls = document.querySelectorAll('.rv');
  if (!rvEls.length) return;

  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('on');
        obs.unobserve(e.target); // Ne re-observe pas une fois visible
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  rvEls.forEach(function (el) { obs.observe(el); });
})();

/* ── MOBILE MENU ────────────────────────────────────────────────────────────
   Ouverture/fermeture menu mobile avec gestion du scroll body et aria.
   ─────────────────────────────────────────────────────────────────────────── */
function toggleMob() {
  var mob = document.getElementById('mob');
  var ham = document.getElementById('ham');
  if (!mob) return;
  var open = mob.classList.toggle('open');
  if (ham) ham.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
}

function closeMob() {
  var mob = document.getElementById('mob');
  var ham = document.getElementById('ham');
  if (!mob) return;
  mob.classList.remove('open');
  if (ham) ham.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

window.toggleMob = toggleMob;
window.closeMob  = closeMob;

// Fermeture par clic en dehors
document.addEventListener('click', function (e) {
  var mob = document.getElementById('mob');
  var ham = document.getElementById('ham');
  if (!mob || !mob.classList.contains('open')) return;
  if (!mob.contains(e.target) && e.target !== ham && !ham.contains(e.target)) {
    closeMob();
  }
});

// Fermeture par Escape
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeMob();
});

/* ── FAQ ACCORDÉON ──────────────────────────────────────────────────────────
   Ouvre un seul item à la fois. Ferme l'item déjà ouvert au second clic.
   Pas de popup, pas de fenêtre contextuelle — accordéon inline simple.
   ─────────────────────────────────────────────────────────────────────────── */
function faqToggle(btn) {
  var item    = btn.parentElement;
  var wasOpen = item.classList.contains('open');

  // Ferme tout
  document.querySelectorAll('.faq-item').forEach(function (i) {
    i.classList.remove('open');
    var b = i.querySelector('.faq-q');
    if (b) b.setAttribute('aria-expanded', 'false');
  });

  // Ouvre si n'était pas ouvert
  if (!wasOpen) {
    item.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }
}
window.faqToggle = faqToggle;

/* ── CONTACT FORM (Formspree) ───────────────────────────────────────────────
   Soumission AJAX — retour inline dans #form-msg (pas de popup).
   Messages d'erreur avec fallback email direct.
   ─────────────────────────────────────────────────────────────────────────── */
(function () {
  var form = document.getElementById('contact-form');
  var fmsg = document.getElementById('form-msg');
  if (!form || !fmsg) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var submitBtn = form.querySelector('[type=submit]');
    var origLabel = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled    = true;
      submitBtn.textContent = 'Envoi en cours…';
    }

    fetch(form.action, {
      method:  'POST',
      body:    new FormData(form),
      headers: { 'Accept': 'application/json' }
    })
    .then(function (r) {
      if (r.ok) {
        fmsg.textContent = '✓ Message envoyé — réponse garantie sous 48h.';
        fmsg.className   = 'ok';
        fmsg.style.display = 'block';
        form.reset();
      } else {
        fmsg.textContent = '✗ Erreur. Écrivez directement à contact@chronosensiumtechnologies.com';
        fmsg.className   = 'err';
        fmsg.style.display = 'block';
      }
    })
    .catch(function () {
      fmsg.textContent = '✗ Erreur réseau. Écrivez à mcsri@pm.me';
      fmsg.className   = 'err';
      fmsg.style.display = 'block';
    })
    .finally(function () {
      if (submitBtn) {
        submitBtn.disabled    = false;
        submitBtn.textContent = origLabel;
      }
    });
  });
})();

/* ── TICKER PERF ────────────────────────────────────────────────────────────
   will-change: transform pour optimiser l'animation CSS du ticker.
   ─────────────────────────────────────────────────────────────────────────── */
(function () {
  var ticker = document.getElementById('ticker');
  if (ticker) ticker.style.willChange = 'transform';
})();

/* ── SMOOTH ANCHOR ──────────────────────────────────────────────────────────
   Scroll smooth + offset navbar pour les ancres internes.
   ─────────────────────────────────────────────────────────────────────────── */
(function () {
  var navH = 80; // hauteur approximative navbar

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });
})();

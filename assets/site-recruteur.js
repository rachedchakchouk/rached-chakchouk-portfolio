(function () {
  var root = document.documentElement;
  // ---- content rendering (data in #defaultContent, overridable from the dashboard via /api/content) ----
  var CONTENT = JSON.parse(document.getElementById('defaultContent').textContent);
  // main address on Vercel; Netlify is the backup address and hosts the dashboard, analytics and form back-end
  var MAIN_HOST = 'rached-chakchouk.vercel.app';
  var BACKUP_HOST = 'rached-chakchouk.netlify.app';
  // Vercel deployment (main address or a preview): content, CV and photo are proxied from the Netlify back-end
  var MIRROR = /\.vercel\.app$/.test(location.hostname);
  var PROD = location.hostname === BACKUP_HOST || MIRROR;
  function e_(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // page servie dans /recruteur/ : les chemins relatifs du contenu partent de la racine du site
  function abs(u) { u = String(u || ''); return /^(https?:|\/|data:|blob:)/.test(u) ? u : '/' + u; }
  function md(t) { return e_(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  function B(o, f) { o = o || {}; f = f || e_; return '<span data-l="fr">' + f(o.fr) + '</span><span data-l="en">' + f(o.en != null && o.en !== '' ? o.en : o.fr) + '</span>'; }
  var ICONS = [['Java', 'java'], ['Spring', 'spring'], ['Hibernate', 'hibernate'], ['Swagger', 'swagger'], ['Maven', 'maven'], ['Angular', 'angular'], ['TypeScript', 'ts'], ['HTML', 'html'], ['Bootstrap', 'bootstrap'], ['React', 'react'], ['Capacitor', 'capacitor'], ['PostgreSQL', 'pg'], ['MySQL', 'mysql'], ['SQL Server', 'mssql'], ['MongoDB', 'mongo'], ['Liquibase', 'liquibase'], ['GitLab', 'gitlab'], ['GitHub Copilot', 'copilot'], ['GitHub', 'github'], ['Git', 'git'], ['Jenkins', 'jenkins'], ['Docker', 'docker'], ['SonarQube', 'sonar'], ['IntelliJ', 'intellij'], ['Eclipse', 'eclipse'], ['Visual Studio', 'vs'], ['Claude', 'claude']];
  function ico(name) { for (var i = 0; i < ICONS.length; i++) if (String(name).indexOf(ICONS[i][0]) === 0 && String(name).indexOf('JavaScript') !== 0) return '<i class="ti i-' + ICONS[i][1] + '" aria-hidden="true"></i>'; return ''; }
  function chip(n, key) { return '<li' + (key ? ' class="key"' : '') + '>' + ico(n) + e_(n) + '</li>'; }
  /* Logos officiels (LinkedIn / sites des organisations), trouvés par domaine ou par nom */
  var LOGOS = [[/novia/i, 'logos/novia.png', 1], [/axeane/i, 'logos/axeane.png', 0], [/tradigi|trade digital/i, 'logos/tradigi.png', 1], [/ditriot/i, 'logos/ditriot.png', 1],
    [/esprit/i, 'logos/esprit.png', 0], [/fss\.rnu|sciences de sfax|sciences of sfax/i, 'logos/fss.png', 0], [/udemy|ude\.my/i, 'logos/udemy.png', 0]];
  function logoOf() {
    var k = [].slice.call(arguments).map(function (v) { return typeof v === 'object' && v ? (v.fr || '') + ' ' + (v.en || '') : String(v || ''); }).join(' ');
    for (var i = 0; i < LOGOS.length; i++) if (LOGOS[i][0].test(k)) return { src: LOGOS[i][1], wide: !!LOGOS[i][2] };
    return null;
  }
  window.__logoOf = logoOf;
  function logo(x) {
    var L = x.logoImg ? { src: x.logoImg, wide: true } : logoOf(x.url, x.company);
    if (L) return '<span class="co-logo' + (L.wide ? ' wide' : '') + '"><img src="' + e_(abs(L.src)) + '" alt="' + e_(x.company) + '"></span>';
    return '<span class="co-logo" aria-hidden="true">' + e_(x.logoText || String(x.company || '?').slice(0, 2).toUpperCase()) + '</span>';
  }
  /* Lecture rapide : 3 points visibles, le reste se déplie (à partir de 5 points) */
  function bullets(list, l) {
    var ul = function (a) { return '<ul>' + a.map(function (t) { return '<li>' + md(t) + '</li>'; }).join('') + '</ul>'; };
    if (list.length < 5) return '<div data-l="' + l + '">' + ul(list) + '</div>';
    var n = list.length - 3;
    return '<div data-l="' + l + '">' + ul(list.slice(0, 3)) + '<details><summary>' + (l === 'en' ? 'Show ' + n + ' more points' : 'Voir ' + n + ' autres points') + '</summary>' + ul(list.slice(3)) + '</details></div>';
  }
  function job(x) {
    var org = x.url ? '<a class="co-link" href="' + e_(x.url) + '" target="_blank" rel="noopener noreferrer">' + e_(x.company) + ' <span aria-hidden="true">↗</span></a>' : e_(x.company);
    var it = x.items || {};
    return '<article class="job' + (x.current ? ' current' : '') + '"><div class="when">' + B(x.when) + (x.current ? '<br><span class="now">' + B({ fr: 'En poste', en: 'Current' }) + '</span>' : '') + '</div>' +
      '<div class="card"><h3>' + B(x.role) + '</h3><div class="org">' + logo(x) + org + '</div>' +
      (x.context && (x.context.fr || x.context.en) ? '<p class="ctx" data-l="fr">' + e_(x.context.fr) + '</p><p class="ctx" data-l="en">' + e_(x.context.en || x.context.fr) + '</p>' : '') +
      bullets(it.fr || [], 'fr') + bullets((it.en && it.en.length ? it.en : it.fr) || [], 'en') +
      ((x.stack || []).length ? '<ul class="stack">' + x.stack.map(function (n) { return chip(n); }).join('') + '</ul>' : '') + '</div></article>';
  }
  function renderContent() {
    var c = CONTENT, pr = c.profile || {};
    var el = document.getElementById('heroLead');
    if (el && pr.lead) el.innerHTML = '<p class="lead" data-l="fr">' + md(pr.lead.fr) + '</p><p class="lead" data-l="en">' + md(pr.lead.en || pr.lead.fr) + '</p>';
    el = document.getElementById('heroNow');
    if (el && pr.now) el.innerHTML = '<div class="now-v">' + B(pr.now.role) + ' <b>' + e_(pr.now.company) + '</b></div><div class="now-s" data-l="fr">' + e_(pr.now.desc && pr.now.desc.fr) + '</div><div class="now-s" data-l="en">' + e_(pr.now.desc && (pr.now.desc.en || pr.now.desc.fr)) + '</div>';
    // disponibilité affichée dans l'accueil : même texte que dans le tableau de bord, sans les deux-points
    if (pr.now && pr.now.role && pr.now.role.fr) document.querySelectorAll('[data-avail]').forEach(function (a) {
      var t = function (v) { return String(v || '').replace(/\s*:\s*$/, ''); };
      a.innerHTML = B({ fr: t(pr.now.role.fr), en: t(pr.now.role.en) });
    });
    (pr.stats || []).slice(0, 3).forEach(function (st, i) {
      var t = document.getElementById('stat' + i); if (!t) return;
      var u = st.unit && (st.unit.fr || st.unit.en) ? '<sup>' + B(st.unit) + '</sup>' : '';
      t.innerHTML = '<b><span class="count" data-to="' + (+st.value || 0) + '">' + (+st.value || 0) + '</span>' + u + '</b>' + B(st.label);
    });
    document.getElementById('skillsGrid').innerHTML = (c.skills || []).map(function (g) {
      return '<div class="skill-group"><h4>' + B(g.title) + '</h4><ul class="chips">' + (g.items || []).map(function (it) {
        return it.lang ? '<li data-l="' + e_(it.lang) + '"' + (it.key ? ' class="key"' : '') + '>' + ico(it.name) + e_(it.name) + '</li>' : chip(it.name, it.key);
      }).join('') + '</ul></div>';
    }).join('');
    document.getElementById('expList').innerHTML = (c.experiences || []).map(job).join('');
    document.getElementById('internList').innerHTML = (c.internships || []).map(job).join('');
    document.getElementById('eduList').innerHTML = (c.education || []).map(function (d) {
      var sc = d.url ? '<a class="co-link sm" href="' + e_(d.url) + '" target="_blank" rel="noopener noreferrer">' + B(d.school) + ' <span aria-hidden="true">↗</span></a>' : B(d.school);
      var L = logoOf(d.url, d.school);
      return '<div>' + (L ? '<span class="edu-logo img"><img src="' + e_(abs(L.src)) + '" alt=""></span>' : '<span class="edu-logo" aria-hidden="true">' + e_(d.logoText || '') + '</span>') + '<div class="edu-txt"><h3>' + B(d.title) + '</h3><p>' + sc + '</p></div><span class="yr">' + e_(d.years) + '</span></div>';
    }).join('');
    var certs = c.certifications || [], cp = document.getElementById('certsPanel');
    if (cp) {
      cp.hidden = !certs.length;
      document.getElementById('certList').innerHTML = certs.map(function (d) {
        var iss = e_(d.issuer) + (d.note && (d.note.fr || d.note.en) ? ' · ' + B(d.note) : '');
        var link = d.url ? '<br><a class="co-link sm" href="' + e_(d.url) + '" target="_blank" rel="noopener noreferrer">' + B({ fr: 'Voir le certificat', en: 'View certificate' }) + ' <span aria-hidden="true">↗</span></a>' : '';
        var L = logoOf(d.url, d.issuer);
        return '<div>' + (L ? '<span class="edu-logo img"><img src="' + e_(abs(L.src)) + '" alt=""></span>' : '<span class="edu-logo" aria-hidden="true">' + e_(d.logoText || '') + '</span>') + '<div class="edu-txt"><h3>' + B(d.title) + '</h3><p>' + iss + link + '</p></div><span class="yr">' + B(d.date) + '</span></div>';
      }).join('');
    }
    document.getElementById('langList').innerHTML = (c.languages || []).map(function (l) {
      return '<li>' + B(l.name) + '<span>' + B(l.level) + '</span></li>';
    }).join('');
    if (window.__renderProjects) window.__renderProjects();
    if (window.__heroProjects) window.__heroProjects();
  }
  renderContent();
  if (PROD) {
    document.querySelectorAll('a.btn-pdf').forEach(function (a) { a.href = a.getAttribute('data-l') === 'en' ? '/media/cv-en.pdf' : '/media/cv-fr.pdf'; });
    fetch('/api/content', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      // content published before the certifications section existed keeps the built-in certifications
      if (d && d.version) { if (!Array.isArray(d.certifications)) d.certifications = CONTENT.certifications || []; CONTENT = d; renderContent(); }
    }).catch(function () {});
  }

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var langBtn = document.getElementById('langBtn');
  function applyLang(l) {
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    langBtn.textContent = l === 'en' ? 'FR' : 'EN';
    langBtn.setAttribute('aria-label', l === 'en' ? 'Passer en français' : 'Switch to English');
    // Titre et description de la page dans la langue affichée (onglet, favoris, partage)
    document.title = l === 'en' ? 'Rached Chakchouk – Full Stack Engineer Java / Spring Boot / Angular · Tunis'
      : 'Rached Chakchouk – Ingénieur Full Stack Java / Spring Boot / Angular · Tunis';
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', l === 'en'
      ? 'Rached Chakchouk, Full Stack Java / Spring Boot / Angular engineer in Tunis: 4 years building business applications (invoicing and stock management, HR and payroll), PostgreSQL, Docker, AI. Resume, projects and contact.'
      : "Rached Chakchouk, ingénieur Full Stack Java / Spring Boot / Angular à Tunis : 4 ans d'expérience en applications métier (facturation et gestion de stock, GRH et paie), PostgreSQL, Docker, IA. CV, projets et contact.");
  }
  var hash = (location.hash || '').replace('#', '');
  var qlang = (location.search.match(/[?&]lang=(en|fr)\b/) || [])[1];
  applyLang(hash === 'en' ? 'en' : hash === 'fr' ? 'fr' : qlang || get('lang') || 'fr');
  langBtn.addEventListener('click', function () {
    var l = root.getAttribute('data-lang') === 'en' ? 'fr' : 'en';
    applyLang(l); set('lang', l);
  });

  var themeBtn = document.getElementById('themeBtn');
  var saved = get('theme');
  if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);
  themeBtn.addEventListener('click', function () {
    var cur = root.getAttribute('data-theme') ||
      (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next); set('theme', next);
  });

  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      var label = b.innerHTML;
      function done(ok) {
        var en = root.getAttribute('data-lang') === 'en';
        b.textContent = ok ? (en ? 'Copied' : 'Copié') : (en ? 'Select the text' : 'Sélectionnez le texte');
        setTimeout(function () { b.innerHTML = label; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { selectVal(b); done(false); });
      } else { selectVal(b); done(false); }
    });
  });
  function selectVal(b) {
    var v = b.closest('.ccard').querySelector('.val');
    var r = document.createRange(); r.selectNodeContents(v);
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  }

  var links = Array.prototype.slice.call(document.querySelectorAll('nav.links a'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top', 'experience', 'projects', 'skills', 'education', 'contact'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* Projets de l'accueil : tous les projets du contenu (tableau de bord) qui ont une capture, dans leur ordre.
     La fenêtre de derrière annonce le projet suivant. Pause au survol, au clavier, onglet masqué ou fenêtre ouverte. */
  (function () {
    var show = document.getElementById('heroShow'), ctl = document.getElementById('heroCtl');
    if (!show || !ctl) return;
    var front = show.querySelector('.win-b'), back = show.querySelector('.win-a'), pause = document.getElementById('heroPause'), pos = document.getElementById('heroPos');
    var START = [front.getAttribute('data-proj'), back.getAttribute('data-proj')];
    var list = [], k = 0, hold = false, ticket = 0, last = Date.now();
    var stopped = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function fill(w, p, anim) {
      w.setAttribute('data-proj', p.id);
      w.querySelector('b').innerHTML = B(p.title);
      var im = w.querySelector('img'), src = abs(p.shots[0]);
      if (im.getAttribute('src') !== src) im.src = src;
      if (anim) { w.classList.remove('swap'); void w.offsetWidth; w.classList.add('swap'); }
    }
    function go(n, anim) {
      if (!list.length) return;
      k = (n + list.length) % list.length; last = Date.now();
      var a = list[k], b = list[(k + 1) % list.length], t = ++ticket, left = 2;
      // on attend les deux images avant de changer : jamais de fenêtre vide
      function ready() { if (--left || t !== ticket) return; fill(front, a, anim); fill(back, b, anim); pos.textContent = (k + 1) + ' / ' + list.length; }
      [a, b].forEach(function (p) { var i = new Image(); i.onload = i.onerror = ready; i.src = abs(p.shots[0]); });
    }
    window.__heroProjects = function () {
      var all = (CONTENT.projects || []).filter(function (p) { return p && p.title && p.shots && p.shots.length; });
      var cur = list.length ? list[k].id : START[0];
      var first = START.map(function (id) { return all.filter(function (p) { return p.id === id; })[0]; }).filter(Boolean);
      list = first.concat(all.filter(function (p) { return first.indexOf(p) < 0; }));
      show.querySelectorAll('.win').forEach(function (w) { w.hidden = !list.length; });
      ctl.hidden = list.length < 2;
      var i = 0; list.forEach(function (p, j) { if (p.id === cur) i = j; });
      go(i, false);
    };
    function state() {
      var en = root.getAttribute('data-lang') === 'en';
      pause.classList.toggle('paused', stopped);
      pause.setAttribute('aria-label', stopped ? (en ? 'Play' : 'Lancer le défilement') : (en ? 'Pause' : 'Mettre en pause'));
    }
    pause.addEventListener('click', function () { stopped = !stopped; last = Date.now(); state(); });
    ctl.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { go(k + +b.getAttribute('data-step'), true); }); });
    show.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold = true; });
    show.addEventListener('pointerleave', function () { hold = false; last = Date.now(); });
    setInterval(function () {
      if (stopped || hold || document.hidden || document.body.classList.contains('noscroll') || document.body.classList.contains('past-hero') || show.querySelector('.win:focus-visible')) { last = Date.now(); return; }
      if (Date.now() - last >= 4000) go(k + 1, true);
    }, 250);
    state(); window.__heroProjects();
  })();

  // le bouton CV rejoint la barre dès que l'accueil n'est plus visible
  var hero = document.querySelector('.hero');
  if (hero && 'IntersectionObserver' in window) new IntersectionObserver(function (es) {
    document.body.classList.toggle('past-hero', !es[es.length - 1].isIntersecting);
  }, { rootMargin: '-80px 0px 0px 0px' }).observe(hero);

  // contact form: sends automatically to the configured endpoint (Formspree-compatible JSON POST)
  // Netlify Forms: the form is detected at deploy time (data-netlify) and submissions arrive in Netlify → Forms + e-mail notification.
  var CONTACT_ENDPOINT = location.hostname === BACKUP_HOST ? '/' : MIRROR ? '/api/contact' : '';
  var form = document.getElementById('contactForm');
  if (form) {
    var T = {
      fr: { name: 'Indiquez votre nom.', email: 'Indiquez un e-mail valide (ex. nom@domaine.com).', msg: 'Écrivez un message d\u2019au moins 10 caractères.', sending: 'Envoi en cours…', ok: 'Message envoyé. Je vous réponds rapidement.', ko: 'L\u2019envoi a échoué. Copiez mon e-mail ci-dessous et écrivez-moi directement.', off: 'L\u2019envoi automatique n\u2019est pas encore activé. Copiez mon e-mail ci-dessous.' },
      en: { name: 'Enter your name.', email: 'Enter a valid e-mail (e.g. name@domain.com).', msg: 'Write a message of at least 10 characters.', sending: 'Sending…', ok: 'Message sent. I will get back to you shortly.', ko: 'Sending failed. Copy my e-mail below and write to me directly.', off: 'Automatic sending is not enabled yet. Copy my e-mail below.' }
    };
    function t(k) { return T[root.getAttribute('data-lang') === 'en' ? 'en' : 'fr'][k]; }
    function check(id, ok, key) {
      var el = document.getElementById(id), er = document.getElementById(id + '-err');
      el.setAttribute('aria-invalid', ok ? 'false' : 'true'); er.textContent = ok ? '' : t(key); return ok;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, st = document.getElementById('cf-status');
      var v1 = check('cf-name', f.name.value.trim().length >= 2, 'name');
      var v2 = check('cf-email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()), 'email');
      var v3 = check('cf-msg', f.message.value.trim().length >= 10, 'msg');
      if (!(v1 && v2 && v3)) { form.querySelector('[aria-invalid="true"]').focus(); return; }
      if (f._gotcha.value) return;
      if (!CONTACT_ENDPOINT) { st.textContent = t('off'); return; }
      var btn = form.querySelector('.send'); btn.disabled = true; st.textContent = t('sending');
      var payload = new URLSearchParams({ 'form-name': 'contact', name: f.name.value.trim(), email: f.email.value.trim(), message: f.message.value.trim(), _gotcha: '' });
      fetch(CONTACT_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: payload.toString() })
        .then(function (r) { if (!r.ok) throw new Error(r.status); st.textContent = t('ok'); form.reset(); })
        .catch(function () { st.textContent = t('ko'); })
        .then(function () { btn.disabled = false; });
    });
  }

  // online CV viewer
  var vw = document.getElementById('cvViewer');
  if (vw) {
    var pages = document.getElementById('cvPages'), zoomEl = document.getElementById('cvZoom'), pdfA = document.getElementById('cvPdf');
    var zoom = 1, cvLang = 'FR', lastFocus = null;
    function renderCv() {
      var url = PROD ? '/media/cv-' + cvLang.toLowerCase() + '.pdf' : '/Rached_Chakchouk_CV_' + cvLang + '.pdf';
      var small = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
      pages.innerHTML = small
        ? '<div class="v-mobile"><svg class="ic-pdf" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#e5484d"/><path d="M14 2v5h5" fill="#ffb3b5"/></svg><p>' + (cvLang === 'FR' ? 'Sur mobile, le CV s’ouvre dans le lecteur PDF de votre téléphone.' : 'On mobile, the resume opens in your phone’s PDF viewer.') + '</p><a class="btn btn-pdf" href="' + url + '" target="_blank" rel="noopener">' + (cvLang === 'FR' ? 'Ouvrir le CV (PDF)' : 'Open resume (PDF)') + '</a></div>'
        : '<iframe class="v-frame" src="' + url + '#view=FitH" title="' + (cvLang === 'FR' ? 'CV de Rached Chakchouk' : 'Rached Chakchouk resume') + '"></iframe>';
      pdfA.href = url; pdfA.setAttribute('download', cvLang === 'EN' ? 'Rached_Chakchouk_Resume.pdf' : 'Rached_Chakchouk_CV_FR.pdf'); pdfA.title = cvLang === 'EN' ? 'Download PDF' : 'Télécharger le PDF';
      vw.querySelectorAll('[data-cvlang]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cvlang') === cvLang ? 'true' : 'false'); });
    }
    function applyZoom() {
      zoom = Math.max(.5, Math.min(2, zoom));
      pages.style.setProperty('--vw', Math.round(820 * zoom) + 'px'); pages.style.setProperty('--vz', zoom);
      zoomEl.textContent = Math.round(zoom * 100) + '%';
    }
    function openCv() {
      lastFocus = document.activeElement;
      cvLang = root.getAttribute('data-lang') === 'en' ? 'EN' : 'FR'; renderCv();
      vw.hidden = false; document.body.classList.add('noscroll');
      document.getElementById('cvClose').focus();
    }
    function closeCv() { vw.hidden = true; document.body.classList.remove('noscroll'); if (lastFocus) lastFocus.focus(); }
    document.querySelectorAll('[data-open-cv]').forEach(function (b) { b.addEventListener('click', openCv); });
    document.getElementById('cvClose').addEventListener('click', closeCv);
    document.getElementById('cvIn').addEventListener('click', function () { zoom += .25; applyZoom(); });
    document.getElementById('cvOut').addEventListener('click', function () { zoom -= .25; applyZoom(); });
    vw.querySelectorAll('[data-cvlang]').forEach(function (b) { b.addEventListener('click', function () { cvLang = b.getAttribute('data-cvlang'); renderCv(); }); });
    pages.addEventListener('click', function (e) { if (e.target === pages) closeCv(); });
    document.addEventListener('keydown', function (e) {
      if (vw.hidden) return;
      if (e.key === 'Escape') closeCv();
      if (e.key === 'Tab') {
        var f = vw.querySelectorAll('button, a[href], [tabindex="0"]'), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  // ---- projects (data-driven: edit PROJECTS to update the section) ----
  var PROJECTS = CONTENT.projects || [];
  var grid = document.getElementById('projectGrid');
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bi(o) { o = o || {}; return '<span data-l="fr">' + esc(o.fr || '') + '</span><span data-l="en">' + esc(o.en || o.fr || '') + '</span>'; }
  function demoOf(p) { return (p.links || []).filter(function (l) { return /^(démo|demo|live)/i.test(l.label || ''); })[0]; }
  /* Une vignette par démo en ligne ; sans vignette dédiée, la première capture du projet la remplace */
  function renderDemos() {
    var box = document.getElementById('demoGrid'), list = PROJECTS.filter(demoOf); if (!box) return;
    document.getElementById('demos').hidden = !list.length;
    box.innerHTML = list.map(function (p) {
      var short = function (t) { return String(t || '').split(' – ')[0]; }, t = p.title || {}, fr = short(t.fr), en = short(t.en || t.fr);
      return '<a class="dm" href="' + esc(demoOf(p).url) + '" target="_blank" rel="noopener noreferrer"><img src="/projects/vignette-' + esc(p.id) + '.jpg" width="1200" height="630" alt="" loading="lazy" data-alt="' + esc(p.shots && p.shots[0] ? abs(p.shots[0]) : '') + '">' + bi({ fr: 'Essayer ' + fr + ' ↗', en: 'Try ' + en + ' ↗' }) + '</a>';
    }).join('');
    box.querySelectorAll('img').forEach(function (i) { i.addEventListener('error', function () { var a = i.getAttribute('data-alt'); i.removeAttribute('data-alt'); if (a) i.src = a; }); });
  }
  var curFilter = 'all';
  function applyFilter() { grid.querySelectorAll('.pcard').forEach(function (card) { card.hidden = !(curFilter === 'all' || card.getAttribute('data-cats').split(' ').indexOf(curFilter) > -1); }); limit(); fillRow(); showCount(); }
  /* Les premiers projets seulement ; un bouton affiche les autres */
  var FIRST = 10, allShown = false, moreBtn = document.getElementById('projMore');
  function limit() {
    if (!moreBtn) return;
    var on = [].slice.call(grid.querySelectorAll('.pcard')).filter(function (c) { return !c.hidden; }), rest = on.length - FIRST;
    moreBtn.hidden = allShown || rest < 1;
    if (moreBtn.hidden) return;
    on.slice(FIRST).forEach(function (c) { c.hidden = true; });
    moreBtn.innerHTML = bi({ fr: 'Afficher ' + (rest > 1 ? 'les ' + rest + ' autres projets' : 'le dernier projet'), en: 'Show ' + rest + ' more project' + (rest > 1 ? 's' : '') });
  }
  if (moreBtn) moreBtn.addEventListener('click', function () {
    var n = [].slice.call(grid.querySelectorAll('.pcard')).filter(function (c) { return !c.hidden; }).length;
    allShown = true; applyFilter();
    var next = [].slice.call(grid.querySelectorAll('.pcard')).filter(function (c) { return !c.hidden; })[n]; if (next) next.focus();
  });
  /* Tri et affichage choisis par le visiteur, mémorisés dans son navigateur.
     « Mis en avant » garde l'ordre du contenu ; « Plus récents » lit la date la plus récente citée dans org.when. */
  var SORTS = ['featured', 'recent', 'name'], VIEWS = ['grid', 'list'];
  var curSort = SORTS.indexOf(get('projSort')) > -1 ? get('projSort') : 'featured';
  var curView = VIEWS.indexOf(get('projView')) > -1 ? get('projView') : 'grid';
  var countEl = document.getElementById('projCount');
  function showCount() {
    if (!countEl || !grid) return;
    var cards = grid.querySelectorAll('.pcard'), total = cards.length, shown = 0;
    cards.forEach(function (c) { if (!c.hidden) shown++; });
    var s = function (n, mot) { return '<strong>' + n + '</strong> ' + mot + (n > 1 ? 's' : ''); };
    countEl.innerHTML = shown === total
      ? '<span data-l="fr">' + s(total, 'projet') + '</span><span data-l="en">' + s(total, 'project') + '</span>'
      : '<span data-l="fr">' + s(shown, 'projet') + ' affiché' + (shown > 1 ? 's' : '') + ' sur ' + total + '</span>' +
        '<span data-l="en"><strong>' + shown + '</strong> of ' + total + ' projects shown</span>';
  }
  var MOIS = { jan: 1, janv: 1, feb: 2, fev: 2, 'fév': 2, 'févr': 2, mar: 3, mars: 3, apr: 4, avr: 4, may: 5, mai: 5, jun: 6, juin: 6, jul: 7, juil: 7,
    aug: 8, 'août': 8, aout: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12, 'déc': 12 };
  function recency(p) {
    var w = (p.org && p.org.when) || {}, best = -1, mois = 0;
    String(w.en || w.fr || '').toLowerCase().split(/[^a-z0-9à-ÿ]+/).forEach(function (t) {
      if (/^(19|20)\d\d$/.test(t)) { best = Math.max(best, +t * 12 + mois); mois = 0; }
      else if (Object.prototype.hasOwnProperty.call(MOIS, t)) mois = MOIS[t];
      else if (t === 'present' || t === 'today' || t === 'aujourd') { var d = new Date(); best = Math.max(best, d.getFullYear() * 12 + d.getMonth() + 1.5); }
    });
    return best;
  }
  function sortProjects(list) {
    list = list.slice();
    if (curSort === 'recent') list.sort(function (a, b) { return recency(b) - recency(a); });
    else if (curSort === 'name') {
      var l = root.getAttribute('data-lang') === 'en' ? 'en' : 'fr';
      var nom = function (p) { return String((p.title && (p.title[l] || p.title.fr)) || p.mono || ''); };
      list.sort(function (a, b) { return nom(a).localeCompare(nom(b), l, { sensitivity: 'base' }); });
    }
    return list;
  }
  /* Évite les trous dans la grille : dans chaque ligne incomplète, la dernière carte s'élargit pour compléter la ligne.
     Le placement est simulé comme le fait le navigateur (grid-auto-flow: dense : chaque carte prend la première place libre),
     les cases restées libres ne peuvent donc accueillir aucune autre carte. */
  function fillRow() {
    if (!grid) return;
    var cards = [].slice.call(grid.querySelectorAll('.pcard')).filter(function (c) { return !c.hidden; });
    cards.forEach(function (c) { c.style.gridColumn = ''; c.classList.remove('fill'); });
    var cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
    if (cols < 2 || !cards.length) return;
    var rows = [];
    cards.forEach(function (c) {
      var sp = 1;
      for (var r = 0, placed = false; !placed; r++) {
        var row = rows[r] = rows[r] || [];
        for (var x = 0; x + sp <= cols && !placed; x++) {
          var free = true;
          for (var k = x; k < x + sp; k++) if (row[k]) free = false;
          if (free) { for (k = x; k < x + sp; k++) row[k] = c; placed = true; }
        }
      }
    });
    rows.forEach(function (row) {
      var end = cols;
      while (end > 0 && !row[end - 1]) end--;
      if (!end || end === cols) return;
      var last = row[end - 1], start = end - 1;
      while (start > 0 && row[start - 1] === last) start--;
      last.style.gridColumn = 'span ' + (cols - start);
      if (cols - start >= 3) last.classList.add('fill');
    });
  }
  window.addEventListener('resize', function () { clearTimeout(fillRow.t); fillRow.t = setTimeout(fillRow, 150); });
  window.__renderProjects = function () { if (!grid) return; PROJECTS = CONTENT.projects || []; renderDemos(); grid.classList.toggle('as-list', curView === 'list'); grid.innerHTML = sortProjects(PROJECTS).map(function (p) {
      var PL = window.__logoOf ? window.__logoOf(p.id, p.org.url, p.org.name) : null;
      var w = p.org.when || {}, when = w.fr || w.en ? '<span class="pc-when">' + bi({ fr: w.fr || w.en, en: w.en || w.fr }) + '</span>' : '';
      var gh = !PL && /github/i.test(p.org.name + ' ' + p.org.url);
      var cover = p.shots && p.shots.length ? '<img src="' + esc(abs(p.shots[0])) + '" alt="" loading="lazy">' :
        (PL || gh ? '<span class="pc-brand"><span class="pc-logo' + (PL && PL.wide ? ' wide' : '') + '">' + (PL ? '<img src="' + esc(abs(PL.src)) + '" alt="">' : '<i class="ti i-github" aria-hidden="true"></i>') + '</span><span class="pc-mono sm">' + esc(p.mono) + '</span></span>' : '<span class="pc-mono">' + esc(p.mono) + '</span>');
      var mods = !(p.shots && p.shots.length) && p.modules && p.modules.fr && p.modules.fr.length ?
        '<ul class="pc-mods" aria-hidden="true">' + p.modules.fr.map(function (m, k) { return '<li>' + bi({ fr: m, en: (p.modules.en || [])[k] || m }) + '</li>'; }).join('') + '</ul>' : '';
      return '<button class="pcard' + (p.feat ? ' feat' : '') + '" type="button" data-id="' + p.id + '" data-cats="' + p.cats.join(' ') + '">' +
        '<div class="pc-cover' + (mods ? ' mods' : '') + '">' + cover + mods + '</div><div class="pc-body"><div class="pc-top"><span class="pc-kind">' + bi(p.kind) + '</span><span class="pc-org">' + esc(p.org.name) + '</span>' + when + '</div>' +
        '<h3 class="pc-title">' + bi(p.title) + '</h3><p class="pc-desc">' + bi(p.desc) + '</p><span class="pc-more"><span data-l="fr">Voir le détail</span><span data-l="en">View details</span> →' + (demoOf(p) ? '<span class="pc-live">' + bi({ fr: 'Démo en ligne', en: 'Live demo' }) + '</span>' : '') + '</span></div></button>';
    }).join(''); applyFilter(); };
  if (grid) {
    window.__renderProjects();
    var chips = document.querySelectorAll('.fchip');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        curFilter = c.getAttribute('data-filter');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        applyFilter();
      });
    });
    var sortBtns = document.querySelectorAll('[data-sort]'), viewBtns = document.querySelectorAll('[data-view]');
    function pressTools() {
      sortBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-sort') === curSort ? 'true' : 'false'); });
      viewBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-view') === curView ? 'true' : 'false'); });
    }
    sortBtns.forEach(function (b) { b.addEventListener('click', function () { curSort = b.getAttribute('data-sort'); set('projSort', curSort); pressTools(); window.__renderProjects(); }); });
    viewBtns.forEach(function (b) { b.addEventListener('click', function () { curView = b.getAttribute('data-view'); set('projView', curView); pressTools(); window.__renderProjects(); }); });
    // le tri par nom suit la langue affichée
    langBtn.addEventListener('click', function () { if (curSort === 'name') window.__renderProjects(); });
    pressTools();
    var pm = document.getElementById('projModal'), pmBody = document.getElementById('pmBody'), pmLast = null, pmCur = null;
    function openProject(id) {
      var p = PROJECTS.filter(function (x) { return x.id === id; })[0]; if (!p) return; p.items = p.items || { fr: [], en: [] }; p.stack = p.stack || []; p.links = p.links || []; p.org = p.org || { name: '', url: '', when: {} };
      pmCur = p;
      var li = function (arr) { return arr.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join(''); };
      var gallery = p.shots && p.shots.length ? '<div class="pm-h"><span data-l="fr">Captures d’écran</span><span data-l="en">Screenshots</span> · ' + p.shots.length + '</div><div class="pm-gallery">' +
        p.shots.map(function (s, k) { return '<button type="button" data-zoom="' + esc(abs(s)) + '" data-k="' + k + '"><img src="' + esc(abs(s)) + '" alt="' + esc(p.title.en) + ' – ' + (k + 1) + '" loading="lazy"></button>'; }).join('') + '</div>' : '';
      var links = p.links.map(function (l) { var live = demoOf({ links: [l] }); return '<a class="btn' + (live ? ' btn-live' : '') + '" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' + (live ? bi({ fr: l.label, en: 'Live demo' }) : esc(l.label)) + ' ↗</a>'; }).join('');
      pmBody.innerHTML = '<div class="pm-kind">' + bi(p.kind) + '</div><h3 class="pm-title" id="pmTitle">' + bi(p.title) + '</h3>' +
        '<p class="pm-org">' + (function () { var L = window.__logoOf && window.__logoOf(p.id, p.org.url, p.org.name); return L ? '<span class="pm-logo' + (L.wide ? ' wide' : '') + '"><img src="' + esc(abs(L.src)) + '" alt=""></span>' : ''; })() + (p.org.url ? '<a href="' + esc(p.org.url) + '" target="_blank" rel="noopener noreferrer">' + esc(p.org.name) + ' ↗</a>' : esc(p.org.name)) + '<span class="pm-when">' + bi(p.org.when) + '</span></p>' +
        '<div class="pm-grid"><div class="pm-box"><h4><span data-l="fr">Problème</span><span data-l="en">Problem</span></h4><p>' + bi(p.problem) + '</p></div>' +
        '<div class="pm-box"><h4><span data-l="fr">Mon rôle</span><span data-l="en">My role</span></h4><p>' + bi(p.role) + '</p></div></div>' +
        '<div class="pm-h"><span data-l="fr">Réalisations</span><span data-l="en">What I built</span></div>' +
        '<ul class="pm-list" data-l="fr">' + li(p.items.fr) + '</ul><ul class="pm-list" data-l="en">' + li(p.items.en) + '</ul>' +
        '<div class="pm-h">Stack</div><ul class="stack">' + p.stack.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        gallery + (links ? '<div class="pm-links">' + links + '</div>' : '');
      pmLast = document.activeElement; pm.hidden = false; document.body.classList.add('noscroll');
      document.getElementById('pmClose').focus();
    }
    function closeProject() { pm.hidden = true; document.body.classList.remove('noscroll'); if (pmLast) pmLast.focus(); }
    document.querySelectorAll('[data-proj]').forEach(function (b) { b.addEventListener('click', function () { openProject(b.getAttribute('data-proj')); }); });
    grid.addEventListener('click', function (e) { var c = e.target.closest('.pcard'); if (c) openProject(c.getAttribute('data-id')); });
    document.getElementById('pmClose').addEventListener('click', closeProject);
    pm.addEventListener('click', function (e) {
      if (e.target === pm) return closeProject();
      var z = e.target.closest('[data-zoom]');
      if (z && pmCur) openAlbum(pmCur, +z.getAttribute('data-k') || 0);
    });
    /* Album des captures d'un projet : précédente / suivante (boutons, flèches ← →, Début / Fin, glisser du doigt),
       compteur, bande de vignettes ; Échap, la croix ou un clic à côté de l'image referment l'album. */
    function openAlbum(p, k) {
      var shots = p.shots || [], n = shots.length; if (!n) return;
      var en = root.getAttribute('data-lang') === 'en', title = (p.title && (en ? p.title.en || p.title.fr : p.title.fr)) || '';
      var lb = document.createElement('div'); lb.className = 'lightbox album'; lb.tabIndex = -1;
      lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', (en ? 'Screenshots – ' : 'Captures d’écran – ') + title);
      lb.innerHTML = '<div class="lb-top"><span class="lb-title">' + esc(title) + '</span><span class="lb-count" aria-live="polite"></span>' +
        '<button type="button" class="lb-btn lb-close" aria-label="' + (en ? 'Close' : 'Fermer') + '">×</button></div>' +
        (n > 1 ? '<button type="button" class="lb-btn lb-prev" aria-label="' + (en ? 'Previous screenshot' : 'Capture précédente') + '">‹</button>' : '') +
        '<figure class="lb-stage"><img alt=""></figure>' +
        (n > 1 ? '<button type="button" class="lb-btn lb-next" aria-label="' + (en ? 'Next screenshot' : 'Capture suivante') + '">›</button>' +
          '<div class="lb-strip">' + shots.map(function (s, j) { return '<button type="button" data-k="' + j + '" aria-label="' + (en ? 'Screenshot ' : 'Capture ') + (j + 1) + '"><img src="' + esc(abs(s)) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '');
      var img = lb.querySelector('.lb-stage img'), stage = lb.querySelector('.lb-stage'), count = lb.querySelector('.lb-count'), thumbs = lb.querySelectorAll('.lb-strip button');
      function show(j) {
        k = (j + n) % n;
        img.src = abs(shots[k]); img.alt = title + ' – ' + (k + 1) + ' / ' + n;
        count.textContent = (k + 1) + ' / ' + n;
        thumbs.forEach(function (b, x) {
          if (x !== k) return b.removeAttribute('aria-current');
          b.setAttribute('aria-current', 'true');
          var st = b.parentNode, l = b.offsetLeft;
          if (l < st.scrollLeft || l + b.offsetWidth > st.scrollLeft + st.clientWidth) st.scrollLeft = l - (st.clientWidth - b.offsetWidth) / 2;
        });
        if (n > 1) [k + 1, k - 1].forEach(function (x) { (new Image()).src = abs(shots[(x + n) % n]); });
      }
      function close() { lb.remove(); document.body.classList.remove('album-open'); var t = pmBody.querySelector('[data-zoom][data-k="' + k + '"]'); if (t) t.focus(); }
      var swiped = false, x0 = null, y0 = 0;
      lb.addEventListener('click', function (ev) {
        if (swiped) { swiped = false; return; }
        var b = ev.target.closest('button');
        if (b) {
          if (b.classList.contains('lb-close')) close();
          else if (b.classList.contains('lb-prev')) show(k - 1);
          else if (b.classList.contains('lb-next')) show(k + 1);
          else if (b.hasAttribute('data-k')) show(+b.getAttribute('data-k'));
          return;
        }
        if (ev.target === lb || ev.target === stage) close();
      });
      lb.addEventListener('keydown', function (ev) {
        var key = ev.key;
        if (key === 'Escape') { ev.stopPropagation(); close(); }
        else if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'Home' || key === 'End') {
          ev.preventDefault();
          show(key === 'ArrowLeft' ? k - 1 : key === 'ArrowRight' ? k + 1 : key === 'Home' ? 0 : n - 1);
        } else if (key === 'Tab') {
          var f = lb.querySelectorAll('button'), first = f[0], last = f[f.length - 1];
          if (ev.shiftKey && (document.activeElement === first || document.activeElement === lb)) { ev.preventDefault(); last.focus(); }
          else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
        }
      });
      stage.addEventListener('pointerdown', function (ev) { x0 = ev.clientX; y0 = ev.clientY; });
      stage.addEventListener('pointerup', function (ev) {
        if (x0 === null) return;
        var dx = ev.clientX - x0, dy = ev.clientY - y0; x0 = null;
        if (n > 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = true; show(dx < 0 ? k + 1 : k - 1); setTimeout(function () { swiped = false; }, 400); }
      });
      stage.addEventListener('pointercancel', function () { x0 = null; });
      document.body.appendChild(lb); document.body.classList.add('album-open'); show(k); lb.focus();
    }
    document.addEventListener('keydown', function (e) {
      if (pm.hidden || document.querySelector('.lightbox')) return;
      if (e.key === 'Escape') closeProject();
      if (e.key === 'Tab') {
        var f = pm.querySelectorAll('button, a[href]'), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  var yr = document.getElementById('yr'); if (yr) { var y = new Date().getFullYear(); if (y > 2026) yr.textContent = '2026–' + y; }

  // ---- cookieless visit tracking (main address and backup address; stats are stored on the Netlify back-end) ----
  var TRACK = (location.hostname === MAIN_HOST || location.hostname === BACKUP_HOST) && navigator.doNotTrack !== '1';
  var TRACK_URL = location.hostname === BACKUP_HOST ? '/api/track' : 'https://' + BACKUP_HOST + '/api/track';
  // owner's devices: the dashboard login sets rc_ignore on the Netlify address; open the Vercel address once with ?notrack to do the same there
  try { if (/[?&]notrack\b/.test(location.search)) localStorage.setItem('rc_ignore', '1'); if (localStorage.getItem('rc_ignore') === '1') TRACK = false; } catch (e) {}
  function track(payload) {
    if (!TRACK) return;
    var body = JSON.stringify(payload);
    try {
      // text/plain keeps the cross-origin beacon (Vercel -> Netlify) a "simple" request: no CORS preflight needed
      if (navigator.sendBeacon) navigator.sendBeacon(TRACK_URL, new Blob([body], { type: 'text/plain' }));
      else fetch(TRACK_URL, { method: 'POST', body: body, keepalive: true, mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } });
    } catch (e) {}
  }
  track({ type: 'pageview', path: location.pathname, ref: document.referrer, lang: root.getAttribute('data-lang') || 'fr' });
  document.addEventListener('click', function (e) {
    var el = e.target.closest('a, button'); if (!el) return;
    var href = el.getAttribute('href') || '';
    if (el.classList.contains('btn-pdf') || el.id === 'cvPdf') track({ type: 'event', name: 'cv_download' });
    else if (el.hasAttribute('data-open-cv')) track({ type: 'event', name: 'cv_view' });
    else if (el.classList.contains('pcard') || el.hasAttribute('data-proj')) track({ type: 'event', name: 'project_open', label: el.getAttribute('data-id') || el.getAttribute('data-proj') });
    else if (el.hasAttribute('data-copy')) track({ type: 'event', name: el.getAttribute('data-copy').indexOf('@') > -1 ? 'email_copy' : 'phone_copy' });
    else if (/linkedin\.com/.test(href)) track({ type: 'event', name: 'linkedin' });
    else if (/github\.com/.test(href)) track({ type: 'event', name: 'github' });
  }, true);
  var cf = document.getElementById('contactForm');
  if (cf) cf.addEventListener('submit', function () { setTimeout(function () { if (!cf.querySelector('[aria-invalid="true"]')) track({ type: 'event', name: 'contact_submit' }); }, 0); });
})();

/* Menu mobile */
(function(){var b=document.getElementById('menuBtn'),n=document.getElementById('navLinks');if(!b||!n)return;
function set(o){n.classList.toggle('open',o);b.setAttribute('aria-expanded',o?'true':'false')}
b.addEventListener('click',function(e){e.stopPropagation();set(!n.classList.contains('open'));if(n.classList.contains('open')){var a=n.querySelector('a:not([hidden])');if(a)a.focus()}});
n.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
document.addEventListener('click',function(e){if(n.classList.contains('open')&&!n.contains(e.target))set(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&n.classList.contains('open')){set(false);b.focus()}});})();

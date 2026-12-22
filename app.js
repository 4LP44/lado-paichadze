// Direction D. The front page (about me, projects, how I work, contact) is one scroll; the menu
// jumps within it and follows the scroll. A project opens as its own view with its own #name.
(function () {
  var root = document.documentElement;
  var cases = [].slice.call(document.querySelectorAll('.case'));
  var links = [].slice.call(document.querySelectorAll('.pill a'));
  var secs = [].slice.call(document.querySelectorAll('.sec'));
  var ALIAS = { work: 'projects' };   // the section was called Work until 22 Dec 2026; old links still land
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var lastCase = null;                // the project last opened, so "All projects" returns to its tile
  var lock = 0;                       // while a menu jump scrolls, the scroll watcher waits
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  function mark(sec) {
    links.forEach(function (a) {
      if (a.dataset.sec === sec) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  // Feedback 5: a project opens and closes without any visible scroll; only menu jumps on the
  // front page glide, and not at all when the device asks for less motion.
  function route(glide) {
    var name = (location.hash || '#home').slice(1);
    name = ALIAS[name] || name;
    var view = document.getElementById('v-' + name);
    var wasCase = root.classList.contains('incase');
    cases.forEach(function (c) { c.classList.toggle('on', c === view); });
    root.classList.toggle('incase', !!view);
    if (view) {
      lastCase = name;
      mark('projects');
      document.title = view.dataset.title + ': Lado Paichadze';
      window.scrollTo(0, 0);
      return;
    }
    document.title = 'Lado Paichadze';
    var sec = document.getElementById(name) || document.getElementById('home');
    var tile = wasCase && lastCase && (sec.id === 'projects' || !location.hash) && document.getElementById('t-' + lastCase);
    mark(tile ? 'projects' : sec.id);
    lock = Date.now() + 1200;
    if (tile) {
      tile.scrollIntoView({ block: 'center' });
      tile.focus({ preventScroll: true });
    } else {
      sec.scrollIntoView({ behavior: glide && !wasCase && !reduce.matches ? 'smooth' : 'auto' });
    }
  }
  window.addEventListener('hashchange', function () { route(true); });
  route(false);

  // Feedback 4: the menu follows the scroll. A section is current once its top passes 40% of the
  // screen; at the very end of the page the last one (Contact) is current, however short it is.
  function sync() {
    if (root.classList.contains('incase') || Date.now() < lock) return;
    var line = window.innerHeight * 0.4, cur = secs[0].id;
    secs.forEach(function (s) { if (s.getBoundingClientRect().top <= line) cur = s.id; });
    if (window.innerHeight + window.scrollY >= root.scrollHeight - 4) cur = secs[secs.length - 1].id;
    mark(cur);
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { ticking = false; sync(); });
  }, { passive: true });
  window.addEventListener('scrollend', function () { lock = 0; sync(); });
  window.addEventListener('wheel', function () { lock = 0; }, { passive: true });
  window.addEventListener('touchstart', function () { lock = 0; }, { passive: true });

  // Feedback 7: light or dark. The device decides until the switch is used; the choice is remembered.
  var sw = document.querySelector('.theme');
  var dark = window.matchMedia('(prefers-color-scheme: dark)');
  function theme() { return root.getAttribute('data-theme') || (dark.matches ? 'dark' : 'light'); }
  function label() {
    var to = theme() === 'dark' ? 'light' : 'dark';
    sw.setAttribute('aria-label', 'Switch to ' + to + ' theme');
    sw.title = 'Switch to ' + to + ' theme';
  }
  if (sw) {
    label();
    if (dark.addEventListener) dark.addEventListener('change', label);
    sw.addEventListener('click', function () {
      var to = theme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', to);
      try { localStorage.setItem('theme', to); } catch (e) { /* private mode: the choice lasts this visit */ }
      label();
    });
  }

  document.addEventListener('click', function (e) {
    // a menu item that is already the address: no hashchange fires, so move by hand
    var a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href') === location.hash) {
      e.preventDefault();
      route(true);
      return;
    }
    if (a && a.dataset.sec && !root.classList.contains('incase')) mark(a.dataset.sec);
    var tab = e.target.closest('.seg button');
    if (tab) {
      var box = tab.closest('.case');
      box.querySelectorAll('.seg button').forEach(function (b) { b.setAttribute('aria-selected', b === tab ? 'true' : 'false'); });
      box.querySelectorAll('.panel').forEach(function (p) { p.hidden = p.dataset.panel !== tab.dataset.tab; });
      return;
    }
    var step = e.target.closest('.gprev, .gnext');
    if (step) {
      var all = [].slice.call(step.closest('.media').querySelectorAll('.th'));
      var at = all.findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; });
      var to = (at + (step.classList.contains('gnext') ? 1 : all.length - 1)) % all.length;
      show(all[to]);
      return;
    }
    var th = e.target.closest('.th');
    if (th) show(th);
  });

  // one screen into the fixed frame; the thumbnail strip follows without moving the page
  function show(th) {
    var media = th.closest('.media');
    var main = media.querySelector('.main');
    main.src = th.dataset.src;
    main.alt = th.dataset.cap;
    media.querySelector('.cap').textContent = th.dataset.cap;
    var ths = [].slice.call(media.querySelectorAll('.th'));
    ths.forEach(function (b) { b.setAttribute('aria-pressed', b === th ? 'true' : 'false'); });
    media.querySelector('.pan').scrollLeft = 0;
    var strip = media.querySelector('.thumbs');
    var left = th.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft || left + th.offsetWidth > strip.scrollLeft + strip.clientWidth - 36) {
      strip.scrollTo({ left: Math.max(0, left - 8), behavior: reduce.matches ? 'auto' : 'smooth' });
    }
    var count = media.querySelector('.gcount');
    if (count) count.textContent = (ths.indexOf(th) + 1) + ' / ' + ths.length;
  }
})();

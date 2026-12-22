// Direction D. The front page (about me, projects, how I work, contact) is one scroll; the menu
// jumps within it and follows the scroll. A project opens as its own view with its own #name.
(function () {
  var root = document.documentElement;
  var cases = [].slice.call(document.querySelectorAll('.case'));
  var links = [].slice.call(document.querySelectorAll('.pill a[data-sec]'));
  var pj = document.querySelector('.pj');
  var pjItems = [].slice.call(document.querySelectorAll('.pjmenu a[data-case]'));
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
    pjItems.forEach(function (a) {
      if (view && a.dataset.case === name) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    closeMenu();
    if (view) {
      lastCase = name;
      mark('projects');
      document.title = view.dataset.title + ': Lado Paichadze';
      window.scrollTo(0, 0);
      // keyboard and screen reader users start at the project's title
      if (glide) view.querySelector('h1').focus({ preventScroll: true });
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
  // Round 4: the Projects dropdown. The chevron opens and closes it; a mouse opens it by hovering.
  function closeMenu() {
    if (!pj) return;
    pj.classList.remove('open');
    pj.querySelector('.pjbtn').setAttribute('aria-expanded', 'false');
  }
  if (pj) {
    pj.querySelector('.pjbtn').addEventListener('click', function () {
      var open = !pj.classList.contains('open');
      pj.classList.toggle('open', open);
      pj.classList.remove('shut');
      this.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) pj.querySelector('.pjmenu a').focus();
    });
    // a chosen item closes the list even while the mouse still rests on it
    pj.querySelector('.pjmenu').addEventListener('click', function () { pj.classList.add('shut'); });
    pj.addEventListener('mouseleave', function () { pj.classList.remove('shut'); });
    document.addEventListener('click', function (e) { if (!pj.contains(e.target)) closeMenu(); });
    pj.addEventListener('focusout', function (e) { if (!pj.contains(e.relatedTarget)) closeMenu(); });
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
    [].forEach.call(document.querySelectorAll('meta[name=theme-color]'), function (m) {
      if (root.getAttribute('data-theme')) m.content = theme() === 'dark' ? '#09090B' : '#F5F5F7';
    });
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
    var zoom = e.target.closest('.zoom, .shotwrap .main');
    if (zoom) { openBox(zoom.closest('.media'), zoom); return; }
    var copy = e.target.closest('.copy');
    if (copy) { copyText(copy); return; }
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

  // Round 4: the zoom view. Click the picture to see it at full size and pan; arrows and the keys step.
  var box = document.querySelector('.lb');
  var boxMedia = null, opener = null;
  function fillBox() {
    var main = boxMedia.querySelector('.main');
    var ths = [].slice.call(boxMedia.querySelectorAll('.th'));
    var at = ths.findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; });
    big(false);
    box.classList.toggle('one', ths.length < 2);
    box.querySelector('.lbimg').src = main.getAttribute('src');
    box.querySelector('.lbimg').alt = main.alt;
    box.querySelector('.lbcap').textContent = main.alt;
    box.querySelector('.lbcount').textContent = ths.length ? (at + 1) + ' / ' + ths.length : '';
  }
  function big(on) {
    box.classList.toggle('full', on);
    box.querySelector('.lbhint').textContent = on ? 'Drag to move around. Click to fit.' : 'Click the picture for full size.';
  }
  function openBox(media, from) {
    if (!box) return;
    boxMedia = media; opener = from;
    fillBox();
    box.hidden = false;
    root.classList.add('lbopen');
    box.querySelector('.lbclose').focus();
  }
  function closeBox() {
    box.hidden = true;
    root.classList.remove('lbopen');
    if (opener) opener.closest('.shotwrap').querySelector('.zoom').focus({ preventScroll: true });
  }
  function stepBox(by) {
    var btn = boxMedia.querySelector(by > 0 ? '.gnext' : '.gprev');
    if (btn) { btn.click(); fillBox(); }
  }
  // at full size a mouse drags the picture around; touch screens pan it natively
  var pan = box && box.querySelector('.lbpan'), dragged = false, from = null;
  if (pan) {
    pan.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || !box.classList.contains('full')) return;
      from = { x: e.clientX, y: e.clientY, l: pan.scrollLeft, t: pan.scrollTop };
      dragged = false;
    });
    window.addEventListener('pointermove', function (e) {
      if (!from) return;
      var dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) { dragged = true; box.classList.add('drag'); }
      pan.scrollLeft = from.l - dx;
      pan.scrollTop = from.t - dy;
    });
    window.addEventListener('pointerup', function () { from = null; box.classList.remove('drag'); });
  }
  if (box) {
    box.addEventListener('click', function (e) {
      if (e.target.closest('.lbclose')) return closeBox();
      if (e.target.closest('.lbprev')) return stepBox(-1);
      if (e.target.closest('.lbnext')) return stepBox(1);
      if (dragged) { dragged = false; return; }
      if (e.target.closest('.lbimg')) return big(!box.classList.contains('full'));
      if (e.target.closest('.lbpan')) closeBox();   // a click on the dark around the picture closes
    });
  }

  document.addEventListener('keydown', function (e) {
    if (box && !box.hidden) {
      if (e.key === 'Escape') closeBox();
      else if (e.key === 'ArrowRight') stepBox(1);
      else if (e.key === 'ArrowLeft') stepBox(-1);
      else if (e.key === 'Tab') {   // keep focus inside the zoom view
        var f = [].slice.call(box.querySelectorAll('button')).filter(function (b) { return b.offsetParent && getComputedStyle(b).visibility !== 'hidden'; });
        var i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
      return;
    }
    if (e.key === 'Escape' && pj && pj.classList.contains('open')) { closeMenu(); pj.querySelector('.pjbtn').focus(); return; }
    // arrow keys move between the tabs of a project, as in any tab list
    var tab = e.target.closest && e.target.closest('.seg button');
    if (tab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      var tabs = [].slice.call(tab.parentNode.children);
      var next = tabs[(tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus(); next.click();
      return;
    }
    // in a gallery, the arrow keys step through its screens
    var pan = e.target.closest && e.target.closest('.shotwrap');
    if (pan && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      var b = pan.closest('.media').querySelector(e.key === 'ArrowRight' ? '.gnext' : '.gprev');
      if (b) { e.preventDefault(); b.click(); }
    }
  });

  // Round 4: copy the email address, for computers that open no mail app
  function copyText(btn) {
    var done = function () {
      var was = btn.textContent;
      btn.textContent = 'Copied';
      setTimeout(function () { btn.textContent = was; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(btn.dataset.copy).then(done, function () {});
  }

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

// Direction D mockup. The front page (home, work, how I work, contact) is one scroll; the menu
// jumps within it and follows the scroll. A case opens as its own view with its own #name.
(function () {
  var root = document.documentElement;
  var cases = [].slice.call(document.querySelectorAll('.case'));
  var links = [].slice.call(document.querySelectorAll('.pill a'));
  var secs = [].slice.call(document.querySelectorAll('.sec'));

  function mark(sec) {
    links.forEach(function (a) {
      if (a.dataset.sec === sec) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  function route() {
    var name = (location.hash || '#home').slice(1);
    var view = document.getElementById('v-' + name);
    cases.forEach(function (c) { c.classList.toggle('on', c === view); });
    root.classList.toggle('incase', !!view);
    if (view) {
      mark('work');
      document.title = view.dataset.title + ': Lado Paichadze';
      window.scrollTo(0, 0);
    } else {
      document.title = 'Lado Paichadze';
      var sec = document.getElementById(name) || document.getElementById('home');
      sec.scrollIntoView();
      mark(sec.id);
    }
  }
  window.addEventListener('hashchange', route);
  route();

  // the menu follows the scroll on the front page
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (root.classList.contains('incase')) return;
      entries.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }

  document.addEventListener('click', function (e) {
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
      all[to].click();
      all[to].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      return;
    }
    var th = e.target.closest('.th');
    if (th) {
      var media = th.closest('.media');
      var main = media.querySelector('.main');
      main.src = th.dataset.src;
      main.alt = th.dataset.cap;
      media.querySelector('.cap').textContent = th.dataset.cap;
      media.querySelectorAll('.th').forEach(function (b) { b.setAttribute('aria-pressed', b === th ? 'true' : 'false'); });
      media.querySelector('.pan').scrollLeft = 0;
      var ths = [].slice.call(media.querySelectorAll('.th'));
      var count = media.querySelector('.gcount');
      if (count) count.textContent = (ths.indexOf(th) + 1) + ' / ' + ths.length;
    }
  });
})();

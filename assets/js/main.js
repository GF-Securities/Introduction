/* 来宾电子手册 · 交互（克制、无依赖） */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 阅读进度 */
  var progress = document.getElementById('readingProgress');
  function updateProgress() {
    var h = document.documentElement;
    var top = h.scrollTop || document.body.scrollTop || 0;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max > 0 ? top / max * 100 : 0;
    progress.style.width = Math.min(100, Math.max(0, pct)) + '%';
    /* 回到封面时不高亮任何章节 */
    if (top < 140) {
      document.querySelectorAll('.topnav a.is-active').forEach(function (a) { a.classList.remove('is-active'); });
    }
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* 章节高亮 */
  var links = Array.prototype.slice.call(document.querySelectorAll('.topnav a'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* 移动端目录 */
  var btn = document.getElementById('menuBtn');
  var drawer = document.getElementById('drawer');
  var scrim = document.getElementById('drawerScrim');
  function setDrawer(open) {
    drawer.classList.toggle('is-open', open);
    scrim.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? '关闭目录' : '打开目录');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  btn.addEventListener('click', function () {
    setDrawer(!drawer.classList.contains('is-open'));
  });
  scrim.addEventListener('click', function () { setDrawer(false); });
  drawer.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setDrawer(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setDrawer(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 860) setDrawer(false);
  });

  /* 入场动效：仅对主要区块，避免花哨 */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll(
      '.chapter__head, .lead, .body-text, .twocol, .building-figure, .branch__body, .honors, .section-intro, .pillars, .service-grid, .service-note'
    );
    targets.forEach(function (el) { el.classList.add('reveal'); });
    var ro = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    targets.forEach(function (el) { ro.observe(el); });
  }

})();

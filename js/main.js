/*
  홍태의 홈페이지 스크립트
  ─ 프로젝트 아카이브 데이터는 index.html 안의 <script id="projects-data"> 에 있습니다.
    주소 뒤에 ?edit 를 붙이면(예: mrhongun.com/?edit) 화면에서 바로 고치는 편집 모드가 열립니다.
*/
(function () {
  var PROJECTS = {};
  try { PROJECTS = JSON.parse(document.getElementById('projects-data').textContent); } catch (e) { PROJECTS = {}; }

  /* ---------- 프로젝트 아카이브 ---------- */
  var years = [];
  var current = null;
  var yearsEl = document.getElementById('years');
  var listEl = document.getElementById('archiveList');
  var countEl = document.getElementById('archiveCount');

  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function showYear(y) {
    current = y;
    var items = PROJECTS[y] || [];
    listEl.innerHTML = items.map(function (it) {
      return '<li><span>' + esc(it[0]) + '</span><span>' + esc(it[1] || '') + '</span></li>';
    }).join('');
    countEl.textContent = y + '년 · ' + items.length + '건';
    Array.prototype.forEach.call(yearsEl.children, function (btn) {
      if (btn.dataset.year) btn.setAttribute('aria-selected', btn.dataset.year === y ? 'true' : 'false');
    });
    updateCount();
    if (window.SITE && window.SITE.onArchiveRender) window.SITE.onArchiveRender(y);
  }

  function renderYears() {
    years = Object.keys(PROJECTS).sort(function (a, b) { return b - a; });
    yearsEl.innerHTML = years.map(function (y) {
      return '<button type="button" role="tab" data-year="' + esc(y) + '">' + esc(y) + '</button>';
    }).join('');
    if (window.SITE && window.SITE.onYearsRender) window.SITE.onYearsRender();
  }

  function updateCount() {
    var total = Object.keys(PROJECTS).reduce(function (n, y) { return n + PROJECTS[y].length; }, 0);
    var pc = document.getElementById('projectCount');
    if (pc) pc.textContent = total + '+';
  }

  yearsEl.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-year]');
    if (btn) showYear(btn.dataset.year);
  });
  renderYears();
  if (years.length) showYear(years[0]);

  window.SITE = window.SITE || {};
  window.SITE.PROJECTS = PROJECTS;
  window.SITE.showYear = showYear;
  window.SITE.renderYears = renderYears;
  window.SITE.updateCount = updateCount;
  window.SITE.currentYear = function () { return current; };

  /* ---------- 모바일 메뉴 ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  function closeMenu() { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', '메뉴 열기'); }
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });

  /* ---------- 스크롤 등장 효과 ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 문의 양식 ----------
     기본: 방문자의 메일 앱을 열어 mrhongun@gmail.com 으로 보냅니다.
     메일 앱 없이 바로 받으려면 README.md 의 'Formspree 연결' 을 참고하세요. */
  var TO = 'mrhongun@gmail.com';
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var $ = function (id) { return document.getElementById(id); };
    var name = $('f-name').value.trim(), email = $('f-email').value.trim(), msg = $('f-message').value.trim(), type = $('f-type').value;
    if (!name || !email || !msg) { note.textContent = '이름, 이메일, 내용을 모두 입력해 주세요.'; return; }
    var subject = '[홈페이지 문의] ' + type + ' — ' + name;
    var body = '이름/기관: ' + name + '\n이메일: ' + email + '\n문의 유형: ' + type + '\n\n' + msg;
    window.location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    note.textContent = '메일 앱이 열립니다. 열리지 않으면 ' + TO + ' 로 직접 보내 주세요.';
  });

  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- 편집 모드 (?edit) ---------- */
  if (/[?&]edit\b/.test(location.search)) {
    var sc = document.createElement('script');
    sc.src = 'js/editor.js?v=' + Date.now();
    document.body.appendChild(sc);
  }
})();

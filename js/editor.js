/*
  홈페이지 편집 모드
  ─ 주소 뒤에 ?edit 를 붙이면 열립니다. (예: https://mrhongun.com/?edit)
  ─ 점선 테두리 글자: 클릭해서 바로 고치기
  ─ [사진 바꾸기]: 사진 교체 (자동으로 크기를 줄여 올립니다)
  ─ [+ 항목 추가] / [×]: 목록 항목 추가·삭제
  ─ [저장]: GitHub 저장소에 저장 → 1~2분 뒤 실제 사이트에 반영

  아래 DEFAULTS 에 GitHub 아이디와 저장소 이름을 적어 두면,
  처음 편집할 때 '토큰'만 입력하면 됩니다. (토큰은 절대 여기에 적지 마세요)
*/
(function () {
  'use strict';

  var DEFAULTS = { owner: 'mrhongun', repo: 'mrhongun-site', branch: 'main' };

  var CFG_KEY = 'site-editor-config';
  var ACCENT = '#FF6A2B';
  var cfg = loadCfg();
  var pending = {};      // blob URL → { path, blob, uploaded }
  var dirty = false;
  var saving = false;
  var SITE = window.SITE || {};

  /* ---------------- 설정 저장 ---------------- */
  function loadCfg() {
    var c = {};
    try { c = JSON.parse(localStorage.getItem(CFG_KEY) || '{}'); } catch (e) { c = {}; }
    return {
      owner: c.owner || DEFAULTS.owner,
      repo: c.repo || DEFAULTS.repo,
      branch: c.branch || DEFAULTS.branch || 'main',
      token: c.token || ''
    };
  }
  function saveCfg() {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) { /* 저장 불가: 이번 접속에서만 사용 */ }
  }

  /* ---------------- 스타일 ---------------- */
  var css = [
    'body.editing [data-edit]{outline:1px dashed rgba(255,106,43,.6);outline-offset:3px;cursor:text;border-radius:2px}',
    'body.editing [data-edit]:hover{outline:1px solid ' + ACCENT + '}',
    'body.editing [data-edit]:focus{outline:2px solid ' + ACCENT + ';background:rgba(255,106,43,.10)}',
    'body.editing [data-edit-list]>*{position:relative}',
    'body.editing .reveal{opacity:1!important;transform:none!important}',
    'body.editing{padding-bottom:96px}',
    '.ed-img-host{position:relative}',
    '.ed-ui{font:600 13px/1 "Noto Sans KR",sans-serif;letter-spacing:0}',
    '.ed-imgbtn{position:absolute;top:12px;right:12px;z-index:6;display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 14px;border:0;border-radius:999px;background:#fff;color:#0B0B0C;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.35)}',
    '.ed-imgbtn:hover{background:' + ACCENT + ';color:#fff}',
    '.hero .ed-imgbtn{top:auto;bottom:16px;right:24px}',
    '.ed-del{position:absolute;top:-12px;right:-12px;z-index:7;width:28px;height:28px;border-radius:50%;border:0;background:#E5484D;color:#fff;cursor:pointer;font-size:16px;line-height:28px;padding:0;box-shadow:0 2px 8px rgba(0,0,0,.4)}',
    '.ed-add{display:inline-flex;align-items:center;justify-content:center;height:40px;padding:0 16px;margin:12px 0 0;border:1px dashed ' + ACCENT + ';border-radius:8px;background:transparent;color:' + ACCENT + ';cursor:pointer}',
    '.ed-add:hover{background:rgba(255,106,43,.1)}',
    '.ed-bar{position:fixed;left:12px;right:12px;bottom:20px;margin:0 auto;width:max-content;z-index:1000;display:flex;flex-wrap:wrap;align-items:center;gap:10px;max-width:calc(100% - 24px);padding:10px 10px 10px 18px;border-radius:14px;background:#fff;color:#0B0B0C;box-shadow:0 12px 40px rgba(0,0,0,.45)}',
    '.ed-bar .ed-state{font-size:13px;color:#55554F;margin-right:6px}',
    '.ed-bar .ed-state b{color:#0B0B0C}',
    '.ed-bar button{height:40px;padding:0 16px;border-radius:10px;border:1px solid #D8D8D4;background:#fff;color:#0B0B0C;cursor:pointer;font:600 14px/1 "Noto Sans KR",sans-serif}',
    '.ed-bar button.primary{background:' + ACCENT + ';border-color:' + ACCENT + ';color:#fff}',
    '.ed-bar button:disabled{opacity:.5;cursor:default}',
    '.ed-toast{position:fixed;left:16px;right:16px;bottom:92px;margin:0 auto;width:max-content;z-index:1001;max-width:calc(100% - 32px);padding:12px 18px;border-radius:10px;background:#0B0B0C;color:#F2F2F0;border:1px solid #34343A;font:500 14px/1.5 "Noto Sans KR",sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5)}',
    '.ed-toast.err{background:#3A1214;border-color:#E5484D}',
    '.ed-modal{position:fixed;inset:0;z-index:1002;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.6)}',
    '.ed-modal form{width:100%;max-width:460px;max-height:calc(100vh - 32px);overflow:auto;padding:28px;border-radius:16px;background:#fff;color:#0B0B0C;display:flex;flex-direction:column;gap:14px;font:15px/1.6 "Noto Sans KR",sans-serif}',
    '.ed-modal h2{margin:0;font-size:20px}',
    '.ed-modal p{margin:0;font-size:13px;color:#55554F}',
    '.ed-modal label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600}',
    '.ed-modal input{height:44px;padding:0 12px;border:1px solid #B8B8B4;border-radius:8px;font:16px/1 "Noto Sans KR",sans-serif}',
    '.ed-modal a{color:#0B0B0C;text-decoration:underline}',
    '.ed-modal .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:6px}',
    '.ed-modal button{height:44px;padding:0 18px;border-radius:10px;border:1px solid #D8D8D4;background:#fff;cursor:pointer;font:600 14px/1 "Noto Sans KR",sans-serif}',
    '.ed-modal button.primary{background:#0B0B0C;border-color:#0B0B0C;color:#fff}',
    '.ed-modal button.danger{margin-right:auto;color:#C62828}',
    '.years .ed-add{margin:0;height:44px;border-radius:999px}',
    '.ed-archive-tools{display:flex;flex-wrap:wrap;gap:8px}',
    'body.editing #archiveList li{padding-right:40px}',
    'body.editing #archiveList .ed-del{top:50%;right:4px;transform:translateY(-50%)}',
    '@media (max-width:600px){.ed-bar{bottom:12px}.ed-bar .ed-state{width:100%}.ed-toast{bottom:140px}.hero .ed-imgbtn{bottom:8px;right:12px}}'
  ].join('\n');
  var st = document.createElement('style');
  st.className = 'ed-ui';
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------------- 공통 도구 ---------------- */
  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') e.className = attrs[k];
      else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    });
    if (text != null) e.textContent = text;
    return e;
  }
  var toastTimer;
  function toast(msg, isErr, ms) {
    var t = document.querySelector('.ed-toast');
    if (!t) { t = el('div', { class: 'ed-toast ed-ui', role: 'status', 'aria-live': 'polite' }); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.toggle('err', !!isErr);
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, ms || (isErr ? 9000 : 4000));
  }
  function markDirty() {
    dirty = true;
    var s = document.querySelector('.ed-state');
    if (s) s.innerHTML = '<b>저장하지 않은 수정이 있어요</b>';
  }
  function markClean(msg) {
    dirty = false;
    var s = document.querySelector('.ed-state');
    if (s) s.textContent = msg || '편집 모드 · 점선 글자를 클릭해 고치세요';
  }

  /* ---------------- 글자 편집 ---------------- */
  function makeEditable(root) {
    var list = root.matches && root.matches('[data-edit]') ? [root] : [];
    list = list.concat([].slice.call(root.querySelectorAll('[data-edit]')));
    list.forEach(function (n) {
      n.setAttribute('contenteditable', 'true');
      n.setAttribute('spellcheck', 'false');
    });
  }

  document.addEventListener('input', function (e) {
    if (e.target.closest && e.target.closest('[data-edit]')) markDirty();
  });
  // 붙여넣기는 글자만
  document.addEventListener('paste', function (e) {
    if (!e.target.closest || !e.target.closest('[contenteditable="true"]')) return;
    e.preventDefault();
    var text = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, text);
  });
  // Enter 는 줄바꿈(<br>)으로
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.isComposing) return;
    var host = e.target.closest && e.target.closest('[contenteditable="true"]');
    if (!host) return;
    e.preventDefault();
    if (host.closest('#archiveList')) { host.blur(); return; }
    document.execCommand('insertLineBreak');
  });
  // 편집 중에는 링크 이동 막기
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (a.hasAttribute('data-edit') || a.closest('[data-edit]') || a.querySelector('[data-edit]')) e.preventDefault();
  }, true);

  /* ---------------- 목록 추가·삭제 ---------------- */
  function addDelete(item, container) {
    if (item.querySelector(':scope > .ed-del')) return;
    var b = el('button', {
      type: 'button', class: 'ed-del ed-ui', 'aria-label': '이 항목 삭제', title: '이 항목 삭제',
      onclick: function (e) {
        e.preventDefault(); e.stopPropagation();
        if (container.children.length - countUi(container) <= 1) { toast('마지막 항목은 지울 수 없어요. 내용을 고쳐서 써 주세요.', true); return; }
        if (!confirm('이 항목을 지울까요?')) return;
        item.remove();
        markDirty();
      }
    }, '×');
    item.appendChild(b);
  }
  function countUi(container) { return container.querySelectorAll(':scope > .ed-ui').length; }

  function setupList(container) {
    [].slice.call(container.children).forEach(function (it) { if (!it.classList.contains('ed-ui')) addDelete(it, container); });
    var add = el('button', {
      type: 'button', class: 'ed-add ed-ui',
      onclick: function () {
        var items = [].slice.call(container.children).filter(function (c) { return !c.classList.contains('ed-ui'); });
        var last = items[items.length - 1];
        var copy = last.cloneNode(true);
        [].slice.call(copy.querySelectorAll('.ed-ui')).forEach(function (u) { u.remove(); });
        container.appendChild(copy);
        makeEditable(copy);
        addDelete(copy, container);
        [].slice.call(copy.querySelectorAll('img[data-edit-img]')).forEach(setupImage);
        var first = copy.querySelector('[data-edit]') || (copy.matches('[data-edit]') ? copy : null);
        if (first) { first.focus(); selectAll(first); }
        copy.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        markDirty();
        toast('새 항목을 추가했어요. 내용을 고쳐 주세요.');
      }
    }, '+ 항목 추가');
    container.insertAdjacentElement('afterend', add);
  }
  function selectAll(n) {
    try { var r = document.createRange(); r.selectNodeContents(n); var s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { /* 무시 */ }
  }

  /* ---------------- 사진 교체 ---------------- */
  var fileInput = el('input', { type: 'file', accept: 'image/*', class: 'ed-ui', hidden: '' });
  document.body.appendChild(fileInput);
  var imgTarget = null;
  fileInput.addEventListener('change', function () {
    var f = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!f || !imgTarget) return;
    var target = imgTarget;
    var max = target.classList.contains('hero-img') ? 2000 : 1600;
    toast('사진을 준비하는 중…');
    resizeImage(f, max).then(function (blob) {
      var url = URL.createObjectURL(blob);
      pending[url] = { path: 'images/uploads/' + stamp() + '.jpg', blob: blob, uploaded: false };
      target.removeAttribute('srcset');
      target.src = url;
      markDirty();
      toast('사진을 바꿨어요. [저장]을 눌러야 사이트에 반영돼요.');
    }).catch(function () {
      toast('이 사진은 열 수 없어요. JPG나 PNG 파일로 다시 골라 주세요. (아이폰 HEIC 사진은 JPG로 바꿔 주세요)', true);
    });
  });

  function setupImage(img) {
    var host = img.parentElement;
    host.classList.add('ed-img-host');
    if (host.querySelector(':scope > .ed-imgbtn')) return;
    var b = el('button', {
      type: 'button', class: 'ed-imgbtn ed-ui',
      onclick: function (e) { e.preventDefault(); e.stopPropagation(); imgTarget = img; fileInput.click(); }
    });
    b.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/></svg>사진 바꾸기';
    host.appendChild(b);
  }

  function stamp() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()) + '-' + Math.random().toString(36).slice(2, 6);
  }

  function resizeImage(file, max) {
    function draw(src, w, h) {
      var s = Math.min(1, max / Math.max(w, h));
      var c = document.createElement('canvas');
      c.width = Math.round(w * s); c.height = Math.round(h * s);
      c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
      return new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(new Error('blob')); }, 'image/jpeg', 0.85); });
    }
    if (window.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: 'from-image' }).then(function (bm) { return draw(bm, bm.width, bm.height); });
    }
    return new Promise(function (res, rej) {
      var im = new Image();
      im.onload = function () { draw(im, im.naturalWidth, im.naturalHeight).then(res, rej); };
      im.onerror = rej;
      im.src = URL.createObjectURL(file);
    });
  }

  /* ---------------- 프로젝트 아카이브 편집 ---------------- */
  var P = SITE.PROJECTS || {};
  SITE.onArchiveRender = function (y) {
    var list = document.getElementById('archiveList');
    if (!list || !P[y]) return;
    [].slice.call(list.children).forEach(function (li, i) {
      var spans = li.querySelectorAll('span');
      [0, 1].forEach(function (k) {
        var sp = spans[k];
        if (!sp) return;
        sp.setAttribute('contenteditable', 'true');
        sp.setAttribute('spellcheck', 'false');
        sp.style.outline = '1px dashed rgba(255,106,43,.6)';
        sp.style.outlineOffset = '3px';
        sp.style.minWidth = '60px';
        if (k === 1 && !sp.textContent) sp.setAttribute('data-ph', '발주처');
        sp.addEventListener('input', function () { P[y][i][k] = sp.textContent.trim(); markDirty(); });
      });
      var del = el('button', {
        type: 'button', class: 'ed-del ed-ui', 'aria-label': '이 프로젝트 삭제',
        onclick: function () {
          if (!confirm('이 프로젝트를 목록에서 지울까요?')) return;
          P[y].splice(i, 1);
          markDirty();
          SITE.showYear(y);
        }
      }, '×');
      li.style.position = 'relative';
      li.appendChild(del);
    });
    var tools = document.getElementById('ed-archive-tools');
    if (!tools) {
      tools = el('div', { id: 'ed-archive-tools', class: 'ed-archive-tools ed-ui' });
      list.insertAdjacentElement('afterend', tools);
    }
    tools.innerHTML = '';
    tools.appendChild(el('button', {
      type: 'button', class: 'ed-add',
      onclick: function () {
        var yy = SITE.currentYear();
        P[yy].push(['새 프로젝트 이름', '발주처']);
        markDirty();
        SITE.showYear(yy);
        var last = document.querySelector('#archiveList li:last-child span');
        if (last) { last.focus(); selectAll(last); }
      }
    }, '+ ' + y + '년에 프로젝트 추가'));
  };
  SITE.onYearsRender = function () {
    var years = document.getElementById('years');
    if (!years || years.querySelector('.ed-add')) return;
    years.appendChild(el('button', {
      type: 'button', class: 'ed-add ed-ui',
      onclick: function () {
        var ys = Object.keys(P).map(Number);
        var next = String(ys.length ? Math.max.apply(null, ys) + 1 : new Date().getFullYear());
        var y = prompt('추가할 연도를 입력하세요', next);
        if (!y) return;
        y = String(y).trim();
        if (!/^\d{4}$/.test(y)) { toast('연도는 숫자 4자리로 입력해 주세요.', true); return; }
        if (!P[y]) P[y] = [['새 프로젝트 이름', '발주처']];
        markDirty();
        SITE.renderYears();
        SITE.showYear(y);
      }
    }, '+ 연도 추가'));
  };

  /* ---------------- 저장용 정리 ---------------- */
  var INLINE_OK = { BR: 1, SPAN: 1, SMALL: 1, B: 1, STRONG: 1, EM: 1, I: 1, A: 1 };

  function sanitizeInline(node) {
    [].slice.call(node.childNodes).forEach(function (c) {
      if (c.nodeType === 8) { c.remove(); return; }
      if (c.nodeType !== 1) return;
      sanitizeInline(c);
      if (!INLINE_OK[c.tagName]) {
        // 브라우저가 넣은 <div>, <p>, <font> 등은 풀어서 줄바꿈으로
        var frag = document.createDocumentFragment();
        if ((c.tagName === 'DIV' || c.tagName === 'P') && c.previousSibling) frag.appendChild(document.createElement('br'));
        while (c.firstChild) frag.appendChild(c.firstChild);
        c.replaceWith(frag);
      } else {
        c.removeAttribute('style');
        c.removeAttribute('contenteditable');
        c.removeAttribute('spellcheck');
      }
    });
    // 끝에 남은 빈 <br> 정리
    while (node.lastChild && ((node.lastChild.nodeType === 1 && node.lastChild.tagName === 'BR') || (node.lastChild.nodeType === 3 && !node.lastChild.textContent.trim()))) {
      if (node.childNodes.length === 1 && node.lastChild.nodeType === 3) break;
      node.lastChild.remove();
    }
  }

  function finalSrc(src) { return pending[src] ? pending[src].path : src; }

  function cleanClone(source) {
    var c = source.cloneNode(true);
    [].slice.call(c.querySelectorAll('.ed-ui')).forEach(function (u) { u.remove(); });
    var all = [c].concat([].slice.call(c.querySelectorAll('*')));
    all.forEach(function (n) {
      n.removeAttribute('contenteditable');
      n.removeAttribute('spellcheck');
      if (n.classList) { n.classList.remove('in'); n.classList.remove('ed-img-host'); if (!n.className) n.removeAttribute('class'); }
      if (n.tagName === 'IMG') n.setAttribute('src', finalSrc(n.getAttribute('src')));
    });
    [].slice.call(c.querySelectorAll('[data-edit]')).forEach(sanitizeInline);
    if (c.hasAttribute && c.hasAttribute('data-edit')) sanitizeInline(c);
    return c;
  }

  function linkFix(liveEl, srcEl) {
    var kind = liveEl.getAttribute('data-link');
    if (!kind) return;
    var t = liveEl.textContent.trim();
    if (kind === 'mailto') srcEl.setAttribute('href', 'mailto:' + t);
    if (kind === 'tel') srcEl.setAttribute('href', 'tel:' + t.replace(/[^0-9+]/g, ''));
  }

  function outside(nodes) { return nodes.filter(function (n) { return !n.closest('[data-edit-list]'); }); }
  function q(root, sel) { return [].slice.call(root.querySelectorAll(sel)); }

  function formatProjects() {
    var ys = Object.keys(P).filter(function (y) { return P[y] && P[y].length; }).sort(function (a, b) { return b - a; });
    return '{\n' + ys.map(function (y) {
      return '  ' + JSON.stringify(y) + ': [\n' + P[y].map(function (r) {
        return '    ' + JSON.stringify([String(r[0] || '').trim(), String(r[1] || '').trim()]);
      }).join(',\n') + '\n  ]';
    }).join(',\n') + '\n}';
  }

  function applyEdits(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    // 1) 목록 밖의 글자
    var liveT = outside(q(document, '[data-edit]'));
    var srcT = outside(q(doc, '[data-edit]'));
    if (liveT.length !== srcT.length) throw new Error('STRUCTURE');
    liveT.forEach(function (n, i) {
      srcT[i].innerHTML = cleanClone(n).innerHTML.trim();
      linkFix(n, srcT[i]);
    });
    // 2) 목록 (통째로 교체)
    var liveL = q(document, '[data-edit-list]');
    var srcL = q(doc, '[data-edit-list]');
    if (liveL.length !== srcL.length) throw new Error('STRUCTURE');
    liveL.forEach(function (n, i) {
      var c = cleanClone(n);
      srcL[i].innerHTML = '\n' + [].slice.call(c.children).map(function (ch) { return '        ' + ch.outerHTML; }).join('\n') + '\n      ';
    });
    // 3) 목록 밖의 사진
    var liveI = outside(q(document, 'img[data-edit-img]'));
    var srcI = outside(q(doc, 'img[data-edit-img]'));
    if (liveI.length !== srcI.length) throw new Error('STRUCTURE');
    liveI.forEach(function (n, i) { srcI[i].setAttribute('src', finalSrc(n.getAttribute('src'))); });
    // 4) 프로젝트 아카이브
    var pd = doc.getElementById('projects-data');
    if (pd) pd.textContent = '\n' + formatProjects() + '\n      ';
    return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML + '\n';
  }

  /* ---------------- GitHub 저장 ---------------- */
  function api(path, opts) {
    opts = opts || {};
    return fetch('https://api.github.com/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo) + path, {
      method: opts.method || 'GET',
      headers: {
        'Authorization': 'Bearer ' + cfg.token,
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json'
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      cache: 'no-store'
    }).then(function (r) {
      if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
      return r.json();
    });
  }
  function b64ToText(b64) {
    var bin = atob(b64.replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  }
  function blobToB64(blob) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(String(fr.result).split(',')[1]); };
      fr.onerror = rej;
      fr.readAsDataURL(blob);
    });
  }

  function save(retry) {
    if (saving) return;
    if (stale) { toast('최근 저장 내용이 반영되는 중이에요. 1~2분 뒤 새로고침한 다음 고쳐 주세요.', true); return; }
    if (!cfg.token || !cfg.owner || !cfg.repo) { openSettings(function () { save(); }); return; }
    saving = true;
    setBusy(true);
    toast('저장하는 중… 창을 닫지 마세요.', false, 60000);
    var br = encodeURIComponent(cfg.branch);
    var headSha, newHtml, entries = [];
    api('/git/ref/heads/' + br)
      .then(function (ref) {
        headSha = ref.object.sha;
        return api('/contents/index.html?ref=' + headSha);
      })
      .then(function (file) {
        newHtml = applyEdits(b64ToText(file.content));
        var ups = Object.keys(pending).filter(function (k) { return !pending[k].uploaded && usedInPage(k); });
        return ups.reduce(function (pr, k) {
          return pr.then(function () {
            return blobToB64(pending[k].blob)
              .then(function (b64) { return api('/git/blobs', { method: 'POST', body: { content: b64, encoding: 'base64' } }); })
              .then(function (b) { entries.push({ path: pending[k].path, mode: '100644', type: 'blob', sha: b.sha, _k: k }); });
          });
        }, Promise.resolve());
      })
      .then(function () { return api('/git/blobs', { method: 'POST', body: { content: newHtml, encoding: 'utf-8' } }); })
      .then(function (b) {
        entries.push({ path: 'index.html', mode: '100644', type: 'blob', sha: b.sha });
        return api('/git/commits/' + headSha);
      })
      .then(function (c) {
        return api('/git/trees', { method: 'POST', body: { base_tree: c.tree.sha, tree: entries.map(function (e) { return { path: e.path, mode: e.mode, type: e.type, sha: e.sha }; }) } });
      })
      .then(function (t) {
        return api('/git/commits', { method: 'POST', body: { message: '홈페이지 수정 (편집 모드)', tree: t.sha, parents: [headSha] } });
      })
      .then(function (c) { return api('/git/refs/heads/' + br, { method: 'PATCH', body: { sha: c.sha } }); })
      .then(function () {
        entries.forEach(function (e) { if (e._k) pending[e._k].uploaded = true; });
        saving = false; setBusy(false);
        markClean('저장 완료 · 1~2분 뒤 사이트에 반영돼요');
        toast('저장했어요. 1~2분 뒤 실제 사이트에 반영됩니다.', false, 6000);
      })
      .catch(function (err) {
        saving = false; setBusy(false);
        if ((err.status === 409 || err.status === 422) && !retry) { save(true); return; }
        toast(errorText(err), true);
        if (err.status === 401 || err.status === 403 || err.status === 404) openSettings(function () { save(); });
      });
  }
  function usedInPage(blobUrl) {
    return q(document, 'img').some(function (i) { return i.getAttribute('src') === blobUrl; });
  }
  function errorText(err) {
    if (err.message === 'STRUCTURE') return '저장소의 index.html 구조가 화면과 달라서 저장하지 못했어요. 페이지를 새로고침한 뒤 다시 고쳐 주세요.';
    if (err.status === 401) return '토큰이 맞지 않거나 기간이 끝났어요. [설정]에서 새 토큰을 넣어 주세요.';
    if (err.status === 403) return '토큰에 저장 권한이 없어요. 토큰 권한에서 Contents를 "Read and write"로 해 주세요.';
    if (err.status === 404) return '저장소를 찾을 수 없어요. GitHub 아이디, 저장소 이름, 토큰이 이 저장소를 허용하는지 확인해 주세요.';
    if (!err.status) return '인터넷 연결을 확인해 주세요. (저장소에 연결하지 못했어요)';
    return '저장하지 못했어요 (' + err.message + '). 잠시 뒤 다시 눌러 주세요.';
  }

  /* ---------------- 설정 창 ---------------- */
  function openSettings(after) {
    var old = document.querySelector('.ed-modal');
    if (old) old.remove();
    var wrap = el('div', { class: 'ed-modal ed-ui', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ed-set-title' });
    var f = el('form');
    f.innerHTML =
      '<h2 id="ed-set-title">저장소 연결 (처음 한 번만)</h2>' +
      '<p>수정한 내용은 GitHub 저장소에 저장되고, 1~2분 뒤 사이트에 자동 반영됩니다.</p>' +
      '<label>GitHub 아이디<input name="owner" autocomplete="username" required></label>' +
      '<label>저장소 이름<input name="repo" required placeholder="예: mrhongun-site"></label>' +
      '<label>브랜치<input name="branch" required></label>' +
      '<label>토큰<input name="token" type="password" autocomplete="off" required placeholder="github_pat_로 시작"></label>' +
      '<p>토큰 만들기: <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub 토큰 페이지</a> → 이 저장소만 선택 → Contents 권한 "Read and write". 토큰은 이 컴퓨터의 브라우저에만 저장됩니다. 공용 컴퓨터라면 다 쓴 뒤 [연결 해제]를 눌러 주세요.</p>' +
      '<div class="row"><button type="button" class="danger" data-act="forget">연결 해제</button><button type="button" data-act="cancel">취소</button><button type="submit" class="primary">연결하기</button></div>';
    f.owner.value = cfg.owner; f.repo.value = cfg.repo; f.branch.value = cfg.branch || 'main'; f.token.value = cfg.token;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      cfg.owner = f.owner.value.trim(); cfg.repo = f.repo.value.trim(); cfg.branch = f.branch.value.trim() || 'main'; cfg.token = f.token.value.trim();
      saveCfg();
      wrap.remove();
      api('').then(function () { toast('저장소에 연결했어요.'); if (after) after(); })
        .catch(function (err) { toast(errorText(err), true); });
    });
    f.addEventListener('click', function (e) {
      var act = e.target.getAttribute && e.target.getAttribute('data-act');
      if (act === 'cancel') wrap.remove();
      if (act === 'forget') {
        cfg.token = ''; saveCfg();
        try { localStorage.removeItem(CFG_KEY); } catch (er) { /* 무시 */ }
        wrap.remove();
        toast('이 컴퓨터에서 연결을 해제했어요.');
      }
    });
    wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape') wrap.remove(); });
    wrap.appendChild(f);
    document.body.appendChild(wrap);
    (cfg.owner ? (cfg.token ? f.owner : f.token) : f.owner).focus();
  }

  /* ---------------- 편집 막대 ---------------- */
  var bar, saveBtn;
  function setBusy(b) { if (saveBtn) { saveBtn.disabled = b || stale; saveBtn.textContent = b ? '저장 중…' : '저장'; } }
  function buildBar() {
    bar = el('div', { class: 'ed-bar ed-ui', role: 'toolbar', 'aria-label': '편집 도구' });
    bar.appendChild(el('span', { class: 'ed-state' }, '편집 모드 · 점선 글자를 클릭해 고치세요'));
    saveBtn = el('button', { type: 'button', class: 'primary', onclick: function () { save(); } }, '저장');
    bar.appendChild(saveBtn);
    bar.appendChild(el('button', { type: 'button', onclick: function () { openSettings(); } }, '설정'));
    bar.appendChild(el('button', {
      type: 'button',
      onclick: function () {
        if (dirty && !confirm('저장하지 않은 수정이 있어요. 그래도 끝낼까요?')) return;
        dirty = false;
        location.href = location.pathname;
      }
    }, '끝내기'));
    document.body.appendChild(bar);
  }

  window.addEventListener('beforeunload', function (e) {
    if (dirty) { e.preventDefault(); e.returnValue = ''; }
  });
  // Ctrl/Cmd + S 로 저장
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) { e.preventDefault(); save(); }
  });

  /* ---------------- 최신 내용인지 확인 ----------------
     저장 직후 새로고침하면 브라우저/서버에 예전 페이지가 남아 있을 수 있습니다.
     예전 페이지에서 고쳐 저장하면 방금 저장한 내용이 되돌아가므로, 이때는 저장을 막습니다. */
  function norm(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }
  function fmtProjects(obj) {
    return JSON.stringify(Object.keys(obj).filter(function (y) { return obj[y] && obj[y].length; }).sort().map(function (y) { return [y, obj[y]]; }));
  }
  function signature(root, projects) {
    return JSON.stringify({
      t: outside(q(root, '[data-edit]')).map(function (n) { return norm(n.textContent); }),
      l: q(root, '[data-edit-list]').map(function (n) {
        var c = root === document ? cleanClone(n) : n;
        return norm(c.textContent) + '|' + q(c, 'img').map(function (i) { return i.getAttribute('src'); }).join(',');
      }),
      i: outside(q(root, 'img[data-edit-img]')).map(function (n) { return n.getAttribute('src'); }),
      p: fmtProjects(projects)
    });
  }
  var stale = false;
  function checkFresh(liveSig) {
    if (!cfg.token || !cfg.owner || !cfg.repo) return;
    api('/contents/index.html?ref=' + encodeURIComponent(cfg.branch))
      .then(function (file) {
        var doc = new DOMParser().parseFromString(b64ToText(file.content), 'text/html');
        var pj = {};
        try { pj = JSON.parse(doc.getElementById('projects-data').textContent); } catch (e) { pj = {}; }
        if (signature(doc, pj) !== liveSig) {
          stale = true;
          if (saveBtn) saveBtn.disabled = true;
          var s = document.querySelector('.ed-state');
          if (s) s.innerHTML = '<b>방금 저장한 내용이 아직 반영 중이에요</b>';
          toast('최근에 저장한 내용이 아직 사이트에 반영되는 중이에요. 1~2분 뒤 새로고침(Ctrl+Shift+R)한 다음 고쳐 주세요. 지금 고치면 방금 저장한 내용이 되돌아갈 수 있어 저장을 잠시 막아 두었어요.', true, 600000);
        }
      })
      .catch(function () { /* 확인 실패 시에는 저장할 때 다시 오류로 알려 줌 */ });
  }

  /* ---------------- 시작 ---------------- */
  var initialSig = signature(document, P);
  document.body.classList.add('editing');
  q(document, '.reveal').forEach(function (n) { n.classList.add('in'); });
  makeEditable(document.body);
  q(document, '[data-edit-list]').forEach(setupList);
  q(document, 'img[data-edit-img]').forEach(setupImage);
  if (SITE.renderYears) { SITE.onYearsRender(); }
  if (SITE.currentYear && SITE.currentYear()) SITE.onArchiveRender(SITE.currentYear());
  buildBar();
  checkFresh(initialSig);
  if (!cfg.token || !cfg.owner || !cfg.repo) {
    toast('편집 모드예요. 고친 뒤 [저장]을 누르면 처음 한 번 저장소 연결을 물어봐요.', false, 7000);
  } else {
    toast('편집 모드예요. 점선 글자를 클릭해 고치고, [저장]을 누르세요.', false, 5000);
  }
})();

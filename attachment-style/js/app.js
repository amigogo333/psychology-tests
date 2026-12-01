/*
 * 介面：說明頁 → 作答（每頁 6 題）→ 結果。
 * 所有計算都在瀏覽器裡完成，不會送出任何資料。
 */
(function () {
  'use strict';

  var D = window.ATTACHMENT_DATA;
  var S = window.AttachmentScoring;

  var app = document.getElementById('app');
  var supportEl = document.getElementById('support');

  var PER_PAGE = 6;
  var STORE_KEY = 'attachment-quiz-v1';
  var PILOT = /[?&]pilot=1(&|$)/.test(window.location.search);
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var state = { screen: 'intro', page: 0, order: [], answers: {} };

  /* ---------- 小工具 ---------- */

  function append(el, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) {
      child.forEach(function (c) { append(el, c); });
    } else if (child.nodeType) {
      el.appendChild(child);
    } else {
      el.appendChild(document.createTextNode(String(child)));
    }
  }

  /* h('div', { class: 'x', onclick: fn }, 子節點...)。文字一律用文字節點，不用 innerHTML。 */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === false || v === null || v === undefined) return;
        if (k === 'class') el.className = v;
        else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (v === true) el.setAttribute(k, '');
        else el.setAttribute(k, v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }

  function svgEl(name, attrs, text) {
    var el = document.createElementNS(SVG_NS, name);
    if (attrs) Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function clear(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function answeredCount() {
    return D.items.filter(function (it) { return S.isValidAnswer(state.answers[it.id], D.scale); }).length;
  }

  function itemById(id) {
    for (var i = 0; i < D.items.length; i++) if (D.items[i].id === id) return D.items[i];
    return null;
  }

  /* ---------- 暫存（只存在這個分頁的 sessionStorage，關掉分頁就消失） ---------- */

  function save() {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ page: state.page, order: state.order, answers: state.answers }));
    } catch (e) { /* 無痕模式等情況下可能不能存，忽略 */ }
  }

  function clearSaved() {
    try { sessionStorage.removeItem(STORE_KEY); } catch (e) { /* 忽略 */ }
  }

  function loadSaved() {
    try {
      var raw = sessionStorage.getItem(STORE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      var ids = D.items.map(function (it) { return it.id; });
      if (!Array.isArray(s.order) || s.order.length !== ids.length) return;
      var okOrder = s.order.every(function (id) { return ids.indexOf(id) !== -1; }) &&
        new Set(s.order).size === ids.length;
      if (!okOrder) return;
      var answers = {};
      ids.forEach(function (id) {
        if (s.answers && S.isValidAnswer(s.answers[id], D.scale)) answers[id] = s.answers[id];
      });
      state.order = s.order;
      state.answers = answers;
      var maxPage = Math.ceil(ids.length / PER_PAGE) - 1;
      state.page = Math.min(Math.max(parseInt(s.page, 10) || 0, 0), maxPage);
    } catch (e) { /* 資料壞掉就當作沒有暫存 */ }
  }

  function resetAll() {
    clearSaved();
    state = { screen: 'intro', page: 0, order: [], answers: {} };
  }

  /* ---------- 畫面切換 ---------- */

  function go(screen, page) {
    state.screen = screen;
    if (typeof page === 'number') state.page = page;
    save();
    render();
    var target = app.querySelector('[data-focus]');
    if (target) target.focus({ preventScroll: true });
    try { window.scrollTo(0, 0); } catch (e) { /* 忽略 */ }
  }

  function render() {
    clear(app);
    app.className = state.screen === 'result' ? 'is-result' : '';
    if (state.screen === 'quiz') {
      app.appendChild(renderQuiz());
      updateStatus();
    } else if (state.screen === 'result') {
      app.appendChild(renderResult());
    } else {
      app.appendChild(renderIntro());
    }
  }

  /* ---------- 說明頁 ---------- */

  function distancePair(gap) {
    return h('span', { class: 'pair', style: '--gap:' + gap }, h('i'), h('b'), h('i'));
  }

  function renderIntro() {
    var resuming = answeredCount() > 0;

    var actions = h('div', { class: 'actions' },
      h('button', {
        type: 'button', class: 'btn btn-primary',
        onclick: function () {
          if (!state.order.length) state.order = shuffle(D.items.map(function (it) { return it.id; }));
          go('quiz');
        }
      }, resuming ? '繼續作答' : '開始作答'),
      resuming ? h('button', {
        type: 'button', class: 'btn btn-quiet',
        onclick: function () { resetAll(); render(); }
      }, '重新開始') : null
    );

    return h('section', { class: 'intro' },
      h('h1', { tabindex: '-1', 'data-focus': true }, '你和親近的人，', h('br'), '習慣站在多遠的地方？'),
      h('p', { class: 'lead' }, '24 題，約 5 分鐘。看看你在親近的關係裡，是比較容易擔心被拋下，還是比較想保持距離。'),
      h('div', { class: 'pairs', 'aria-hidden': 'true' }, distancePair('1.25rem'), distancePair('4.5rem'), distancePair('9rem')),
      actions,
      h('ul', { class: 'notes' },
        h('li', null, '想著你和家人、朋友、伴侶等親近的人，平常相處的情形。沒有對錯，請照現在真實的感受作答。'),
        h('li', null, '這不是診斷，也不能預測你的關係。結果只是幫你多了解自己。'),
        h('li', null, '你的答案只會在這個瀏覽器裡計算，不會上傳。')
      )
    );
  }

  /* ---------- 作答頁 ---------- */

  function question(item, number) {
    var name = 'q-' + item.id;
    var opts = [];
    for (var v = D.scale.min; v <= D.scale.max; v++) {
      (function (value) {
        var input = h('input', {
          type: 'radio', name: name, value: String(value),
          'aria-label': value + '，' + D.scale.labels[value - D.scale.min],
          checked: state.answers[item.id] === value,
          onchange: function () { onAnswer(item.id, value); }
        });
        opts.push(h('label', { class: 'opt' }, input, h('span', { class: 'dot' })));
      })(v);
    }
    var first = D.scale.labels[0];
    var last = D.scale.labels[D.scale.labels.length - 1];
    return h('fieldset', { class: 'q', id: 'q-' + item.id, 'data-id': item.id },
      h('legend', null, h('span', { class: 'num' }, '第 ' + number + ' 題'), item.text),
      h('div', { class: 'rail' }, opts),
      h('div', { class: 'rail-labels' }, h('span', null, first), h('span', null, last))
    );
  }

  function updateStatus() {
    var total = D.items.length;
    var n = answeredCount();
    var count = document.getElementById('count');
    var fill = document.getElementById('barfill');
    if (count) count.textContent = '已回答 ' + n + ' / ' + total + ' 題';
    if (fill) fill.style.width = (n / total * 100) + '%';
  }

  function onAnswer(id, value) {
    state.answers[id] = value;
    save();
    updateStatus();
    var fs = document.getElementById('q-' + id);
    if (fs) fs.classList.remove('missing');
    var err = document.getElementById('err');
    if (err) err.textContent = '';
  }

  function renderQuiz() {
    var total = D.items.length;
    var pages = Math.ceil(total / PER_PAGE);
    var start = state.page * PER_PAGE;
    var ids = state.order.slice(start, start + PER_PAGE);
    var isLast = state.page === pages - 1;

    var qs = ids.map(function (id, i) { return question(itemById(id), start + i + 1); });

    function next() {
      var missing = ids.filter(function (id) { return !S.isValidAnswer(state.answers[id], D.scale); });
      var err = document.getElementById('err');
      if (missing.length) {
        ids.forEach(function (id) {
          var fs = document.getElementById('q-' + id);
          if (fs) fs.classList.toggle('missing', missing.indexOf(id) !== -1);
        });
        err.textContent = '這一頁還有 ' + missing.length + ' 題沒回答。請補完再繼續。';
        var firstMissing = document.getElementById('q-' + missing[0]);
        if (firstMissing) {
          try { firstMissing.scrollIntoView({ block: 'center' }); } catch (e) { /* 忽略 */ }
          var input = firstMissing.querySelector('input');
          if (input) input.focus({ preventScroll: true });
        }
        return;
      }
      if (isLast) go('result');
      else go('quiz', state.page + 1);
    }

    return h('section', { class: 'quiz' },
      h('div', { class: 'status' },
        h('span', { id: 'count', role: 'status' }),
        h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { id: 'barfill' }))
      ),
      h('h1', { class: 'page-title', tabindex: '-1', 'data-focus': true }, '第 ' + (state.page + 1) + ' 頁，共 ' + pages + ' 頁'),
      h('p', { class: 'hint' }, '想著你和親近的人平常相處的情形，選出你有多同意。'),
      qs,
      h('p', { class: 'error', id: 'err', role: 'alert' }),
      h('div', { class: 'actions' },
        state.page > 0 ? h('button', {
          type: 'button', class: 'btn btn-quiet',
          onclick: function () { go('quiz', state.page - 1); }
        }, '上一頁') : null,
        h('button', { type: 'button', class: 'btn btn-primary', onclick: next }, isLast ? '看結果' : '下一頁')
      )
    );
  }

  /* ---------- 結果頁 ---------- */

  function fmt(n) { return n.toFixed(1); }

  function buildChart(r, c) {
    var W = 560, H = 480, pl = 58, pr = 20, pt = 20, pb = 64;
    var pw = W - pl - pr, ph = H - pt - pb;
    var min = D.scale.min, max = D.scale.max, span = max - min;
    var right = pl + pw, bottom = pt + ph;

    function X(v) { return pl + (v - min) / span * pw; }
    function Y(v) { return pt + (max - v) / span * ph; }

    var cx = X(D.cut.avo), cy = Y(D.cut.anx);
    var name = D.types[c.type].name;

    var svg = svgEl('svg', {
      viewBox: '0 0 ' + W + ' ' + H, class: 'chart', role: 'img',
      'aria-label': '座標圖。橫軸是逃避，縱軸是焦慮。你的位置是逃避 ' + fmt(r.avo) + '、焦慮 ' + fmt(r.anx) + '，在「' + name + '」的區域。'
    });

    var quads = [
      { key: 'preoccupied', x: pl, y: pt, w: cx - pl, h: cy - pt, tx: pl + 14, ty: pt + 34, anchor: 'start' },
      { key: 'fearful', x: cx, y: pt, w: right - cx, h: cy - pt, tx: right - 14, ty: pt + 34, anchor: 'end' },
      { key: 'secure', x: pl, y: cy, w: cx - pl, h: bottom - cy, tx: pl + 14, ty: bottom - 18, anchor: 'start' },
      { key: 'dismissing', x: cx, y: cy, w: right - cx, h: bottom - cy, tx: right - 14, ty: bottom - 18, anchor: 'end' }
    ];

    quads.forEach(function (q) {
      var role = q.key === c.type ? ' on' : (c.alternates.indexOf(q.key) !== -1 ? ' alt' : '');
      svg.appendChild(svgEl('rect', { x: q.x, y: q.y, width: q.w, height: q.h, class: 'quad q-' + q.key + role }));
    });

    /* 邊界區：切分點前後 band 的範圍 */
    var bx0 = X(Math.max(min, D.cut.avo - D.band)), bx1 = X(Math.min(max, D.cut.avo + D.band));
    var by0 = Y(Math.min(max, D.cut.anx + D.band)), by1 = Y(Math.max(min, D.cut.anx - D.band));
    svg.appendChild(svgEl('rect', { x: bx0, y: pt, width: bx1 - bx0, height: ph, class: 'band' }));
    svg.appendChild(svgEl('rect', { x: pl, y: by0, width: pw, height: by1 - by0, class: 'band' }));

    svg.appendChild(svgEl('line', { x1: cx, y1: pt, x2: cx, y2: bottom, class: 'cut' }));
    svg.appendChild(svgEl('line', { x1: pl, y1: cy, x2: right, y2: cy, class: 'cut' }));
    svg.appendChild(svgEl('rect', { x: pl, y: pt, width: pw, height: ph, class: 'frame' }));

    quads.forEach(function (q) {
      var role = q.key === c.type ? ' on' : (c.alternates.indexOf(q.key) !== -1 ? ' alt' : '');
      svg.appendChild(svgEl('text', { x: q.tx, y: q.ty, 'text-anchor': q.anchor, class: 'qname' + role }, D.types[q.key].name));
    });

    for (var v = min; v <= max; v++) {
      svg.appendChild(svgEl('text', { x: X(v), y: bottom + 20, 'text-anchor': 'middle', class: 'tick' }, String(v)));
      svg.appendChild(svgEl('text', { x: pl - 10, y: Y(v) + 4, 'text-anchor': 'end', class: 'tick' }, String(v)));
    }

    svg.appendChild(svgEl('text', { x: pl + pw / 2, y: H - 12, 'text-anchor': 'middle', class: 'axis' }, '逃避：對親近與依賴他人的不自在（低到高）'));
    svg.appendChild(svgEl('text', {
      x: 14, y: pt + ph / 2, 'text-anchor': 'middle', class: 'axis',
      transform: 'rotate(-90 14 ' + (pt + ph / 2) + ')'
    }, '焦慮：擔心被拋下、需要確認（低到高）'));

    /* 圓點從正中間移動到你的位置，這是整個網站唯一的動畫 */
    var you = svgEl('g', { class: 'you' });
    you.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 12 }));
    you.appendChild(svgEl('text', { x: 0, y: 4.5, 'text-anchor': 'middle' }, '你'));
    svg.appendChild(you);

    var tx = X(r.avo), ty = Y(r.anx);
    function place(x, y) { you.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }

    if (REDUCED) {
      place(tx, ty);
    } else {
      you.style.transition = 'none';
      place(X(4), Y(4));
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          you.style.transition = 'transform 1100ms cubic-bezier(.2,.75,.2,1)';
          place(tx, ty);
        });
      });
    }
    return svg;
  }

  function ruler(label, desc, score, cut) {
    var p = S.toPercent(score, D.scale);
    var cp = S.toPercent(cut, D.scale);
    var high = score >= cut;
    return h('div', { class: 'ruler' },
      h('div', { class: 'ruler-head' },
        h('span', { class: 'ruler-label' }, label),
        h('span', { class: 'ruler-val' }, fmt(score), h('small', null, ' / 7'))
      ),
      h('div', {
        class: 'track', role: 'img',
        'aria-label': label + '分數 ' + fmt(score) + '，切分點 ' + cut.toFixed(2)
      },
        h('i', { class: 'cut-tick', style: 'left:' + cp + '%' }),
        h('b', { class: 'pin', style: 'left:' + p + '%' })
      ),
      h('p', { class: 'ruler-note' }, desc + ' ' + (high ? '你的分數比切分點（' + cut.toFixed(2) + '）高。' : '你的分數比切分點（' + cut.toFixed(2) + '）低。'))
    );
  }

  function list(items) {
    return h('ul', null, items.map(function (t) { return h('li', null, t); }));
  }

  function typeBlock(key) {
    var t = D.types[key];
    return h('section', { class: 'type t-' + key },
      h('h2', null, t.name, h('span', { class: 'type-en' }, t.en)),
      h('p', { class: 'tagline' }, t.tagline),
      h('dl', null,
        h('dt', null, '核心信念'), h('dd', null, '「' + t.belief + '」'),
        h('dt', null, '面對壓力時'), h('dd', null, t.regulation),
        h('dt', null, '在關係裡可能的樣子'), h('dd', null, list(t.relationships)),
        h('dt', null, '可能的優勢'), h('dd', null, t.strengths),
        h('dt', null, '可能的挑戰'), h('dd', null, t.challenges),
        h('dt', null, '可以試試看的小練習'),
        h('dd', null, list(t.tips), h('p', { class: 'small' }, '這些只是生活裡的小提醒，不是治療建議。'))
      )
    );
  }

  function supportBlock() {
    var schoolLine = D.school && D.school.name
      ? h('p', null, '你的學校：', D.school.name, D.school.contact ? '（' + D.school.contact + '）' : '')
      : h('p', null, '你的學校的輔導或諮商中心，通常提供學生免費的談話服務。');
    return h('section', { class: 'support-block' },
      h('h2', null, '需要有人聊聊'),
      h('p', null, '如果這些結果讓你有些不舒服，或你最近關係上的事讓你很辛苦，不用一個人撐著。'),
      schoolLine,
      h('ul', { class: 'hotlines' }, D.hotlines.map(function (l) {
        return h('li', null, h('strong', null, l.tel), ' ', l.name, '：', l.note);
      }))
    );
  }

  function pilotBlock(r, c) {
    var header = D.items.map(function (it) { return it.id; }).concat(['anx', 'avo', 'type']).join(',');
    var row = D.items.map(function (it) { return state.answers[it.id]; }).concat([r.anx.toFixed(3), r.avo.toFixed(3), c.type]).join(',');
    var area = h('textarea', { readonly: true, rows: '4', 'aria-label': '原始作答資料（CSV）' }, header + '\n' + row);
    return h('section', { class: 'pilot' },
      h('h2', null, '試測資料（只在網址加上 ?pilot=1 時才會看到）'),
      h('p', { class: 'small' }, '這是你剛才的原始作答，未反向計分，欄位順序固定。如果你願意協助試測，可以把這兩行貼給負責人。不貼就不會有任何資料被送出。'),
      area,
      h('button', {
        type: 'button', class: 'btn btn-quiet',
        onclick: function () {
          area.select();
          try {
            if (navigator.clipboard) navigator.clipboard.writeText(area.value);
            else document.execCommand('copy');
          } catch (e) { /* 忽略 */ }
        }
      }, '複製')
    );
  }

  function renderResult() {
    var r;
    try {
      r = S.scoreAnswers(D.items, state.answers, D.scale);
    } catch (e) {
      /* 有題目沒答：退回作答頁 */
      state.screen = 'quiz';
      state.page = 0;
      return renderQuiz();
    }
    var c = S.classify(r.anx, r.avo, D.cut, D.band);
    var primary = D.types[c.type];

    var head;
    if (!c.borderline) {
      head = [
        h('h1', { tabindex: '-1', 'data-focus': true, class: 'result-title' },
          '你現在較接近', h('span', { class: 'type-name t-' + c.type }, primary.name)),
        h('p', { class: 'lead' }, primary.tagline)
      ];
    } else {
      var altNames = c.alternates.map(function (k) { return '「' + D.types[k].name + '」'; }).join('和');
      head = [
        h('h1', { tabindex: '-1', 'data-focus': true, class: 'result-title' }, '你落在兩種傾向之間'),
        h('p', { class: 'lead' },
          '目前最接近「' + primary.name + '」，但也很接近' + altNames + '。下面的說明都可以參考。')
      ];
    }

    var chart = h('figure', { class: 'chart-wrap' },
      buildChart(r, c),
      h('figcaption', null, '圓點是你的位置。虛線是切分點，淡黃色的帶狀區域是邊界區，落在裡面代表結果容易換邊。')
    );

    var rulers = h('div', { class: 'rulers' },
      ruler('焦慮', '擔心被拋下、需要對方確認。', r.anx, D.cut.anx),
      ruler('逃避', '對親近與依賴他人感到不自在。', r.avo, D.cut.avo)
    );

    var types = [typeBlock(c.type)].concat(c.alternates.map(typeBlock));

    var howToRead = h('section', { class: 'how' },
      h('h2', null, '怎麼讀這個結果'),
      list([
        '這是你「現在」對親近的人的傾向，不是一輩子的標籤。研究發現依戀傾向有中等程度的穩定性，也會隨著關係經驗改變。',
        '分類是用兩個分數和切分點決定的。離切分點很近的人，換一天作答，結果可能換邊，所以請把分數和位置當作重點，類型名稱只是方便稱呼。',
        '你對家人、朋友、伴侶的傾向，可能彼此不同。',
        '這四種傾向都是人在不同經驗裡形成的調節方式，沒有好壞之分。',
        '這不是心理診斷，也不能取代專業的評估。'
      ])
    );

    var about = h('details', { class: 'about' },
      h('summary', null, '關於這個測驗'),
      h('p', null, '這個測驗根據成人依戀理論的兩個向度（焦慮與逃避）設計，四種類型是這兩個向度交叉出的四個象限。'),
      h('p', null, '題目是依照兩個向度的定義自行編寫，不是 ECR-R 或其他已驗證量表的原題，所以它是啟發式的簡易測驗，不是經過驗證的心理量表。切分點暫時採用 ECR-R 公開線上樣本的平均（焦慮 3.56、逃避 2.92），尚未用本站的使用者資料校正。'),
      h('p', null, '主要參考：'),
      h('ul', null, D.references.map(function (ref) {
        return h('li', null, h('a', { href: ref.url, target: '_blank', rel: 'noopener noreferrer' }, ref.text));
      }))
    );

    var actions = h('div', { class: 'actions no-print' },
      h('button', { type: 'button', class: 'btn btn-primary', onclick: function () { resetAll(); go('intro'); } }, '重新測驗'),
      h('button', { type: 'button', class: 'btn btn-quiet', onclick: function () { window.print(); } }, '列印這頁')
    );

    return h('section', { class: 'result' },
      head, chart, rulers, types, howToRead, supportBlock(), PILOT ? pilotBlock(r, c) : null, about, actions
    );
  }

  /* ---------- 頁尾的支持資訊（每一頁都有） ---------- */

  function renderSupport() {
    if (!supportEl) return;
    var first = D.hotlines[0];
    supportEl.appendChild(h('p', null,
      '需要有人聊聊：', first.name, ' ', h('strong', null, first.tel), '（', first.note, '）。',
      D.hotlines.slice(1).map(function (l) { return [' ', l.name, ' ', h('strong', null, l.tel), '。']; })
    ));
  }

  /* ---------- 開始 ---------- */

  loadSaved();
  renderSupport();
  render();
})();

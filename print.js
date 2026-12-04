/* طباعة عائلة من شجرة عشائر الحمودي: النسب صعوداً في خط واحد، والذرية تحته شجرةً، على ورقة A4 أفقية
   الحاسوب: نافذة الطباعة. الهاتف: ملف PDF جاهز يُفتح أو يُشارك، ومنه يُطبع أو يُحفظ. */
(function () {
  var BOX_H = 34, ROW = 66, GAP = 14, PAD = 10, IND = 14, SH = BOX_H + 8;
  var FONT = 'Almarai, Tahoma, sans-serif';
  var JSPDF = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  var CSS = '#ftPrint{display:none}'
    + '@media print{@page{size:A4 landscape;margin:8mm}'
    + 'html,body{background:#fff!important;margin:0!important;height:auto!important;overflow:visible!important}'
    + 'body>*:not(#ftPrint){display:none!important}'
    + '#ftPrint{display:flex!important;flex-direction:column;width:281mm;height:193mm;direction:rtl;font-family:' + FONT + ';color:#201e1d}'
    + '#ftPrint .hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.2pt solid #c67139;padding-bottom:1.5mm;margin-bottom:2mm}'
    + '#ftPrint .hd b{font-size:15pt}#ftPrint .hd span{font-size:9pt;color:#645c50}'
    + '#ftPrint .bd{flex:1;min-height:0}#ftPrint svg{width:100%;height:100%;display:block}'
    + '#ftPrint .ft{font-size:8pt;color:#645c50;border-top:.8pt solid #dcd3c4;padding-top:1mm;margin-top:1.5mm}}'
    + '#ftMsg{position:fixed;inset:0;z-index:99;background:rgba(32,30,29,.55);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:' + FONT + '}'
    + '#ftMsg>div{background:#f9f4ed;border-radius:22px;padding:20px;max-width:420px;width:100%;display:flex;flex-direction:column;gap:12px;text-align:center;font-size:17px;color:#201e1d}'
    + '#ftMsg a,#ftMsg button{display:block;min-height:52px;line-height:52px;border-radius:18px;border:0;font-family:' + FONT + ';font-size:18px;font-weight:800;text-decoration:none;cursor:pointer}'
    + '#ftMsg a{background:#c67139;color:#fff2eb}#ftMsg button{background:#ebddc5;color:#474238}';

  function label(n, i) { return i === 0 && /^عشائر الحمودي$/.test(n) ? 'حمودي' : n; }
  var cv = document.createElement('canvas').getContext('2d');
  function tw(t, bold) { cv.font = (bold ? '800 ' : '700 ') + '15px ' + FONT; return cv.measureText(t).width; }
  function css() { if (!document.getElementById('ftPrintCss')) { var st = document.createElement('style'); st.id = 'ftPrintCss'; st.textContent = CSS; document.head.appendChild(st); } }
  var isPhone = function () { try { return matchMedia('(pointer:coarse)').matches || innerWidth < 820; } catch (e) { return innerWidth < 820; } };

  // تحميل مكتبة PDF مسبقاً على الهاتف حتى يعمل الزر فوراً عند الضغط
  function loadPdfLib(cb) {
    if (window.jspdf) { if (cb) cb(); return; }
    var s = document.getElementById('ftJsPdf');
    if (!s) { s = document.createElement('script'); s.id = 'ftJsPdf'; s.src = JSPDF; document.head.appendChild(s); }
    if (cb) s.addEventListener('load', cb);
  }
  if (isPhone()) { var pre = function () { loadPdfLib(); }; if (document.readyState === 'complete') setTimeout(pre, 1500); else addEventListener('load', function () { setTimeout(pre, 1500); }); }

  // التخطيط: صناديق وخطوط بإحداثيات
  function layout(chain, node) {
    var anc = chain.map(label);
    var maxW = tw(node.name, true);
    (function m(n) { (n.kids || []).forEach(function (k) { maxW = Math.max(maxW, tw(k.name)); m(k); }); })(node);
    anc.forEach(function (a) { maxW = Math.max(maxW, tw(a)); });
    var BW = Math.ceil(maxW) + 26, SLOT = BW + IND + GAP;
    var items = [], leaf = 0;
    (function lay(n, d) {
      var it = { n: n, d: d, kids: [], stack: [] }; items.push(it);
      var ks = n.kids || [];
      if (!ks.length) it.x = leaf++ * SLOT;
      else if (ks.length > 1 && ks.every(function (k) { return !(k.kids || []).length; })) { it.x = leaf++ * SLOT; ks.forEach(function (k) { it.stack.push(k); }); }
      else { ks.forEach(function (k) { it.kids.push(lay(k, d + 1)); }); it.x = (it.kids[0].x + it.kids[it.kids.length - 1].x) / 2; }
      return it;
    })(node, 0);
    var width = Math.max(leaf, 1) * SLOT - GAP;
    items.forEach(function (it) { it.x = width - BW - it.x; });
    var top = anc.length * ROW, root = items[0], H = 0;
    items.forEach(function (it) { var b = top + it.d * ROW + BOX_H + (it.stack.length ? (ROW - BOX_H) / 2 + it.stack.length * SH : 0); if (b > H) H = b; });
    var boxes = [], lines = [], cx = root.x + BW / 2;
    anc.forEach(function (a, i) { var y = i * ROW; boxes.push([root.x, y, a, 'anc']); lines.push([cx, y + BOX_H, cx, y + ROW]); });
    items.forEach(function (it) {
      var y = top + it.d * ROW;
      boxes.push([it.x, y, it.n.name, it === root ? 'me' : 'kid']);
      if (it.stack.length) {
        var rx = it.x + BW - 8;
        it.stack.forEach(function (k, i) {
          var sy = y + BOX_H + (ROW - BOX_H) / 2 + i * SH;
          boxes.push([it.x - IND, sy, k.name, 'kid']);
          lines.push([rx, sy + BOX_H / 2, it.x - IND + BW, sy + BOX_H / 2]);
          if (i === it.stack.length - 1) lines.push([rx, y + BOX_H, rx, sy + BOX_H / 2]);
        });
      }
      if (it.kids.length) {
        var px = it.x + BW / 2, my = y + BOX_H + (ROW - BOX_H) / 2, xs = it.kids.map(function (k) { return k.x + BW / 2; });
        lines.push([px, y + BOX_H, px, my]);
        lines.push([Math.min.apply(null, xs), my, Math.max.apply(null, xs), my]);
        xs.forEach(function (x) { lines.push([x, my, x, y + ROW]); });
      }
    });
    var total = items.length - 1 + items.reduce(function (a, it) { return a + it.stack.length; }, 0);
    var d = new Date();
    return {
      boxes: boxes, lines: lines, BW: BW, W: width, H: H,
      title: 'عائلة ' + node.name + (chain.length ? ' بن ' + chain.slice().reverse().map(function (n) { return /^عشائر الحمودي$/.test(n) ? 'حمودي' : n; }).slice(0, 3).join(' بن ') : ''),
      stats: 'الأبناء: ' + (node.kids || []).length + ' — مجموع الذرية: ' + total,
      foot: 'شجرة عشائر الحمودي — إعداد الشجرة: علي لازم صخي — طُبعت في ' + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(),
      file: 'عائلة ' + node.name
    };
  }
  function style(kind) { return kind === 'me' ? ['#c67139', '#b2622d', '#fff', 800] : kind === 'anc' ? ['#ebddc5', '#c9b89c', '#201e1d', 700] : ['#fff', '#c9b89c', '#201e1d', 700]; }

  // الحاسوب: رسم متجه ونافذة الطباعة
  function printSvg(L) {
    var NS = 'http://www.w3.org/2000/svg';
    function S(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    var svg = S('svg', { viewBox: (-PAD) + ' ' + (-PAD) + ' ' + (L.W + 2 * PAD) + ' ' + (L.H + 2 * PAD), preserveAspectRatio: 'xMidYMin meet' });
    var gl = S('g', { stroke: '#8c491a', 'stroke-width': 1.6, fill: 'none' }), gb = S('g', {});
    svg.appendChild(gl); svg.appendChild(gb);
    L.lines.forEach(function (l) { gl.appendChild(S('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3] })); });
    L.boxes.forEach(function (b) {
      var st = style(b[3]);
      gb.appendChild(S('rect', { x: b[0], y: b[1], width: L.BW, height: BOX_H, rx: 10, fill: st[0], stroke: st[1], 'stroke-width': 1.4 }));
      gb.appendChild(S('text', { x: b[0] + L.BW / 2, y: b[1] + BOX_H / 2 + 5.5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': st[3], fill: st[2], 'font-family': FONT, direction: 'rtl' }, b[2]));
    });
    var old = document.getElementById('ftPrint'); if (old) old.remove();
    var pa = document.createElement('div'); pa.id = 'ftPrint';
    pa.innerHTML = '<div class="hd"><b></b><span></span></div><div class="bd"></div><div class="ft"></div>';
    pa.querySelector('.hd b').textContent = L.title;
    pa.querySelector('.hd span').textContent = L.stats;
    pa.querySelector('.bd').appendChild(svg);
    pa.querySelector('.ft').textContent = L.foot;
    document.body.appendChild(pa);
    var tt = document.title; document.title = L.file;
    var done = function () { document.title = tt; removeEventListener('afterprint', done); };
    addEventListener('afterprint', done);
    window.print();
  }

  // الهاتف: رسم على لوحة ثم ملف PDF
  function canvasPage(L) {
    var PW = 2339, PH = 1654, M = 60; // A4 أفقية بدقة 200 نقطة في البوصة
    var c = document.createElement('canvas'); c.width = PW; c.height = PH;
    var x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, PW, PH);
    x.direction = 'rtl'; x.textBaseline = 'alphabetic';
    x.fillStyle = '#201e1d'; x.font = '800 44px ' + FONT; x.textAlign = 'right'; x.fillText(L.title, PW - M, M + 40);
    x.fillStyle = '#645c50'; x.font = '700 26px ' + FONT; x.textAlign = 'left'; x.fillText(L.stats, M, M + 40);
    x.fillStyle = '#c67139'; x.fillRect(M, M + 60, PW - 2 * M, 4);
    var fy = PH - M; x.fillStyle = '#dcd3c4'; x.fillRect(M, fy - 40, PW - 2 * M, 2);
    x.fillStyle = '#645c50'; x.font = '700 22px ' + FONT; x.textAlign = 'right'; x.fillText(L.foot, PW - M, fy);
    var ax = M, ay = M + 90, aw = PW - 2 * M, ah = fy - 60 - ay;
    var vw = L.W + 2 * PAD, vh = L.H + 2 * PAD, k = Math.min(aw / vw, ah / vh);
    var ox = ax + (aw - vw * k) / 2 + PAD * k, oy = ay + PAD * k;
    x.save(); x.translate(ox, oy); x.scale(k, k);
    x.strokeStyle = '#8c491a'; x.lineWidth = 1.6; x.beginPath();
    L.lines.forEach(function (l) { x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); }); x.stroke();
    x.textAlign = 'center';
    L.boxes.forEach(function (b) {
      var st = style(b[3]), r = 10, X = b[0], Y = b[1], w = L.BW, h = BOX_H;
      x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
      x.fillStyle = st[0]; x.fill(); x.lineWidth = 1.4; x.strokeStyle = st[1]; x.stroke();
      x.fillStyle = st[2]; x.font = st[3] + ' 15px ' + FONT; x.fillText(b[2], X + w / 2, Y + h / 2 + 5.5);
    });
    x.restore();
    return c;
  }
  function msg(html) {
    var o = document.getElementById('ftMsg'); if (o) o.remove();
    var m = document.createElement('div'); m.id = 'ftMsg'; m.innerHTML = '<div>' + html + '<button type="button">إغلاق</button></div>';
    m.querySelector('button').onclick = function () { m.remove(); };
    m.onclick = function (e) { if (e.target === m) m.remove(); };
    document.body.appendChild(m); return m;
  }
  function pdfOnPhone(L) {
    if (!window.jspdf) {
      var w = msg('<div>جارٍ تجهيز ملف الطباعة…</div>');
      loadPdfLib(function () { w.remove(); pdfOnPhone(L); });
      return;
    }
    var c = canvasPage(L);
    var doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 297, 210);
    var blob = doc.output('blob'), name = L.file + '.pdf', url = URL.createObjectURL(blob);
    var file = null; try { file = new File([blob], name, { type: 'application/pdf' }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: L.file }).catch(function (e) { if (!e || e.name !== 'AbortError') showLink(); });
      return;
    }
    showLink();
    function showLink() {
      var m = msg('<div>ملف الطباعة جاهز. افتحه ثم اختر «طباعة» أو «حفظ» من زر المشاركة.</div><a target="_blank" rel="noopener">فتح ملف PDF</a>');
      var a = m.querySelector('a'); a.href = url; a.setAttribute('download', name);
    }
  }

  // chain: أسماء الأجداد من الأعلى حتى الأب (بلا الشخص نفسه)، node: {name, kids:[{name,kids}]}
  window.printFamilyTree = function (chain, node) {
    css();
    var L = layout(chain, node);
    if (isPhone()) pdfOnPhone(L); else printSvg(L);
  };
})();

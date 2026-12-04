/* طباعة عائلة من شجرة عشائر الحمودي: النسب صعوداً في خط واحد، والذرية تحته شجرةً، على ورقة A4 أفقية */
(function () {
  var BOX_H = 34, ROW = 66, GAP = 14, PAD = 10;
  var CSS = '#ftPrint{display:none}'
    + '@media print{@page{size:A4 landscape;margin:8mm}'
    + 'html,body{background:#fff!important;margin:0!important;height:auto!important;overflow:visible!important}'
    + 'body>*:not(#ftPrint){display:none!important}'
    + '#ftPrint{display:flex!important;flex-direction:column;width:281mm;height:193mm;direction:rtl;font-family:Almarai,Tahoma,sans-serif;color:#201e1d}'
    + '#ftPrint .hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.2pt solid #c67139;padding-bottom:1.5mm;margin-bottom:2mm}'
    + '#ftPrint .hd b{font-size:15pt}#ftPrint .hd span{font-size:9pt;color:#645c50}'
    + '#ftPrint .bd{flex:1;min-height:0}#ftPrint svg{width:100%;height:100%;display:block}'
    + '#ftPrint .ft{font-size:8pt;color:#645c50;border-top:.8pt solid #dcd3c4;padding-top:1mm;margin-top:1.5mm}}';
  function label(n, i) { return i === 0 && /^عشائر الحمودي$/.test(n) ? 'حمودي' : n; }
  var cv = document.createElement('canvas').getContext('2d');
  function tw(t, bold) { cv.font = (bold ? '800 ' : '700 ') + '15px Almarai, Tahoma, sans-serif'; return cv.measureText(t).width; }
  function S(tag, at, txt) { var e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }

  // chain: أسماء الأجداد من الأعلى حتى الأب (بلا الشخص نفسه)، node: {name, kids:[{name,kids}]}
  window.printFamilyTree = function (chain, node) {
    if (!document.getElementById('ftPrintCss')) { var st = document.createElement('style'); st.id = 'ftPrintCss'; st.textContent = CSS; document.head.appendChild(st); }
    var old = document.getElementById('ftPrint'); if (old) old.remove();
    var anc = chain.map(label);
    // قياس عرض الخانة
    var maxW = tw(node.name, true);
    (function m(n) { (n.kids || []).forEach(function (k) { maxW = Math.max(maxW, tw(k.name)); m(k); }); })(node);
    anc.forEach(function (a) { maxW = Math.max(maxW, tw(a)); });
    var BW = Math.ceil(maxW) + 26, SLOT;
    // تخطيط الذرية: الأوراق بالتتابع، والأب في وسط أبنائه
    var IND = 14, SH = BOX_H + 8; SLOT = BW + IND + GAP;
    var items = [], leaf = 0;
    (function lay(n, d) {
      var it = { n: n, d: d, kids: [], stack: [] }; items.push(it);
      var ks = n.kids || [];
      if (!ks.length) { it.x = leaf++ * SLOT; }
      else if (ks.length > 1 && ks.every(function (k) { return !(k.kids || []).length; })) {
        // أبناء بلا ذرية: يُرصّون عمودياً تحت أبيهم لتوفير العرض
        it.x = leaf++ * SLOT;
        ks.forEach(function (k, i) { it.stack.push({ n: k, i: i }); });
      }
      else { ks.forEach(function (k) { it.kids.push(lay(k, d + 1)); }); it.x = (it.kids[0].x + it.kids[it.kids.length - 1].x) / 2; }
      return it;
    })(node, 0);
    var width = Math.max(leaf, 1) * SLOT - GAP;
    items.forEach(function (it) { it.x = width - BW - it.x; }); // الابن الأول على اليمين
    var top = anc.length * ROW, root = items[0], H = 0;
    items.forEach(function (it) { var b = top + it.d * ROW + BOX_H + (it.stack.length ? (ROW - BOX_H) / 2 + it.stack.length * SH : 0); if (b > H) H = b; });
    var svg = S('svg', { viewBox: (-PAD) + ' ' + (-PAD) + ' ' + (width + 2 * PAD) + ' ' + (H + 2 * PAD), preserveAspectRatio: 'xMidYMin meet' });
    var gl = S('g', { stroke: '#8c491a', 'stroke-width': 1.6, fill: 'none' }), gb = S('g', {});
    svg.appendChild(gl); svg.appendChild(gb);
    function box(x, y, t, kind) {
      var fill = kind === 'me' ? '#c67139' : kind === 'anc' ? '#ebddc5' : '#fff', col = kind === 'me' ? '#fff' : '#201e1d';
      gb.appendChild(S('rect', { x: x, y: y, width: BW, height: BOX_H, rx: 10, fill: fill, stroke: kind === 'me' ? '#b2622d' : '#c9b89c', 'stroke-width': 1.4 }));
      gb.appendChild(S('text', { x: x + BW / 2, y: y + BOX_H / 2 + 5.5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': kind === 'me' ? 800 : 700, fill: col, 'font-family': 'Almarai, Tahoma, sans-serif', direction: 'rtl' }, t));
    }
    // خط النسب صعوداً
    var cx = root.x + BW / 2;
    anc.forEach(function (a, i) {
      var y = i * ROW; box(root.x, y, a, 'anc');
      gl.appendChild(S('line', { x1: cx, y1: y + BOX_H, x2: cx, y2: y + ROW }));
    });
    // الذرية
    items.forEach(function (it) {
      var y = top + it.d * ROW;
      box(it.x, y, it.n.name, it === root ? 'me' : 'kid');
      if (it.stack.length) {
        var rx = it.x + BW - 8, y0 = y + BOX_H;
        it.stack.forEach(function (sk, i) {
          var sy = y + BOX_H + (ROW - BOX_H) / 2 + i * SH;
          box(it.x - IND, sy, sk.n.name, 'kid');
          gl.appendChild(S('line', { x1: rx, y1: sy + BOX_H / 2, x2: it.x - IND + BW, y2: sy + BOX_H / 2 }));
          if (i === it.stack.length - 1) gl.appendChild(S('line', { x1: rx, y1: y0, x2: rx, y2: sy + BOX_H / 2 }));
        });
      }
      if (it.kids.length) {
        var px = it.x + BW / 2, my = y + BOX_H + (ROW - BOX_H) / 2;
        gl.appendChild(S('line', { x1: px, y1: y + BOX_H, x2: px, y2: my }));
        var xs = it.kids.map(function (k) { return k.x + BW / 2; });
        gl.appendChild(S('line', { x1: Math.min.apply(null, xs), y1: my, x2: Math.max.apply(null, xs), y2: my }));
        xs.forEach(function (x) { gl.appendChild(S('line', { x1: x, y1: my, x2: x, y2: y + ROW })); });
      }
    });
    var total = items.length - 1 + items.reduce(function (a, it) { return a + it.stack.length; }, 0);
    var pa = document.createElement('div'); pa.id = 'ftPrint';
    var full = node.name + (chain.length ? ' بن ' + chain.slice().reverse().map(label).slice(0, 3).join(' بن ') : '');
    pa.innerHTML = '<div class="hd"><b></b><span></span></div><div class="bd"></div><div class="ft"></div>';
    pa.querySelector('.hd b').textContent = 'عائلة ' + full;
    pa.querySelector('.hd span').textContent = 'الأبناء: ' + (node.kids || []).length + ' — مجموع الذرية: ' + total;
    pa.querySelector('.bd').appendChild(svg);
    var d = new Date();
    pa.querySelector('.ft').textContent = 'شجرة عشائر الحمودي — إعداد الشجرة: علي لازم صخي — طُبعت في ' + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    document.body.appendChild(pa);
    var tt = document.title; document.title = 'عائلة ' + node.name;
    var done = function () { document.title = tt; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { setTimeout(function () { window.print(); }, 200); });
  };
})();

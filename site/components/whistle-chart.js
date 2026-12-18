// WhistleSong chart: draws a whistled pitch trace snapped to notes on #whistle-canvas.
// Colors and font come from the page's CSS variables --line, --muted, --accent and --mono, so any design can include it.
(function () {
  var c = document.getElementById('whistle-canvas');
  if (!c) return;
  var ctx = c.getContext('2d');
  var W = c.width, H = c.height;
  var css = getComputedStyle(document.documentElement);
  function tok(n) { return css.getPropertyValue(n).trim(); }
  function draw() {
    css = getComputedStyle(document.documentElement);
    ctx.clearRect(0, 0, W, H);
    var pad = 40, left = 70, top = 30, bottom = H - 50, right = W - pad;
    var cols = 32, rows = 12;
    var cw = (right - left) / cols, rh = (bottom - top) / rows;
    var names = ['C5', '', 'A4', '', 'G4', '', 'E4', '', 'D4', '', 'C4', ''];
    ctx.font = '500 16px ' + tok('--mono');
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (var r = 0; r <= rows; r++) {
      var y = top + r * rh;
      ctx.strokeStyle = tok('--line'); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
      if (r < rows && names[r]) { ctx.fillStyle = tok('--muted'); ctx.fillText(names[r], left - 12, y + rh / 2); }
    }
    for (var k = 0; k <= cols; k++) {
      var x = left + k * cw;
      ctx.strokeStyle = tok('--line'); ctx.lineWidth = (k % 4 === 0) ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke();
    }
    ctx.textAlign = 'center'; ctx.fillStyle = tok('--muted');
    for (var b = 0; b < 8; b++) ctx.fillText('beat ' + (b + 1), left + (b * 4 + 2) * cw, bottom + 24);
    // notes: [startCol, lengthCols, row]
    var notes = [[0,4,10],[4,2,8],[6,2,6],[8,4,4],[12,2,6],[14,2,4],[16,4,2],[20,2,4],[22,2,6],[24,4,8],[28,4,10]];
    // raw pitch trace: wobbly line near each note
    ctx.strokeStyle = tok('--muted'); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.globalAlpha = .7;
    ctx.beginPath();
    var first = true;
    for (var i = 0; i < notes.length; i++) {
      var n = notes[i], yc = top + (n[2] + .5) * rh;
      for (var s = 0; s <= 24; s++) {
        var t = s / 24, x2 = left + (n[0] + t * n[1]) * cw;
        var drift = Math.sin((i * 7 + s) * .9) * rh * .22 + Math.sin(s * 2.3 + i) * rh * .08 + (t < .12 ? (1 - t / .12) * rh * .6 : 0);
        var y2 = yc + drift;
        if (first) { ctx.moveTo(x2, y2); first = false; } else ctx.lineTo(x2, y2);
      }
    }
    ctx.stroke(); ctx.globalAlpha = 1;
    // snapped notes
    for (var j = 0; j < notes.length; j++) {
      var m = notes[j], x0 = left + m[0] * cw + 3, y0 = top + m[2] * rh + 6, w0 = m[1] * cw - 6, h0 = rh - 12;
      ctx.fillStyle = tok('--accent');
      ctx.beginPath();
      ctx.moveTo(x0 + 5, y0); ctx.lineTo(x0 + w0 - 5, y0); ctx.quadraticCurveTo(x0 + w0, y0, x0 + w0, y0 + 5);
      ctx.lineTo(x0 + w0, y0 + h0 - 5); ctx.quadraticCurveTo(x0 + w0, y0 + h0, x0 + w0 - 5, y0 + h0);
      ctx.lineTo(x0 + 5, y0 + h0); ctx.quadraticCurveTo(x0, y0 + h0, x0, y0 + h0 - 5);
      ctx.lineTo(x0, y0 + 5); ctx.quadraticCurveTo(x0, y0, x0 + 5, y0); ctx.closePath(); ctx.fill();
    }
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  draw();
  var mq = window.matchMedia('(prefers-color-scheme: light)');
  if (mq.addEventListener) mq.addEventListener('change', draw);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();

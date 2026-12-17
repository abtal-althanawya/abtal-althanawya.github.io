/* قسم مسابقة البنات × الشباب: عد تنازلي قبل الفتح، أعداد الفريقين من الداتابيز، ولوحة أعلى ٣ مراكز بعد القفل */
(function () {
  if (document.getElementById('liveBoard')) return;
  var host = document.querySelector('.hx-banner');
  if (!host) return;
  var SB = 'https://zcamgbtmwwwcumidavut.supabase.co';
  var K = 'sb_publishable_lbWa2CPFnC4nJPpouyFmvg_WLETxd_M';
  var EXAM = 'ar-comp-2027';
  var OPEN = new Date('2026-12-17T21:00:00+02:00').getTime();
  var CLOSE = new Date('2026-12-17T22:30:00+02:00').getTime();
  var WIN_UNTIL = new Date('2026-12-18T22:00:00+02:00').getTime();
  function ar(x) { return String(x).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  function pad(n) { n = String(n); return ar(n.length < 2 ? '0' + n : n); }
  var CSS = '.lb{position:relative;margin:10px 0 20px;border-radius:28px;padding:16px 14px 0;overflow:hidden;isolation:isolate;' +
    'background:radial-gradient(140% 120% at 15% 0%,#4a2266 0%,#2a1a4a 45%,#140e24 100%);' +
    'border:1.5px solid rgba(251,191,36,.55);box-shadow:0 22px 60px -20px rgba(0,0,0,.9),0 0 0 1px rgba(255,255,255,.05) inset,0 0 40px -14px rgba(251,191,36,.5)}' +
    '.lb:before{content:"";position:absolute;inset:-45%;z-index:0;pointer-events:none;opacity:.55;' +
    'background:conic-gradient(from 0deg,rgba(251,191,36,0) 0 52%,rgba(251,191,36,.34) 66%,rgba(244,114,182,.26) 74%,rgba(56,189,248,.22) 80%,rgba(251,191,36,0) 88%);' +
    'animation:lbSpin 9s linear infinite}' +
    '@keyframes lbSpin{to{transform:rotate(360deg)}}' +
    '.lb>*{position:relative;z-index:1}' +
    '.lb-top{display:flex;align-items:center;justify-content:space-between;gap:8px}' +
    '.lb-pill{display:inline-flex;align-items:center;gap:6px;font-size:10.5px;font-weight:900;color:#1b1327;white-space:nowrap;' +
    'padding:6px 12px;border-radius:999px;background:linear-gradient(180deg,#fde68a,#fbbf24);box-shadow:0 6px 16px -8px rgba(251,191,36,.9)}' +
    '.lb-dot{width:7px;height:7px;border-radius:50%;background:#1b1327;box-shadow:0 0 0 0 rgba(27,19,39,.5);animation:lbDot 1.5s ease-out infinite}' +
    '@keyframes lbDot{0%{box-shadow:0 0 0 0 rgba(27,19,39,.55)}70%{box-shadow:0 0 0 8px rgba(27,19,39,0)}100%{box-shadow:0 0 0 0 rgba(27,19,39,0)}}' +
    '.lb-date{font-size:10.5px;font-weight:900;color:#fde68a;white-space:nowrap}' +
    '.lb-hype{margin:12px 0 0;text-align:center;font-size:12.5px;font-weight:900;color:#fde68a;letter-spacing:.3px}' +
    '.lb-title{margin:2px 0 4px;text-align:center;font-size:38px;font-weight:900;line-height:1.15;letter-spacing:-1px;text-shadow:0 8px 30px rgba(244,114,182,.25)}' +
    '.lb-title .g,.lb-title .b{background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:lbShine 4.5s linear infinite}' +
    '.lb-title .g{background-image:linear-gradient(100deg,#f472b6,#fbcfe8,#f9a8d4,#f472b6)}' +
    '.lb-title .b{background-image:linear-gradient(100deg,#38bdf8,#bae6fd,#7dd3fc,#38bdf8)}' +
    '.lb-title .x{color:#fbbf24;font-size:26px;margin:0 7px;vertical-align:4px;-webkit-text-fill-color:#fbbf24}' +
    '@keyframes lbShine{to{background-position:-220% 0}}' +
    '.lb-sub{text-align:center;font-size:12.5px;color:#e9e4ff;font-weight:800;margin:0 0 13px;line-height:1.7}' +
    '.lb-sub b{color:#fbbf24}' +
    '.lb-cd{display:flex;gap:7px;justify-content:center;margin:0 0 13px;direction:rtl}' +
    '.lb-cd>div{flex:1;max-width:92px;text-align:center;border-radius:16px;padding:9px 4px 7px;' +
    'background:linear-gradient(180deg,rgba(255,255,255,.13),rgba(255,255,255,.03));border:1px solid rgba(251,191,36,.35);box-shadow:0 10px 24px -16px rgba(251,191,36,.8)}' +
    '.lb-cd b{display:block;font-size:28px;font-weight:900;color:#fff;font-variant-numeric:tabular-nums;line-height:1.1}' +
    '.lb-cd span{display:block;font-size:10.5px;color:#c4b5fd;font-weight:800;margin-top:2px}' +
    '.lb-vs{display:flex;align-items:stretch;gap:8px;margin:0 0 12px}' +
    '.lb-side{flex:1;border-radius:18px;padding:10px 8px;text-align:center;text-decoration:none;animation:lbBreathe 3.4s ease-in-out infinite}' +
    '.lb-side b{display:block;font-size:26px;font-weight:900;font-variant-numeric:tabular-nums;line-height:1.1}' +
    '.lb-side span{font-size:10.5px;font-weight:900;opacity:.95}' +
    '.lb-side.g{background:linear-gradient(180deg,rgba(244,114,182,.35),rgba(244,114,182,.08));border:1.5px solid #f472b6;color:#ffe4f1;box-shadow:0 14px 34px -18px rgba(244,114,182,.95)}' +
    '.lb-side.b{background:linear-gradient(180deg,rgba(56,189,248,.35),rgba(56,189,248,.08));border:1.5px solid #38bdf8;color:#e0f4ff;box-shadow:0 14px 34px -18px rgba(56,189,248,.95);animation-delay:1.7s}' +
    '@keyframes lbBreathe{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}' +
    '.lb-mid{display:flex;align-items:center;font-size:17px;font-weight:900;color:#fbbf24}' +
    '.lb-cta{display:block;text-align:center;text-decoration:none;border-radius:16px;padding:14px 10px;font-size:15px;font-weight:900;color:#1b1327;' +
    'background:linear-gradient(180deg,#fde68a,#fbbf24);box-shadow:0 16px 34px -14px rgba(251,191,36,.95);animation:lbBob 2.2s ease-in-out infinite}' +
    '@keyframes lbBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}' +
    '.lb-foot{text-align:center;font-size:11.5px;color:#c9c3dd;padding:12px 8px 12px;line-height:1.8}' +
    '.lb-foot b{color:#fde68a}.lb-foot .amber{color:#fbbf24}' +
    '.lb-tick{margin:0 -14px;padding:9px 0;overflow:hidden;background:linear-gradient(90deg,rgba(244,114,182,.18),rgba(56,189,248,.18));border-top:1px solid rgba(255,255,255,.12)}' +
    '.lb-tick-in{display:inline-flex;white-space:nowrap;direction:ltr;animation:lbRun 18s linear infinite}' +
    '.lb-tick-in span{padding:0 14px;font-size:11.5px;font-weight:900;color:#fde68a}' +
    '@keyframes lbRun{from{transform:translateX(0)}to{transform:translateX(-50%)}}' +
    '.lb-pod{padding:2px 0 6px}' +
    '.lb-row{display:flex;align-items:center;gap:8px;padding:9px 10px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);margin-bottom:6px}' +
    '.lb-rk{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;font-weight:900;color:#14111f;flex:0 0 auto;background:#c9c3dd}' +
    '.lb-rk.r1{background:linear-gradient(160deg,#fde68a,#f59e0b)}.lb-rk.r2{background:linear-gradient(160deg,#f1f5f9,#94a3b8)}.lb-rk.r3{background:linear-gradient(160deg,#fcd34d,#b45309)}' +
    '.lb-nm{flex:1;min-width:0;font-size:12.5px;color:#e9e4ff;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.lb-ch{font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;flex:0 0 auto}' +
    '.lb-ch.g{background:rgba(244,114,182,.18);color:#f9a8d4;border:1px solid rgba(244,114,182,.4)}' +
    '.lb-ch.b{background:rgba(56,189,248,.18);color:#7dd3fc;border:1px solid rgba(56,189,248,.4)}' +
    '.lb-sc{font-size:11.5px;color:#a8a3bd;font-variant-numeric:tabular-nums;flex:0 0 auto}' +
    '.lb-win{display:block;margin:10px 0 2px;padding:12px 14px;border-radius:14px;text-align:center;font-weight:900;font-size:14.5px;color:#1b1327;background:linear-gradient(100deg,#fde68a,#fbbf24,#fde68a);background-size:200% 100%;animation:lbWinShine 3s linear infinite;box-shadow:0 14px 34px -16px rgba(251,191,36,.95)}@keyframes lbWinShine{to{background-position:-200% 0}}' +
    '@media(min-width:900px){' +
    '.lb{max-width:860px;margin:22px auto 26px;padding:24px 26px 0;border-radius:32px}' +
    '.lb-title{font-size:58px}.lb-title .x{font-size:40px}' +
    '.lb-hype{font-size:14px}.lb-sub{font-size:14px}' +
    '.lb-cd b{font-size:40px}.lb-cd span{font-size:12px}' +
    '.lb-side b{font-size:34px}.lb-side span{font-size:13px}' +
    '.lb-cta{font-size:17px;padding:16px}' +
    '.lb-tick{margin:16px -26px 0}.lb-tick-in span{font-size:13px}' +
    '}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  var wrap = document.createElement('div');
  wrap.innerHTML = '<section class="lb" id="liveBoard">' +
    '<div class="lb-top"><span class="lb-pill"><span class="lb-dot"></span>مسابقة العربي · الليلة</span><span class="lb-date">الخميس ١٧ ديسمبر</span></div>' +
    '<p class="lb-hype">الليلة الكبيرة — ٩٠ دقيقة تحسم الفصل كله</p>' +
    '<div class="lb-title"><span class="g">البنات</span><span class="x">×</span><span class="b">الشباب</span></div>' +
    '<div class="lb-sub">٥٠ سؤال، وأعلى <b>٣ مراكز</b> للفريق الفايز. فريقك محتاجك… قول كلمتك</div>' +
    '<div id="lbCdWrap"><div class="lb-cd"><div><b id="lbh">--</b><span>ساعة</span></div><div><b id="lbm">--</b><span>دقيقة</span></div><div><b id="lbs">--</b><span>ثانية</span></div></div></div>' +
    '<div class="lb-vs"><a class="lb-side g" href="/exam.html#comp"><b id="lbCntG">--</b><span>البنات مشتركة</span></a>' +
    '<div class="lb-mid">×</div>' +
    '<a class="lb-side b" href="/exam.html#comp"><b id="lbCntB">--</b><span>الشباب مشترك</span></a></div>' +
    '<a class="lb-cta" id="lbCta" href="/exam.html#comp">اختار فريقك وابدأ</a>' +
    '<div id="lbPod" style="display:none"></div>' +
    '<div class="lb-foot" id="lbFoot">بتفتح <b>٩:٠٠ بالليل</b>، وبتتقفل <span class="amber">١٠:٣٠</span></div>' +
    '<div class="lb-tick"><div class="lb-tick-in"><span>الليلة ٩:٠٠ · ٥٠ سؤال · ٩٠ دقيقة · اختار فريقك · ابدأ · خلّي اسمك فوق</span><span>الليلة ٩:٠٠ · ٥٠ سؤال · ٩٠ دقيقة · اختار فريقك · ابدأ · خلّي اسمك فوق</span></div></div>' +
    '</section>';
  var sec = wrap.firstElementChild;
  host.parentNode.insertBefore(sec, host);
  function set(id, v) { var e = document.getElementById(id); if (e) e.textContent = v; }
  function counts() {
    fetch(SB + '/rest/v1/rpc/exam_team_counts', {
      method: 'POST',
      headers: { 'apikey': K, 'Authorization': 'Bearer ' + K, 'Content-Type': 'application/json' },
      body: '{}'
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) return;
      set('lbCntG', ar(d.girls == null ? 0 : d.girls));
      set('lbCntB', ar(d.boys == null ? 0 : d.boys));
    }).catch(function () {});
  }
  function tick() {
    var now = Date.now(), left = OPEN - now;
    if (left > 0) {
      var s = Math.floor(left / 1000);
      set('lbh', pad(Math.floor(s / 3600))); set('lbm', pad(Math.floor(s % 3600 / 60))); set('lbs', pad(s % 60));
      return;
    }
    var cd = document.getElementById('lbCdWrap');
    if (cd) cd.style.display = 'none';
    var cta = document.getElementById('lbCta');
    if (now < CLOSE) {
      if (cta) cta.textContent = 'ابدأ المسابقة دلوقتي';
      var lab = document.getElementById('lbFoot');
      if (lab) lab.innerHTML = 'المسابقة شغالة دلوقتي، وبتتقفل <span class="amber">١٠:٣٠</span>';
      clearInterval(iv);
      return;
    }
    clearInterval(iv);
    podium();
  }
  function podium() {
    var cd = document.getElementById('lbCdWrap'); if (cd) cd.style.display = 'none';
    var cta = document.getElementById('lbCta'); if (cta) cta.style.display = 'none';
    var tk = document.querySelector('.lb-tick'); if (tk) tk.style.display = 'none';
    var box = document.getElementById('lbPod'); if (!box) return;
    box.style.display = 'block';
    fetch(SB + '/rest/v1/rpc/exam_podium', {
      method: 'POST',
      headers: { 'apikey': K, 'Authorization': 'Bearer ' + K, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_exam_id: EXAM })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok || !d.top || !d.top.length) {
        box.innerHTML = '<div class="lb-sub">النتيجة بتتحسب، استنى شوية</div>';
        setTimeout(podium, 30000); return;
      }
      var h = '<div class="lb-sub" style="margin-top:6px">أعلى ٣ مراكز في المسابقة</div><div class="lb-pod">';
      d.top.forEach(function (x, i) {
        var team = x.team === 'girls' ? '<span class="lb-ch g">بنات</span>' : (x.team === 'boys' ? '<span class="lb-ch b">شباب</span>' : '');
        h += '<div class="lb-row"><b class="lb-rk r' + (i + 1) + '">' + ar(i + 1) + '</b>' +
             '<div class="lb-nm">' + (x.name || '—') + '</div>' + team +
             '<div class="lb-sc">' + ar(x.score == null ? '—' : x.score) + ' من ' + ar(x.total == null ? 50 : x.total) + '</div></div>';
      });
      h += '</div>';
      box.innerHTML = h;
      var win = '';
      if (d.winner === 'girls') win = 'فريق البنات كسب ' + ar(d.girls) + ' مقابل ' + ar(d.boys);
      else if (d.winner === 'boys') win = 'فريق الشباب كسب ' + ar(d.boys) + ' مقابل ' + ar(d.girls);
      else win = 'تعادل ' + ar(d.girls) + ' مقابل ' + ar(d.boys);
      if (Date.now() < WIN_UNTIL) box.insertAdjacentHTML('beforeend', '<div class="lb-win">' + win + '</div>');
      var ft = document.getElementById('lbFoot');
      if (ft) ft.style.display = 'none';
    }).catch(function () { setTimeout(podium, 30000); });
  }
  var iv = setInterval(tick, 1000);
  setInterval(function () {
    if (Date.now() >= WIN_UNTIL) { var w = document.querySelector('.lb-win'); if (w && w.parentNode) w.parentNode.removeChild(w); }
  }, 30000);
  tick();
  counts();
  setInterval(counts, 20000);
  if (Date.now() >= CLOSE) podium();
})();

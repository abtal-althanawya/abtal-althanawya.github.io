/* قسم مسابقة البنات × الشباب: عد تنازلي قبل الفتح، ولوحة أعلى ٣ مراكز بعد القفل */
(function () {
  if (document.getElementById('liveBoard')) return;
  var host = document.querySelector('.hx-banner');
  if (!host) return;
  var SB = 'https://zcamgbtmwwwcumidavut.supabase.co';
  var K = 'sb_publishable_lbWa2CPFnC4nJPpouyFmvg_WLETxd_M';
  var EXAM = 'ar-comp-2027';
  var OPEN = new Date('2026-12-17T22:00:00+02:00').getTime();
  var CLOSE = new Date('2026-12-17T23:30:00+02:00').getTime();
  function ar(x) { return String(x).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  var CSS = '.lb{margin:10px 0 16px;border-radius:22px;overflow:hidden;position:relative;border:1px solid rgba(255,255,255,.14);' +
    'background:radial-gradient(120% 90% at 15% 0%,rgba(244,114,182,.22),transparent 55%),radial-gradient(120% 90% at 85% 0%,rgba(56,189,248,.22),transparent 55%),linear-gradient(165deg,#221a3d 0%,#1a1430 55%,#241a3f 100%);box-shadow:0 14px 40px rgba(0,0,0,.45)}' +
    '.lb-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:13px 15px 0}' +
    '.lb-pill{font-size:11px;font-weight:800;color:#fbbf24;background:rgba(245,158,11,.14);border:1px solid rgba(245,158,11,.38);border-radius:999px;padding:3px 10px;white-space:nowrap}' +
    '.lb-date{font-size:11.5px;color:#a8a3bd;font-weight:700;white-space:nowrap}' +
    '.lb-title{text-align:center;padding:8px 14px 0;font-weight:900;font-size:27px;line-height:1.25;letter-spacing:-.3px}' +
    '.lb-title .g{color:#f9a8d4}.lb-title .x{color:#7f7a99;font-size:20px;margin:0 6px}.lb-title .b{color:#7dd3fc}' +
    '.lb-sub{text-align:center;font-size:12.5px;color:#c9c3dd;padding:6px 20px 0;line-height:1.7}' +
    '.lb-teams{display:flex;gap:8px;justify-content:center;padding:12px 14px 0}' +
    '.lb-team{flex:1;display:block;border-radius:14px;padding:9px 6px;text-align:center;font-size:12.5px;font-weight:800;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.lb-team.g{color:#f9a8d4;background:linear-gradient(180deg,rgba(244,114,182,.20),rgba(244,114,182,.06));border:1px solid rgba(244,114,182,.45)}' +
    '.lb-team.b{color:#7dd3fc;background:linear-gradient(180deg,rgba(56,189,248,.20),rgba(56,189,248,.06));border:1px solid rgba(56,189,248,.45)}' +
    '.lb-cdlabel{text-align:center;font-size:11.5px;font-weight:800;color:#c4b5fd;padding:16px 0 6px;letter-spacing:.4px}' +
    '.lb-cd{display:flex;justify-content:center;gap:8px;padding:0 12px;direction:rtl}' +
    '.lb-cd>div{flex:1;max-width:88px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:10px 4px 8px;text-align:center}' +
    '.lb-cd b{display:block;font-size:34px;line-height:1.05;font-weight:900;color:#fff;font-variant-numeric:tabular-nums;text-shadow:0 0 18px rgba(167,139,250,.45)}' +
    '.lb-cd span{display:block;font-size:10.5px;color:#a8a3bd;margin-top:4px;font-weight:700}' +
    '.lb-foot{text-align:center;font-size:11.5px;color:#8f8aa6;padding:12px 16px 14px;line-height:1.8}' +
    '.lb-foot b{color:#ddd6fe}.lb-foot .amber{color:#fbbf24}' +
    '.lb-pod{padding:4px 12px 10px}' +
    '.lb-row{display:flex;align-items:center;gap:8px;padding:9px 10px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);margin-bottom:6px}' +
    '.lb-rk{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;font-weight:900;color:#14111f;flex:0 0 auto;background:#c9c3dd}' +
    '.lb-rk.r1{background:linear-gradient(160deg,#fde68a,#f59e0b)}.lb-rk.r2{background:linear-gradient(160deg,#f1f5f9,#94a3b8)}.lb-rk.r3{background:linear-gradient(160deg,#fcd34d,#b45309)}' +
    '.lb-nm{flex:1;min-width:0;font-size:12.5px;color:#e9e4ff;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.lb-ch{font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;flex:0 0 auto}' +
    '.lb-ch.g{background:rgba(244,114,182,.18);color:#f9a8d4;border:1px solid rgba(244,114,182,.4)}' +
    '.lb-ch.b{background:rgba(56,189,248,.18);color:#7dd3fc;border:1px solid rgba(56,189,248,.4)}' +
    '.lb-sc{font-size:11.5px;color:#a8a3bd;font-variant-numeric:tabular-nums;flex:0 0 auto}' +
    '.lb-win{display:flex;align-items:center;justify-content:center;gap:6px;padding:10px 14px;font-weight:800;font-size:13px;color:#fde68a;background:rgba(245,158,11,.10);border-top:1px solid rgba(245,158,11,.25)}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  var wrap = document.createElement('div');
  wrap.innerHTML = '<section class="lb" id="liveBoard">' +
    '<div class="lb-top"><span class="lb-pill">مسابقة العربي</span><span class="lb-date">الخميس ١٧ ديسمبر</span></div>' +
    '<div class="lb-title"><span class="g">البنات</span><span class="x">×</span><span class="b">الشباب</span></div>' +
    '<div class="lb-sub">مسابقة واحدة، امتحان واحد، <b>٥٠ سؤال</b> في <b>٩٠ دقيقة</b>، والفرق بيلعبوا على أعلى ٣ مراكز</div>' +
    '<div class="lb-teams"><a class="lb-team g" href="/exam.html#comp">فريق البنات</a><a class="lb-team b" href="/exam.html#comp">فريق الشباب</a></div>' +
    '<div id="lbCdWrap"><div class="lb-cdlabel">باقي على بداية المسابقة</div>' +
    '<div class="lb-cd" id="lbcd"><div><b id="lbd">--</b><span>يوم</span></div><div><b id="lbh">--</b><span>ساعة</span></div>' +
    '<div><b id="lbm">--</b><span>دقيقة</span></div><div><b id="lbs">--</b><span>ثانية</span></div></div></div>' +
    '<div id="lbPod" style="display:none"></div>' +
    '<div class="lb-foot" id="lbFoot">بتفتح <b>١٠:٠٠ بالليل</b>، وبتتقفل <span class="amber">١١:٣٠</span>، والفريق الفايز اللي له مركزين من التلاتة</div>' +
    '</section>';
  var sec = wrap.firstElementChild;
  host.parentNode.insertBefore(sec, host);
  function f(id, v) { var e = document.getElementById(id); if (e) e.textContent = ar(v); }
  function tick() {
    var now = Date.now(), left = OPEN - now;
    if (left > 0) {
      var s = Math.floor(left / 1000);
      f('lbd', Math.floor(s / 86400)); f('lbh', Math.floor(s % 86400 / 3600));
      f('lbm', Math.floor(s % 3600 / 60)); f('lbs', s % 60);
      return;
    }
    var cd = document.getElementById('lbCdWrap');
    if (now < CLOSE) {
      if (cd) cd.style.display = 'none';
      var lab = document.getElementById('lbFoot');
      if (lab) lab.innerHTML = 'المسابقة شغالة دلوقتي، وبتتقفل <span class="amber">١١:٣٠</span>';
      clearInterval(iv);
      return;
    }
    clearInterval(iv);
    podium();
  }
  function podium() {
    var cd = document.getElementById('lbCdWrap'); if (cd) cd.style.display = 'none';
    var box = document.getElementById('lbPod'); if (!box) return;
    box.style.display = 'block';
    fetch(SB + '/rest/v1/rpc/exam_podium', {
      method: 'POST',
      headers: { 'apikey': K, 'Authorization': 'Bearer ' + K, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_exam_id: EXAM })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok || !d.top || !d.top.length) {
        box.innerHTML = '<div class="lb-cdlabel">النتيجة بتتحسب، استنى شوية</div>';
        setTimeout(podium, 30000); return;
      }
      var h = '<div class="lb-cdlabel">أعلى ٣ مراكز في المسابقة</div><div class="lb-pod">';
      d.top.forEach(function (x, i) {
        var team = x.team === 'girls' ? '<span class="lb-ch g">بنات</span>' : (x.team === 'boys' ? '<span class="lb-ch b">شباب</span>' : '');
        h += '<div class="lb-row"><b class="lb-rk r' + (i + 1) + '">' + ar(i + 1) + '</b>' +
             '<div class="lb-nm">' + (x.name || '—') + '</div>' + team +
             '<div class="lb-sc">' + ar(x.score == null ? '—' : x.score) + ' من ' + ar(x.total == null ? 50 : x.total) + '</div></div>';
      });
      h += '</div>';
      if (d.winner === 'girls') h += '<div class="lb-win">فريق البنات كسب ' + ar(d.girls) + ' مقابل ' + ar(d.boys) + '</div>';
      else if (d.winner === 'boys') h += '<div class="lb-win">فريق الشباب كسب ' + ar(d.boys) + ' مقابل ' + ar(d.girls) + '</div>';
      else h += '<div class="lb-win">تعادل ' + ar(d.girls) + ' مقابل ' + ar(d.boys) + '</div>';
      box.innerHTML = h;
      var ft = document.getElementById('lbFoot');
      if (ft) ft.innerHTML = 'الحسم بأعلى ٣ مراكز في المسابقة، والفريق اللي له مركزين من التلاتة يكسب';
    }).catch(function () { setTimeout(podium, 30000); });
  }
  var iv = setInterval(tick, 1000);
  tick();
  if (Date.now() >= CLOSE) podium();
})();

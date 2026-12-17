/* مسابقة العربي: اختيار الفريق + رصد الخروجات (يُحمَّل من push.js على صفحة الامتحان) */
(function () {
  if (window.__abtalTeamUI) return;
  window.__abtalTeamUI = true;
  var SB = 'https://zcamgbtmwwwcumidavut.supabase.co';
  var K = 'sb_publishable_lbWa2CPFnC4nJPpouyFmvg_WLETxd_M';
  var EXAM = 'ar-comp-2027';
  var MYTEAM = null, TEAMKNOWN = false;
  var TK = 'abtal-exam-token';
  function tok() { try { return localStorage.getItem(TK); } catch (e) { return null; } }
  function ar(x) { return String(x).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  function rpc(fn, body) {
    return fetch(SB + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { 'apikey': K, 'Authorization': 'Bearer ' + K, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .catch(function () { return { ok: false }; });
  }
  var CSS = '.tm-card{margin:10px 0 14px;border-radius:18px;padding:14px;border:1px solid rgba(255,255,255,.14);' +
    'background:linear-gradient(165deg,#221a3d,#1a1430 60%,#241a3f)}' +
    '.tm-h{font-size:13.5px;font-weight:900;color:#f4f1ff;margin:0 0 4px}' +
    '.tm-s{font-size:11.5px;color:#a8a3bd;margin:0 0 10px;line-height:1.7}' +
    '.tm-row{display:flex;gap:8px}' +
    '.tm-b{flex:1;border:1.5px solid rgba(255,255,255,.16);border-radius:14px;padding:12px 8px;font:inherit;font-size:13.5px;' +
    'font-weight:800;color:#e9e4ff;background:rgba(255,255,255,.04);cursor:pointer}' +
    '.tm-b.g.on{border-color:#f472b6;background:linear-gradient(180deg,rgba(244,114,182,.24),rgba(244,114,182,.06));color:#f9a8d4}' +
    '.tm-b.b.on{border-color:#38bdf8;background:linear-gradient(180deg,rgba(56,189,248,.24),rgba(56,189,248,.06));color:#7dd3fc}' +
    '.tm-b[disabled]{opacity:.55;cursor:default}' +
    '.tm-lock{font-size:11.5px;color:#fbbf24;font-weight:800;margin-top:8px;text-align:center}' +
    '.tm-chip{display:inline-flex;align-items:center;font-size:11px;font-weight:800;padding:4px 9px;border-radius:999px;' +
    'background:rgba(255,255,255,.06);color:#c9c3dd;border:1px solid rgba(255,255,255,.14);white-space:nowrap}' +
    '.tm-chip.hot{background:rgba(239,68,68,.16);color:#fca5a5;border-color:rgba(239,68,68,.4)}' +
    '.tm-toast{position:fixed;left:12px;right:12px;bottom:16px;border-radius:14px;padding:11px 14px;font-size:12.5px;' +
    'font-weight:800;color:#fde68a;background:#3a2a11;border:1px solid rgba(245,158,11,.5);z-index:9999;text-align:center;display:none}' +
    '.tm-when{font-size:11.5px;color:#c4b5fd;font-weight:800;margin-top:8px;text-align:center}' +
    '.tm-need{position:fixed;left:12px;right:12px;bottom:16px;z-index:9999;display:none;border-radius:16px;padding:12px;' +
    'background:#2a1f3d;border:1px solid rgba(245,158,11,.45);text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.45)}' +
    '.tm-need-t{margin:0 0 8px;font-size:13px;font-weight:900;color:#fde68a}' +
    '.tm-need-b{width:100%;border:0;border-radius:12px;padding:11px;font:inherit;font-size:13.5px;font-weight:900;' +
    'color:#1b1327;background:#fbbf24;cursor:pointer}' +
    '.tm-hi{outline:2px solid #fbbf24;outline-offset:2px;animation:tmpulse 1s ease-in-out 2}' +
    '@keyframes tmpulse{0%,100%{box-shadow:0 0 0 0 rgba(251,191,36,0)}50%{box-shadow:0 0 0 6px rgba(251,191,36,.35)}';
  function style() {
    if (document.getElementById('tmCss')) return;
    var s = document.createElement('style'); s.id = 'tmCss'; s.textContent = CSS; document.head.appendChild(s);
  }
  /* ---------- team card ---------- */
  function paint(card, team) {
    var g = card.querySelector('.tm-b.g'), b = card.querySelector('.tm-b.b');
    if (!g || !b) return;
    MYTEAM = team || null; TEAMKNOWN = true;
    g.classList.toggle('on', team === 'girls'); b.classList.toggle('on', team === 'boys');
    var lock = card.querySelector('.tm-lock');
    if (team) {
      g.disabled = true; b.disabled = true;
      if (lock) lock.textContent = 'اختيارك اتقفل: ' + (team === 'girls' ? 'فريق البنات' : 'فريق الشباب');
    } else {
      g.disabled = false; b.disabled = false;
      if (lock) lock.textContent = '';
    }
  }
  /* fetch the current account's team and repaint the card */
  function refresh(card) {
    if (!card) return;
    var t = tok();
    card.dataset.tk = t || '';
    if (!t) { paint(card, null); return; }
    rpc('exam_my_team', { p_token: t }).then(function (r) {
      if (!r || !r.ok) return;
      if (card.dataset.tk !== t) return;
      paint(card, r.team || null);
    });
  }
  function teamCard() {
    if (document.getElementById('tmCard')) return document.getElementById('tmCard');
    var list = document.getElementById('list');
    if (!list) return null;
    var card = document.createElement('div');
    card.className = 'tm-card'; card.id = 'tmCard';
    card.innerHTML = '<p class="tm-h">فريقك في المسابقة</p>' +
      '<p class="tm-s">اختار فريقك مرة واحدة بس. الاختيار بيتقفل بعد كده وبيتحسب مع محاولتك.</p>' +
      '<div class="tm-row"><button class="tm-b g" type="button">فريق البنات</button>' +
      '<button class="tm-b b" type="button">فريق الشباب</button></div>' +
      '<div class="tm-lock"></div>';
    list.parentNode.insertBefore(card, list);
    card.querySelector('.tm-b.g').onclick = function () { pick('girls'); };
    card.querySelector('.tm-b.b').onclick = function () { pick('boys'); };
    refresh(card);
    return card;
  }
  function pick(team) {
    var card = document.getElementById('tmCard'); if (!card) return;
    card.dataset.tk = tok() || '';
    rpc('exam_set_team', { p_token: tok(), p_exam_id: EXAM, p_team: team }).then(function (r) {
      if (r && r.ok) { paint(card, r.team || team); }
      else if (r && r.err === 'locked') { paint(card, r.team); }
      else { var l = card.querySelector('.tm-lock'); if (l) l.textContent = 'مش عارفين نسجل الاختيار، جرب تاني.'; }
    });
  }
  /* ---------- "opens at" line on the exam card ---------- */
  function whenLine() {
    var list = document.getElementById('list'); if (!list) return;
    var nodes = list.querySelectorAll('.card, div');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.dataset && n.dataset.tmDone) continue;
      var t = n.textContent || '';
      if (t.indexOf('مسابقة العربي') >= 0 && t.indexOf('لسه مفتحش') >= 0 && n.children.length <= 3) {
        if (n.querySelector('.tm-when')) { n.dataset.tmDone = '1'; continue; }
        var d = document.createElement('div');
        d.className = 'tm-when';
        d.textContent = 'هيفتح الخميس ١٧ ديسمبر ٩:٠٠ بالليل، وآخر ميعاد للبدء ١٠:٠٠، والقفل ١٠:٣٠';
        n.appendChild(d);
        n.dataset.tmDone = '1';
      }
    }
  }

  /* ---------- آخر ميعاد للبدء ---------- */
  var CUTOFF = new Date('2026-12-17T22:00:00+02:00').getTime();
  function startGuard() {
    if (Date.now() < CUTOFF) return;
    var list = document.getElementById('list'); if (!list) return;
    var btns = list.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.dataset.tmCut) continue;
      var card = b.closest('.card') || b.parentNode;
      if (!card || (card.textContent || '').indexOf('مسابقة العربي') < 0) continue;
      b.dataset.tmCut = '1';
      b.disabled = true;
      b.textContent = 'آخر ميعاد لبدء المسابقة كان ١٠:٠٠';
      b.style.opacity = '.6';
    }
  }

  /* ---------- exit tracking ---------- */
  var EXITS = 0, last = 0, toastEl = null;
  function chip() {
    var bar = document.querySelector('.topbar'); if (!bar || document.getElementById('tmChip')) return;
    var c = document.createElement('span');
    c.id = 'tmChip'; c.className = 'tm-chip'; c.textContent = 'خروجات: ٠';
    var t = bar.querySelector('.timer');
    if (t) bar.insertBefore(c, t); else bar.appendChild(c);
  }
  function toast(n) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'tm-toast'; document.body.appendChild(toastEl); }
    toastEl.textContent = 'اتسجل خروج (' + ar(n) + ')، ده بيتحسب مع محاولتك';
    toastEl.style.display = 'block';
    clearTimeout(toastEl._h);
    toastEl._h = setTimeout(function () { toastEl.style.display = 'none'; }, 4000);
  }
  function running() {
    var w = document.getElementById('runWrap');
    return w && !w.classList.contains('hide');
  }
  function logExit() {
    if (!running() || !tok()) return;
    var now = Date.now();
    if (now - last < 1500) return;
    last = now;
    rpc('exam_log_exit', { p_token: tok(), p_exam_id: EXAM }).then(function (r) {
      if (!r || !r.ok) return;
      EXITS = r.exits || EXITS + 1;
      var c = document.getElementById('tmChip');
      if (!c) { chip(); c = document.getElementById('tmChip'); }
      if (c) { c.textContent = 'خروجات: ' + ar(EXITS); c.classList.add('hot'); }
      toast(EXITS);
    });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) logExit(); });
  window.addEventListener('blur', logExit);
  /* ---------- boot ---------- */
  /* celebration sound + message when the attempt is submitted */
  var DID = false;
  function celebrate() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var ac = new AC(); var t0 = ac.currentTime + 0.03;
      var master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination);
      var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400; lp.connect(master);
      function brass(f, s, d, amp) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sawtooth'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + s);
        g.gain.exponentialRampToValueAtTime(amp, t0 + s + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + s + d);
        o.connect(g); g.connect(lp);
        o.start(t0 + s); o.stop(t0 + s + d + 0.03);
      }
      function kick(s, amp) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(150, t0 + s);
        o.frequency.exponentialRampToValueAtTime(45, t0 + s + 0.14);
        g.gain.setValueAtTime(amp, t0 + s);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + s + 0.20);
        o.connect(g); g.connect(master);
        o.start(t0 + s); o.stop(t0 + s + 0.22);
      }
      function noise(s, d, amp, freq, q) {
        var n = Math.floor(ac.sampleRate * d), buf = ac.createBuffer(1, n, ac.sampleRate), ch = buf.getChannelData(0);
        for (var i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
        var src = ac.createBufferSource(); src.buffer = buf;
        var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq || 2200; bp.Q.value = q || 0.9;
        var g = ac.createGain(); g.gain.setValueAtTime(amp, t0 + s); g.gain.exponentialRampToValueAtTime(0.0001, t0 + s + d);
        src.connect(bp); bp.connect(g); g.connect(master);
        src.start(t0 + s); src.stop(t0 + s + d);
      }
      brass(523.25, 0.00, 0.16, 0.20); brass(659.25, 0.00, 0.16, 0.16); brass(783.99, 0.00, 0.16, 0.14);
      kick(0.00, 0.55);
      brass(392.00, 0.16, 0.11, 0.18); brass(440.00, 0.28, 0.11, 0.19); brass(493.88, 0.40, 0.11, 0.20);
      noise(0.16, 0.09, 0.18, 2400, 1.1); noise(0.40, 0.09, 0.20, 2400, 1.1);
      brass(523.25, 0.50, 0.14, 0.22); brass(659.25, 0.50, 0.14, 0.18); brass(783.99, 0.50, 0.14, 0.16);
      kick(0.50, 0.60);
      brass(523.25, 0.66, 0.95, 0.18); brass(659.25, 0.66, 0.95, 0.16);
      brass(783.99, 0.66, 0.95, 0.15); brass(1046.50, 0.68, 0.90, 0.15);
      kick(0.66, 0.70); noise(0.66, 0.22, 0.22, 3000, 0.7);
      var k = 0, s2 = 0.66;
      while (s2 < 2.15) { if (k % 2 === 0) kick(s2, 0.30); else noise(s2, 0.10, 0.16, 2400, 1.1); s2 += 0.17; k++; }
      var c = 0.80;
      while (c < 2.30) { noise(c, 0.05, 0.10 + Math.random() * 0.08, 2600, 0.8); c += 0.02 + Math.random() * 0.02; }
      setTimeout(function () { try { ac.close(); } catch (e) {} }, 3200);
    } catch (e) {}
  }
  function finished() {
    var w = document.getElementById('runWrap'), r = document.getElementById('resWrap');
    if (!r || !w) return;
    if (!w.classList.contains('hide')) { DID = false; return; }
    if (r.classList.contains('hide') || DID) return;
    DID = true;
    celebrate();
    var t = document.getElementById('tmDone');
    if (!t) {
      t = document.createElement('div'); t.id = 'tmDone'; t.className = 'tm-need'; document.body.appendChild(t);
    }
    t.innerHTML = '<p class="tm-need-t">خلصت! إجاباتك اتسجلت — استنى النتيجة بعد القفل</p>';
    t.style.display = 'block';
    setTimeout(function () { t.style.display = 'none'; }, 5000);
  }
  /* gate: the competition cannot start before a team is picked */
  function needTeam() {
    var el = document.getElementById('tmNeed');
    if (!el) {
      el = document.createElement('div');
      el.id = 'tmNeed'; el.className = 'tm-need';
      el.innerHTML = '<p class="tm-need-t">اختار فريقك الأول عشان تبدأ المسابقة</p>' +
        '<button type="button" class="tm-need-b">روح لاختيار الفريق</button>';
      document.body.appendChild(el);
      el.querySelector('.tm-need-b').onclick = function () {
        el.style.display = 'none';
        var c = document.getElementById('tmCard');
        if (!c) return;
        c.scrollIntoView({ behavior: 'smooth', block: 'center' });
        c.classList.add('tm-hi');
        setTimeout(function () { c.classList.remove('tm-hi'); }, 1800);
      };
    }
    el.style.display = 'block';
  }
  function startBlock(e) {
    if (!TEAMKNOWN || MYTEAM) return;
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var card = b.closest('.card') || b.parentNode;
    if (!card || (card.textContent || '').indexOf('مسابقة العربي') < 0) return;
    e.preventDefault(); e.stopPropagation();
    needTeam();
  }
  document.addEventListener('click', startBlock, true);
  /* deep link from the home board: /exam.html#comp */
  function jumpHash() {
    if (window.__tmJump) return;
    var h = (location.hash || '').toLowerCase();
    if (h !== '#comp' && h !== '#team') return;
    var wrap = document.getElementById('listWrap');
    if (!wrap || wrap.classList.contains('hide')) return;
    var c = document.getElementById('tmCard');
    if (!c) return;
    window.__tmJump = true;
    setTimeout(function () {
      c.scrollIntoView({ behavior: 'smooth', block: 'center' });
      c.classList.add('tm-hi');
      setTimeout(function () { c.classList.remove('tm-hi'); }, 2000);
    }, 300);
  }
  /* keep the card in sync with the current account */
  function sync() {
    if (!document.getElementById('list')) return;
    var card = document.getElementById('tmCard');
    if (!tok()) { if (card && card.parentNode) card.parentNode.removeChild(card); return; }
    if (!card) { teamCard(); return; }
    if (card.dataset.tk !== tok()) refresh(card);
  }
  function boot() {
    style();
    if (!document.getElementById('list')) { setTimeout(boot, 800); return; }
    sync();
    whenLine();
    startGuard();
    jumpHash();
    setInterval(function () { sync(); jumpHash(); finished(); }, 2000);
    setInterval(whenLine, 2500);
    setInterval(startGuard, 2500);
    setInterval(function () { if (running()) chip(); }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

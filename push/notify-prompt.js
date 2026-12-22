/* أبطال الثانوية العامة — نافذة تفعيل الإشعارات (أول زيارة) */
(function () {
  if (window.__abtalNotifyPrompt) return;
  window.__abtalNotifyPrompt = true;
  var KEY = 'abtal_np_v1';
  var WEEK = 7 * 24 * 60 * 60 * 1000;
  var DELAY = 1600;
  var EXCLUDE_VIEWS = ['quiz', 'exams'];
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function ev(n) { try { var g = window.goatcounter; if (g && g.count) g.count({ path: 'np-' + n, title: n, event: true }); } catch (e) {} }
  function permDeniedOnce() {
    try {
      if (!('Notification' in window) || Notification.permission !== 'denied') return;
      if (sessionStorage.getItem('abtal_np_denied') === '1') return;
      sessionStorage.setItem('abtal_np_denied', '1');
      ev('perm-denied');
    } catch (e) {}
  }
  function isIOS() { var ua = navigator.userAgent || ''; return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function isStandalone() { return window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches); }
  function excluded() {
    if (/exam/i.test(location.pathname)) return true;
    if (document.body && document.body.dataset && document.body.dataset.examActive === '1') return true;
    for (var i = 0; i < EXCLUDE_VIEWS.length; i++) { var v = document.querySelector('.view[data-v="' + EXCLUDE_VIEWS[i] + '"]'); if (v && v.offsetParent !== null) return true; }
    return false;
  }
  function alreadyOn() { try { var s = window.OneSignal && window.OneSignal.User && window.OneSignal.User.PushSubscription; if (s && s.optedIn) { write({ on: true }); return true; } } catch (e) {} return false; }
  var CSS = '' +
    '#abtalNP{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;justify-content:center;padding:0 12px calc(12px + env(safe-area-inset-bottom));pointer-events:none;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif}' +
    '#abtalNP .np-card{pointer-events:auto;width:100%;max-width:420px;background:#fff;border:1px solid #e7e3de;border-radius:18px;box-shadow:0 12px 34px rgba(20,20,40,.18);padding:16px 16px 14px;transform:translateY(16px);opacity:0;transition:transform .28s ease,opacity .28s ease}' +
    '#abtalNP.np-in .np-card{transform:none;opacity:1}' +
    '#abtalNP .np-ico{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#1d4ed8,#7c3aed);font-size:20px;margin-bottom:10px}' +
    '#abtalNP .np-t{font-size:17px;font-weight:800;color:#1f1f1f;margin:0 0 6px;line-height:1.45}' +
    '#abtalNP .np-s{font-size:14px;color:#6b6b6b;margin:0 0 12px;line-height:1.6}' +
    '#abtalNP .np-steps{margin:0 0 12px;padding:0;list-style:none;font-size:13.5px;color:#1f1f1f;line-height:1.9}' +
    '#abtalNP .np-steps li{display:flex;gap:8px;align-items:flex-start}' +
    '#abtalNP .np-steps b{flex:0 0 20px;height:20px;border-radius:50%;background:#eef2ff;color:#1d4ed8;font-size:12px;display:flex;align-items:center;justify-content:center;margin-top:3px}' +
    '#abtalNP .np-go{display:block;width:100%;border:0;border-radius:14px;padding:14px;font:inherit;font-size:16px;font-weight:800;color:#fff;background:linear-gradient(135deg,#1d4ed8,#7c3aed);box-shadow:0 6px 18px rgba(29,78,216,.28);cursor:pointer}' +
    '#abtalNP .np-go:active{transform:translateY(1px)}' +
    '#abtalNP .np-later{display:block;width:100%;margin-top:8px;border:0;background:none;font:inherit;font-size:14px;color:#6b6b6b;padding:8px;cursor:pointer}' +
    '#abtalNP .np-msg{font-size:13px;color:#b45309;margin:8px 0 0;text-align:center}' +
    'html.dark #abtalNP .np-card{background:#1e1a30;border-color:#3b3358;box-shadow:0 12px 34px rgba(0,0,0,.5)}' +'html.dark #abtalNP .np-t{color:#ece9f7}' +'html.dark #abtalNP .np-s,html.dark #abtalNP .np-later{color:#a8a3bd}' +'html.dark #abtalNP .np-steps{color:#ece9f7}' +'html.dark #abtalNP .np-steps b{background:rgba(255,255,255,.08);color:#b9c2ff}' +'html.dark #abtalNP .np-msg{color:#fbbf24}';
  function build(iosMode) {
    var wrap = document.createElement('div');
    wrap.id = 'abtalNP';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', 'تفعيل الإشعارات');
    var steps = iosMode ? '<ul class="np-steps">' +
          '<li><b>١</b><span>افتح الموقع من متصفح Safari</span></li>' +
          '<li><b>٢</b><span>اضغط زرار «مشاركة» (المربع اللي فوقه سهم)</span></li>' +
          '<li><b>٣</b><span>اختار «إضافة إلى الشاشة الرئيسية»</span></li>' +
          '<li><b>٤</b><span>افتح الموقع من الأيقونة اللي اتضافت، وفعّل الإشعارات من هناك</span></li>' +
        '</ul>' : '';
    wrap.innerHTML = '<div class="np-card">' +
        '<div class="np-ico">🔔</div>' +
        '<p class="np-t">' + (iosMode ? 'عشان الإشعارات توصلك على الآيفون' : 'متضيّعش امتحان النهاردة') + '</p>' +
        '<p class="np-s">' + (iosMode ? 'الإشعارات على الآيفون بتشتغل بس لما الموقع يبقى على الشاشة الرئيسية. الخطوات ٤ بس:' : 'فعّل الإشعارات: تذكير قبل كل امتحان ولحظة ما يبدأ، وأذكار كل ٣ ساعات. تقدر تقفلها في أي وقت من صفحة حسابك.') + '</p>' +
        steps +
        '<button class="np-go" type="button">' + (iosMode ? 'تمام، هعمل كده' : 'فعّل الإشعارات') + '</button>' +
        '<button class="np-later" type="button">' + (iosMode ? 'مش دلوقتي' : 'تجاهل') + '</button>' +
        '<p class="np-msg" hidden></p></div>';
    return wrap;
  }
  function close(wrap) { wrap.classList.remove('np-in'); setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 300); }
  function show() {
    var st = read();
    if (st.on) return;
    if (st.dismissed && Date.now() - st.dismissed < WEEK) return;
    if (excluded()) return;
    if (alreadyOn()) return;
    if (sessionStorage.getItem('abtal_np_shown') === '1') return;
    sessionStorage.setItem('abtal_np_shown', '1');
    var iosMode = isIOS() && !isStandalone();
    var wrap = build(iosMode);
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    document.body.appendChild(wrap);
    ev('shown');
    if (iosMode) ev('ios-steps');
    requestAnimationFrame(function () { wrap.classList.add('np-in'); });
    var msg = wrap.querySelector('.np-msg');
    wrap.querySelector('.np-later').addEventListener('click', function () { ev('later'); write({ dismissed: Date.now() }); close(wrap); });
    wrap.querySelector('.np-go').addEventListener('click', function () {
      ev('go');
      if (iosMode) { write({ dismissed: Date.now() }); close(wrap); return; }
      if (!('Notification' in window)) { write({ dismissed: Date.now() }); close(wrap); return; }
      if (Notification.permission === 'denied') { ev('blocked'); msg.hidden = false; msg.textContent = 'الإشعارات متقفلة من إعدادات المتصفح. افتح إعدادات الموقع واسمح بالإشعارات، وبعدين حدّث الصفحة.'; return; }
      var done = function (ok) { ev(ok ? 'granted' : 'denied'); if (ok) { write({ on: true }); close(wrap); } else { msg.hidden = false; msg.textContent = 'مفيش مشكلة، تقدر تفعّلها في أي وقت من صفحة حسابك.'; } };
      try {
        var OS = window.OneSignal;
        if (!OS || !OS.Notifications) { msg.hidden = false; msg.textContent = 'الإشعارات لسه بتتجهّز، جرّب تاني بعد ثانية.'; return; }
        OS.Notifications.requestPermission().then(function (granted) { if (!granted) return done(false); try { OS.User.PushSubscription.optIn(); } catch (e) {} done(true); }).catch(function () { done(false); });
      } catch (e) { done(false); }
    });
  }
  // البوابة (دعاء طلب العلم + بوابة الدخول) لازم تتقفل الأول — مفيش نافذة فوقها
  function gateOpen() {
    var ids = ['gate', 'authgate'];
    for (var i = 0; i < ids.length; i++) {
      var g = document.getElementById(ids[i]);
      if (!g) continue;
      var cs = getComputedStyle(g);
      var r = g.getBoundingClientRect();
      var op = parseFloat(cs.opacity);
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && (isNaN(op) || op > 0.05) && r.height > 0) return true;
    }
    return false;
  }

  function start() {
    permDeniedOnce();
    var tries = 0;
    (function waitGate() {
      if (gateOpen() && tries < 4500) { tries++; setTimeout(waitGate, 150); return; }
      setTimeout(function () {
        if (document.visibilityState !== 'visible') { document.addEventListener('visibilitychange', function once() { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', once); show(); } }); return; }
        show();
      }, DELAY);
    })();
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') start(); else document.addEventListener('DOMContentLoaded', start);
})();

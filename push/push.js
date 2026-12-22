/* أبطال الثانوية العامة — OneSignal notifications, on/off switch on the account page */
(function () {
  if (window.__abtalPush) return;
  window.__abtalPush = true;

  var APP_ID = '1418a933-2b8a-4669-a80e-1d4bbe6a617a';
  var OS = null;
  var btn = null;
  var stateEl = null;
  var busy = false;

  function els() {
    if (!btn) btn = document.getElementById('abtalPushBtn');
    if (!stateEl) stateEl = document.getElementById('abtalPushState');
    return !!(btn && stateEl);
  }

  function setState(t) {
    if (!stateEl) return;
    t = t || '';
    stateEl.textContent = t;
    stateEl.style.display = t ? '' : 'none';
  }

  function perm() {
    return ('Notification' in window) ? Notification.permission : 'unsupported';
  }

  function sub() {
    try { return (OS && OS.User && OS.User.PushSubscription) || null; } catch (e) { return null; }
  }

  function isOn() {
    var s = sub();
    return !!(s && s.optedIn);
  }

  function unsupportedReason() {
    var ua = navigator.userAgent || '';
    var iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var standalone = window.navigator.standalone === true;
    if (iOS && !standalone) return 'ios';
    if (!('Notification' in window) || !('serviceWorker' in navigator)) return 'no-support';
    return '';
  }

  var IOS_HINT = 'عشان توصلك الإشعارات على الآيفون: افتح الموقع من Safari، اضغط «مشاركة»، واختار «إضافة إلى الشاشة الرئيسية»، وبعدين افتحه من الأيقونة.';
  var BLOCKED_HINT = 'الإشعارات متقفلة من المتصفح: افتح إعدادات الموقع في المتصفح، اسمح بالإشعارات، وبعدين حدّث الصفحة.';

  function paint() {
    if (!els()) return;
    btn.hidden = false;
    btn.disabled = false;
    btn.classList.remove('is-on');

    var why = unsupportedReason();
    if (why === 'ios') { btn.hidden = true; setState(IOS_HINT); return; }
    if (why === 'no-support' || perm() === 'unsupported') {
      btn.hidden = true;
      setState('المتصفح ده مش بيدعم الإشعارات.');
      return;
    }
    if (perm() === 'denied') { btn.hidden = true; setState(BLOCKED_HINT); return; }

    if (!OS) { btn.textContent = 'فعّل الإشعارات'; setState(''); return; }

    if (isOn()) {
      btn.textContent = 'اقفل الإشعارات';
      btn.classList.add('is-on');
      setState('الإشعارات شغالة ✅');
      return;
    }
    btn.textContent = 'فعّل الإشعارات';
    setState(perm() === 'granted' ? 'الإشعارات مقفولة. تقدر تفعّلها تاني في أي وقت.' : '');
  }

  function afterChange() {
    setTimeout(paint, 500);
    setTimeout(paint, 1800);
  }

  function turnOn() {
    var s = sub();
    if (!s) return;
    try { s.optIn(); } catch (e) {}
    afterChange();
  }

  function turnOff() {
    var s = sub();
    if (!s) return;
    try { s.optOut(); } catch (e) {}
    afterChange();
  }

  function toggle() {
    if (busy) return;
    if (!OS) { setState('الإشعارات لسه بتتجهّز. جرّب تاني بعد ثانية.'); return; }
    if (isOn()) {
      busy = true;
      setState('بنقفل الإشعارات…');
      turnOff();
      setTimeout(function () { busy = false; paint(); }, 700);
      return;
    }
    busy = true;
    if (perm() !== 'granted') {
      OS.Notifications.requestPermission().then(function (granted) {
        busy = false;
        if (granted) { setState('ثانية واحدة…'); turnOn(); }
        else paint();
      }).catch(function () {
        busy = false;
        setState('مش قادرين نطلب الإذن دلوقتي. جرّب تحدّث الصفحة.');
      });
      return;
    }
    setState('ثانية واحدة…');
    turnOn();
    setTimeout(function () { busy = false; paint(); }, 700);
  }

  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(function (OneSignal) {
    OS = OneSignal;
    var why = unsupportedReason();
    if (why === 'ios') { if (els()) { btn.hidden = true; setState(IOS_HINT); } return; }
    if (why === 'no-support') { paint(); return; }
    OneSignal.init({
      appId: APP_ID,
      serviceWorkerPath: 'push/onesignal/OneSignalSDKWorker.js',
      serviceWorkerParam: { scope: '/push/onesignal/' },
      promptOptions: { slidedown: { enabled: false, autoPrompt: false }, native: { enabled: false } }
    }).then(function () {
      paint();
      try { OneSignal.User.PushSubscription.addEventListener('change', paint); } catch (e) {}
      try { OneSignal.Notifications.addEventListener('permissionChange', paint); } catch (e) {}
      document.addEventListener('visibilitychange', function () { if (!document.hidden) paint(); });
    }).catch(function () {
      if (els()) setState('مش قادرين نحمّل الإشعارات دلوقتي. جرّب تحدّث الصفحة.');
    });
  });

  document.addEventListener('DOMContentLoaded', function () {
    if (els() && btn) btn.addEventListener('click', toggle);
    paint();
  });
})();
/* قسم المسابقة: تحميل لوبي العد التنازلي على الصفحة الرئيسية */
(function () {
  function load() {
    if (document.querySelector('.hx-banner') && !document.getElementById('liveBoard') && !document.getElementById('teamBoardLoader')) {
      var s = document.createElement('script');
      s.id = 'teamBoardLoader';
      s.src = '/team-board.js?v=5';
      s.defer = true;
      document.head.appendChild(s);
    }
    if (document.getElementById('list') && !document.getElementById('teamUiLoader')) {
      var u = document.createElement('script');
      u.id = 'teamUiLoader';
      u.src = '/exam-team.js?v=1';
      u.defer = true;
      document.head.appendChild(u);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();


/* first-visit notifications prompt (home page only) */
(function () {
  if (!/^\/(index\.html)?$/.test(location.pathname)) return;
  if (document.getElementById('abtalNpLoader')) return;
  var s = document.createElement('script');
  s.id = 'abtalNpLoader';
  s.src = '/push/notify-prompt.js?v=3';
  s.defer = true;
  document.head.appendChild(s);
})();


/* قياس تغطية الإشعارات: نربط جهاز الطالب بحسابه (من غير أي تغيير في الشكل) */
(function () {
  var SBU = 'https://zcamgbtmwwwcumidavut.supabase.co', SBK = 'sb_publishable_lbWa2CPFnC4nJPpouyFmvg_WLETxd_M';
  var TK = 'abtal-exam-token', SENT = 'abtal_push_sent';
  function tok() { try { return localStorage.getItem(TK); } catch (e) { return null; } }
  function pushId() { try { var s = window.OneSignal && OneSignal.User && OneSignal.User.PushSubscription; return (s && s.id) ? s.id : null; } catch (e) { return null; } }
  function send() {
    var t = tok(), id = pushId();
    if (!t || !id) return false;
    var last = null; try { last = localStorage.getItem(SENT); } catch (e) {}
    if (last === id) return true;
    fetch(SBU + '/rest/v1/rpc/exam_set_push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SBK, Authorization: 'Bearer ' + SBK },
      body: JSON.stringify({ p_token: t, p_push_id: id })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) { try { localStorage.setItem(SENT, id); } catch (e) {} }
    }).catch(function () {});
    return true;
  }
  var tries = 0;
  var timer = setInterval(function () { tries++; if (send() || tries > 20) clearInterval(timer); }, 1500);
  try { OneSignal.User.PushSubscription.addEventListener('change', function () { send(); }); } catch (e) {}
})();

/* أبطال الثانوية العامة — OneSignal notifications, button on the account page */
(function () {
  if (window.__abtalPush) return;
  window.__abtalPush = true;

  var APP_ID = '1418a933-2b8a-4669-a80e-1d4bbe6a617a';
  var OS = null;
  var btn = null;
  var stateEl = null;

  function els() {
    if (!btn) btn = document.getElementById('abtalPushBtn');
    if (!stateEl) stateEl = document.getElementById('abtalPushState');
    return !!(btn && stateEl);
  }

  function perm() {
    return ('Notification' in window) ? Notification.permission : 'unsupported';
  }

  function subId() {
    try { return (OS && OS.User && OS.User.PushSubscription && OS.User.PushSubscription.id) || ''; } catch (e) { return ''; }
  }

  function unsupportedReason() {
    var ua = navigator.userAgent || '';
    var iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var standalone = window.navigator.standalone === true;
    if (iOS && !standalone) return 'ios';
    if (!('Notification' in window) || !('serviceWorker' in navigator)) return 'no-support';
    return '';
  }

  function paint() {
    if (!els()) return;
    var p = perm();
    btn.disabled = false;
    btn.hidden = false;
    btn.classList.remove('is-on');

    if (p === 'unsupported') {
      btn.hidden = true;
      stateEl.textContent = 'المتصفح ده مش بيدعم الإشعارات.';
      return;
    }
    if (p === 'denied') {
      btn.textContent = 'الإشعارات متقفلة';
      btn.disabled = true;
      stateEl.textContent = 'الإشعارات مرفوضة من إعدادات المتصفح. فعّلها من إعدادات الموقع في المتصفح، وبعدين حدّث الصفحة.';
      return;
    }
    if (p === 'granted' && subId()) {
      btn.textContent = 'الإشعارات مفعّلة ✅';
      btn.disabled = true;
      btn.classList.add('is-on');
      stateEl.textContent = 'هنبعتلك تنبيه كل يوم ١٠ بالليل أول ما امتحان اليوم يبدأ.';
      return;
    }
    btn.textContent = p === 'granted' ? 'جاري التفعيل…' : 'فعّل الإشعارات';
    btn.disabled = p === 'granted';
    stateEl.textContent = p === 'granted'
      ? 'ثانية واحدة…'
      : 'دوسة واحدة بس، وهنبعتلك تنبيه كل يوم ١٠ بالليل أول ما امتحان اليوم يبدأ.';
  }

  var clicked = false;
  function subscribe() {
    clicked = true;
    if (!OS) {
      if (stateEl) stateEl.textContent = 'الإشعارات لسه بتتجهّز. جرّب تاني بعد ثانية.';
      return;
    }
    OS.Notifications.requestPermission().then(function () {
      setTimeout(paint, 900);
      setTimeout(paint, 3000);
    }).catch(function () {
      if (stateEl) stateEl.textContent = 'مش قادرين نطلب الإذن دلوقتي. جرّب تحدّث الصفحة.';
    });
  }

  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(function (OneSignal) {
    OS = OneSignal;
    var why = unsupportedReason();
    if (why === 'ios') {
      if (els()) {
        btn.hidden = true;
        stateEl.textContent = 'عشان توصلك الإشعارات على الآيفون: افتح الموقع من Safari، اضغط «مشاركة»، واختار «إضافة إلى الشاشة الرئيسية»، وبعدين افتحه من الأيقونة.';
      }
      return;
    }
    if (why === 'no-support') { paint(); return; }
    OneSignal.init({
      appId: APP_ID,
      serviceWorkerPath: 'push/onesignal/OneSignalSDKWorker.js',
      serviceWorkerParam: { scope: '/push/onesignal/' },
      promptOptions: { slidedown: { enabled: false, autoPrompt: false }, native: { enabled: false } }
    }).then(function () {
      paint();
      if (perm() === 'granted') setTimeout(paint, 1500);
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) paint();
      });
    }).catch(function () {
      if (els() && clicked) stateEl.textContent = 'مش قادرين نفعّل الإشعارات دلوقتي. جرّب تحدّث الصفحة.';
    });
  });

  document.addEventListener('DOMContentLoaded', function () {
    if (els() && btn) btn.addEventListener('click', subscribe);
    paint();
  });
})();

<script>
(function () {
  if (window.__abtalPush) return;            // ميحصلش تهيئة مرتين
  window.__abtalPush = true;

  var APP_ID = '1418a933-2b8a-4669-a80e-1d4bbe6a617a';
  var OS = null;
  var box, btn, stateEl;

  function els() {
    box = document.getElementById('abtalPush');
    btn = document.getElementById('abtalPushBtn');
    stateEl = document.getElementById('abtalPushState');
    return !!(box && btn && stateEl);
  }

  // النص والزرار حسب الحالة
  function paint() {
    if (!els()) return;
    box.hidden = false;
    var perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    var subId = '';
    try { subId = (OS && OS.User && OS.User.PushSubscription && OS.User.PushSubscription.id) || ''; } catch (e) {}

    box.classList.remove('is-on');
    btn.disabled = false;

    if (perm === 'unsupported') {
      btn.hidden = true;
      stateEl.textContent = 'المتصفح ده مش بيدعم الإشعارات.';
      return;
    }
    if (perm === 'denied') {
      btn.disabled = true;
      btn.textContent = 'الإشعارات متقفلة';
      stateEl.textContent = 'الإشعارات مرفوضة من إعدادات المتصفح. افتح إعدادات الموقع في المتصفح وفعّل الإشعارات، وبعدين حدّث الصفحة.';
      return;
    }
    if (perm === 'granted' && subId) {
      box.classList.add('is-on');
      btn.textContent = 'الإشعارات مفعّلة ✅';
      btn.disabled = true;
      stateEl.textContent = 'هنبعتلك إشعار كل يوم ١٠ بالليل أول ما امتحان اليوم يبدأ.';
      return;
    }
    // لسه محتاج إذن، أو الإذن ممنوح والسكربت لسه بيسجّل
    btn.hidden = false;
    btn.textContent = perm === 'granted' ? 'جاري التفعيل…' : 'اسمح بالإشعارات';
    btn.disabled = perm === 'granted';
    stateEl.textContent = perm === 'granted'
      ? 'ثانية واحدة…'
      : 'دوس الزرار ووافق على طلب الإشعارات مرة واحدة.';
  }

  function subscribe() {
    if (!OS) return;
    OS.Notifications.requestPermission().then(function () {
      setTimeout(paint, 1200);
      setTimeout(paint, 4000);
    }).catch(function () { paint(); });
  }

  // لو المتصفح مش بيدعم، أو iOS Safari مش متسطّب على الشاشة الرئيسية
  function unsupportedReason() {
    var ua = navigator.userAgent || '';
    var iOS = /iPad|iPhone|iPod/.test(ua);
    var standalone = window.navigator.standalone === true;
    if (iOS && !standalone) return 'ios';
    if (!('Notification' in window) || !('serviceWorker' in navigator)) return 'no-support';
    return '';
  }

  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(function (OneSignal) {
    OS = OneSignal;
    var why = unsupportedReason();
    if (why === 'ios') {
      els();
      box.hidden = false;
      btn.hidden = true;
      stateEl.textContent = 'عشان توصلك الإشعارات على الآيفون: افتح الموقع من Safari، اضغط «مشاركة»، واختار «إضافة إلى الشاشة الرئيسية»، وبعدين افتحه من الأيقونة.';
      return;
    }
    if (why === 'no-support') { els(); paint(); return; }

    OneSignal.init({
      appId: APP_ID,
      serviceWorkerPath: 'push/onesignal/OneSignalSDKWorker.js',
      serviceWorkerParam: { scope: '/push/onesignal/' },
      // مفيش برومبت تلقائي: الإذن بيطلب من الزرار بس
      promptOptions: { slidedown: { enabled: false, autoPrompt: false }, native: { enabled: false } }
    }).then(function () {
      els();
      paint();
      if (Notification.permission === 'granted') setTimeout(paint, 1500);
      btn.addEventListener('click', subscribe);
      // لو رجع من إعدادات المتصفح وفعّل الإذن
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) paint();
      });
    }).catch(function () {
      els();
      box.hidden = false;
      btn.hidden = true;
      stateEl.textContent = 'مش قادرين نفعّل الإشعارات دلوقتي. جرّب تحدّث الصفحة.';
    });
  });
})();


window.__abtalPushPaint = (typeof paint === 'function') ? paint : null;

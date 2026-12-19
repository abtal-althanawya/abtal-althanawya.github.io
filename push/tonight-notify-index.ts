// إشعارات امتحانات الموقع — نسخة Supabase Edge Function
// بتشتغل من pg_cron كل ١٠ دقايق في نافذة المساء، وبتقرر بنفسها:
//   الساعة ٨–٩ بالليل (القاهرة) → تذكير بأسماء امتحانات النهاردة
//   الساعة ١٠–١١ بالليل → «الامتحان بدأ» من غير أسماء
// المصدر الأساسي: push/schedule.json (سطر لكل ليلة فيها امتحان).
// لو مفيش سطر لتاريخ النهاردة، بنرجع لكروت الصفحة الرئيسية (tn-card / exwrap).
// قاعدة: أي امتحان بيتضاف على exam.html لازم يتضاف معاه كارت tn-card في index.html، ويفضل كمان سطر في schedule.json.
// مفيش إرسال لو مفيش امتحان متسجل على الموقع بتاريخ النهاردة.
// الـguard: قبل أي إرسال بنسأل OneSignal لو الرسالة دي اتبعتت النهاردة، فمفيش تكرار
// حتى لو الـcron اشتغل كذا مرة أو جيت هاب اشتغل في نفس الوقت.

const SITE = 'https://abtal-althanawya.github.io/';
const TZ = 'Africa/Cairo';

function cairoNow() {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  });
  const p = Object.fromEntries(fmt.formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}

function todayExams(html, dateStr) {
  const long = [];
  const short = [];
  for (const c of html.split('<article').slice(1)) {
    if (!/class="[^"]*tn-card/.test(c)) continue;
    const d = (c.match(/data-night="([^"]+)"/) || [])[1];
    if (d !== dateStr) continue;
    const sh = (c.match(/data-short="([^"]+)"/) || [])[1];
    const nm = (c.match(/class="tn-name">([^<]+)</) || [])[1];
    const name = (sh || nm || '').trim();
    if (name && !short.includes(name)) short.push(name);
  }
  for (const c of html.split('<div class="exwrap').slice(1)) {
    const d = (c.match(/data-date="([^"]+)"/) || [])[1];
    const n = (c.match(/abtal-card-name">([^<]+)</) || [])[1];
    const isSiteCta = /href="exam\.html"/.test(c) || /امتحن من هنا/.test(n || '');
    if (d === dateStr && n && !isSiteCta) {
      const name = n.trim();
      if (name && !long.includes(name)) long.push(name);
    }
  }
  return short.length ? short : long;
}

async function scheduleNames(dateStr) {
  // المصدر الأساسي: ملف ثابت في الريبو، بيتحدث مع كل ليلة فيها امتحان
  try {
    const res = await fetch(`${SITE}push/schedule.json?v=${Date.now()}`, { headers: { 'cache-control': 'no-cache' } });
    if (!res.ok) return { names: [], found: false };
    const j = await res.json();
    const row = (j.nights || []).find((n) => n && n.day === dateStr);
    if (!row) return { names: [], found: false };
    const names = (row.names || []).map((s) => String(s).trim()).filter(Boolean);
    return { names: [...new Set(names)], found: true };
  } catch (e) {
    console.log('schedule read failed', e.message);
    return { names: [], found: false };
  }
}

function buildMessage(mode, exams, minsLeft) {
  if (mode === 'reminder') {
    const head = exams.length > 1 ? 'امتحانات النهاردة' : 'امتحان النهاردة';
    const list = exams.map((e) => `«${e}»`).join(' و');
    const left = minsLeft >= 90 ? 'باقي ساعتين تقريبًا' : minsLeft >= 50 ? 'باقي ساعة تقريبًا'
      : minsLeft >= 25 ? 'فاضل نص ساعة تقريبًا' : minsLeft > 0 ? 'فاضل شوية' : 'على وشك يبدأ';
    return {
      title: `${head} 📚`,
      body: `${head} 📚\n${list}\nالامتحان بيبدأ ١٠ بالليل، ${left}. خد لفة سريعة على المنهج ويلا.`,
    };
  }
  if (mode === 'test') {
    return { title: 'تجربة إشعارات ✅', body: 'دي رسالة تجربة من الموقع، مش امتحان. لو وصلتك، يبقى الإشعارات شغالة تمام.' };
  }
  return { title: 'الامتحان بدأ 🔥', body: 'الامتحان بدأ 🔥\nيا بطل خش امتحن 🔥' };
}

async function alreadySent(appId, apiKey, mode, dateStr) {
  try {
    const res = await fetch(`https://api.onesignal.com/notifications?app_id=${appId}&limit=50`, {
      headers: { Authorization: `Key ${apiKey}` },
    });
    if (!res.ok) return false;
    const j = await res.json();
    return (j.notifications || []).some((n) => {
      const d = (n && n.data) || {};
      return d.abtal === mode && d.day === dateStr;
    });
  } catch (e) {
    console.log('dedupe check failed', e.message);
    return false;
  }
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const key = req.headers.get('x-cron-key') || url.searchParams.get('key') || '';
  const APP_ID = Deno.env.get('ONESIGNAL_APP_ID');
  const API_KEY = Deno.env.get('ONESIGNAL_API_KEY');
  const CRON_KEY = Deno.env.get('CRON_KEY');

  if (!CRON_KEY || key !== CRON_KEY) {
    return new Response(JSON.stringify({ ok: false, error: 'unauthorized' }), { status: 401 });
  }
  if (!APP_ID || !API_KEY) {
    return new Response(JSON.stringify({ ok: false, error: 'missing onesignal env' }), { status: 500 });
  }

  const force = (url.searchParams.get('force') || '').toLowerCase();
  const { date, hour } = cairoNow();
  let mode = null;
  if (hour === 20 || hour === 21) mode = 'reminder';
  else if (hour === 22 || hour === 23) mode = 'start';
  if (force === 'start' || force === 'reminder' || force === 'test') mode = force;
  if (!mode) {
    return Response.json({ ok: true, skipped: 'outside window', date, hour });
  }

  let exams = [];
  let source = 'schedule';
  const sched = await scheduleNames(date);
  if (sched.names.length) {
    exams = sched.names;
  } else {
    source = 'html';
    try {
      const res = await fetch(`${SITE}?v=${Date.now()}`, { headers: { 'cache-control': 'no-cache' } });
      if (!res.ok) throw new Error(`site ${res.status}`);
      exams = todayExams(await res.text(), date);
    } catch (e) {
      return Response.json({ ok: false, error: `site fetch failed: ${e.message}`, date, hour, mode }, { status: 502 });
    }
  }

  if (!exams.length && mode !== 'test') {
    return Response.json({ ok: true, skipped: 'no exam today', source, date, hour, mode });
  }
  if (await alreadySent(APP_ID, API_KEY, mode, date)) {
    return Response.json({ ok: true, skipped: 'already sent', source, date, hour, mode });
  }

  const minsLeft = 22 * 60 - (Number(new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date()).filter((p) => p.type === 'hour' || p.type === 'minute')
    .reduce((acc, p) => acc + (p.type === 'hour' ? Number(p.value) * 60 : Number(p.value)), 0)));
  const msg = buildMessage(mode, exams, minsLeft);

  const payload = {
    app_id: APP_ID,
    target_channel: 'push',
    included_segments: ['Total Subscriptions'],
    headings: { en: msg.title, ar: msg.title },
    contents: { en: msg.body, ar: msg.body },
    data: { abtal: mode, day: date },
    url: SITE,
    chrome_web_icon: `${SITE}icon-192.png`,
    firefox_icon: `${SITE}icon-192.png`,
  };

  const send = await fetch('https://api.onesignal.com/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Key ${API_KEY}` },
    body: JSON.stringify(payload),
  });
  const body = await send.text();
  return Response.json({ ok: send.ok, status: send.status, mode, source, date, exams, onesignal: body.slice(0, 400) });
});

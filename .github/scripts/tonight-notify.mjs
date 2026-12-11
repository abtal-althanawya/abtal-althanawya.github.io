// إشعارات امتحانات النهاردة — كل يوم بتوقيت القاهرة
//   الساعة ٨ بالليل: تذكير («امتحانات النهاردة … باقي ساعتين»)
//   الساعة ١٠ بالليل: بدء الامتحان («الامتحان بدأ …»)
// بيقرا امتحانات النهاردة من صفحة الموقع نفسها، ولو فيه ملف notify/tonight.json
// بتاريخ النهاردة بياخد منه العنوان والنص (عشان الكلام يتغير كل يوم).
//
// FORCE (للتجربة):
//   yes      → لو الساعة دلوقتي ٨ أو ١٠ بالليل يبعت رسالة الوقت ده، وإلا يبعت رسالة تجربة صريحة
//   start    → يبعت رسالة البدء (استخدمها قريب من ١٠ بالليل بس)
//   reminder → يبعت رسالة التذكير (استخدمها قريب من ٨ بالليل بس)
//   test     → رسالة تجربة صريحة، من غير أي ادعاء إن فيه امتحان

import { readFileSync, existsSync } from 'node:fs';

const SITE = 'https://abtal-althanawya.github.io/';
const TZ = 'Africa/Cairo';
const APP_ID = process.env.ONESIGNAL_APP_ID;
const API_KEY = process.env.ONESIGNAL_API_KEY;
const FORCE = (process.env.FORCE || '').trim().toLowerCase();

const REMINDER_HOUR = 20; // ٨ بالليل
const START_HOUR = 22;    // ١٠ بالليل

function cairoNow(now = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', hourCycle: 'h23',
  });
  const p = Object.fromEntries(fmt.formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}

function cairoMinutesNow(now = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const p = Object.fromEntries(fmt.formatToParts(now).map((x) => [x.type, x.value]));
  return Number(p.hour) * 60 + Number(p.minute);
}

// كلام صادق عن الوقت الباقي، مهما اتأخر تشغيل الـ cron
function leftText(mins) {
  if (mins >= 90) return 'باقي ساعتين تقريبًا';
  if (mins >= 50) return 'باقي ساعة تقريبًا';
  if (mins >= 25) return 'فاضل نص ساعة تقريبًا';
  if (mins > 0) return 'فاضل شوية';
  return 'على وشك يبدأ';
}

function dayOfYear(dateStr) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  return Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000);
}

async function todayExams(dateStr) {
  const res = await fetch(`${SITE}?v=${Date.now()}`, { headers: { 'cache-control': 'no-cache' } });
  if (!res.ok) throw new Error(`fetch site failed: ${res.status}`);
  const html = await res.text();
  const chunks = html.split('<div class="exwrap');
  const names = [];
  for (let i = 1; i < chunks.length; i++) {
    const c = chunks[i];
    const d = (c.match(/data-date="([^"]+)"/) || [])[1];
    const n = (c.match(/abtal-card-name">([^<]+)</) || [])[1];
    // كارت الموقع نفسه («امتحانات الموقع: امتحن من هنا») مش امتحان — بيتشال
    const isSiteCta = /href="exam\.html"/.test(c) || /امتحن من هنا/.test(n || '');
    if (d === dateStr && n && !isSiteCta) {
      const name = n.trim();
      if (name && !names.includes(name)) names.push(name);
    }
  }
  // التصميم الجديد: كاردات الليلة بقت <article class="tn-card" data-night="YYYY-MM-DD" data-short="...">
  // لو لقينا كاردات الشكل الجديد بنستخدم أسماءها القصيرة بس (من غير تكرار مع أسماء الأرشيف الطويلة)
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
  return short.length ? short : names;
}

function custom(dateStr, mode) {
  const p = 'notify/tonight.json';
  if (!existsSync(p)) return null;
  let raw = null;
  try {
    raw = readFileSync(p, 'utf8');
  } catch (e) {
    // الملف بقى فولدر جوّاه ملف بنفس الاسم — بنقراه من جوّه بدل ما نتجاهله
    try { raw = readFileSync(`${p}/tonight.json`, 'utf8'); }
    catch (e2) { console.log(`tonight.json unreadable: ${e2.message}`); return null; }
  }
  try {
    const j = JSON.parse(raw);
    if (!j || j.date !== dateStr) return null;
    const jm = (j.mode || 'start').toLowerCase();
    if (jm !== mode) return null;
    if (j.title || j.body) return j;
  } catch (e) {
    console.log(`tonight.json ignored: ${e.message}`);
  }
  return null;
}

function buildMessage(mode, exams, dateStr, minsLeft) {
  const c = custom(dateStr, mode);
  const list = exams.map((e) => `«${e}»`).join(' و');

  if (c) {
    const body = String(c.body || '').replace('{exam}', list).replace('{cheer}', '');
    return { title: c.title || defaultTitle(mode), body: body || `${list}\nيا بطل خش امتحن 🔥` };
  }

  if (mode === 'reminder') {
    const head = exams.length > 1 ? 'امتحانات النهاردة' : 'امتحان النهاردة';
    return {
      title: `${head} 📚`,
      body: `${head} 📚\n${list}\nالامتحان بيبدأ ١٠ بالليل، ${leftText(minsLeft)}. خد لفة سريعة على المنهج ويلا.`,
    };
  }

  if (mode === 'test') {
    return {
      title: 'تجربة إشعارات ✅',
      body: 'دي رسالة تجربة من الموقع، مش امتحان. لو وصلتك، يبقى الإشعارات شغالة تمام.',
    };
  }

  // رسالة البدء من غير أسماء الامتحانات — الأسماء مكانها التذكير بتاع ٨
  return { title: 'الامتحان بدأ 🔥', body: 'الامتحان بدأ 🔥\nيا بطل خش امتحن 🔥' };
}

function defaultTitle(mode) {
  if (mode === 'reminder') return 'امتحانات النهاردة 📚';
  if (mode === 'test') return 'تجربة إشعارات ✅';
  return 'الامتحان بدأ 🔥';
}

async function alreadySent(mode, dateStr) {
  try {
    const res = await fetch(`https://api.onesignal.com/notifications?app_id=${APP_ID}&limit=30`, {
      headers: { Authorization: `Key ${API_KEY}` },
    });
    if (!res.ok) return false;
    const j = await res.json();
    return (j.notifications || []).some((n) => {
      if (!n) return false;
      const d = n.data || {};
      if (d.abtal === mode && d.day === dateStr) return true;
      // إشعار بدء اتبعت بإيدينا من الداشبورد النهاردة (من غير data) — مش نبعته تاني
      if (mode === 'start') {
        const head = (n.headings && (n.headings.ar || n.headings.en)) || '';
        const when = Number(n.queued_at || n.send_after || 0) * 1000;
        if (when && /بدأت/.test(head) && new Date(when).toISOString().slice(0, 10) === dateStr) return true;
      }
      return false;
    });
  } catch (e) {
    console.log(`dedupe check failed: ${e.message}`);
    return false;
  }
}

async function send(mode, title, body) {
  const payload = {
    app_id: APP_ID,
    target_channel: 'push',
    included_segments: ['Total Subscriptions'],
    headings: { en: title, ar: title },
    contents: { en: body, ar: body },
    data: { abtal: mode, day: new Date().toISOString().slice(0, 10) },
    url: SITE,
    chrome_web_icon: `${SITE}icon-192.png`,
    firefox_icon: `${SITE}icon-192.png`,
  };
  if (process.env.DRY_RUN === '1') {
    console.log(`DRY_RUN [${mode}] payload:`, JSON.stringify(payload, null, 2));
    return;
  }
  const res = await fetch('https://api.onesignal.com/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Key ${API_KEY}` },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  console.log(`onesignal ${res.status}: ${text}`);
  if (!res.ok) throw new Error(`onesignal send failed: ${res.status}`);
}

const { date, hour } = cairoNow();
console.log(`cairo date=${date} hour=${hour} force=${FORCE || '-'}`);

if (!APP_ID || !API_KEY) throw new Error('missing ONESIGNAL_APP_ID / ONESIGNAL_API_KEY');

// شبابيك مش ساعة واحدة: تشغيل الـ cron بيتأخر أحيانًا نص ساعة أو أكتر،
// والرسالة لازم تطلع في وقتها المفهوم مش تتبعت متأخر أو تتفوّت.
let mode = null;
if (hour === 20 || hour === 21) mode = 'reminder';
else if (hour === 22 || hour === 23) mode = 'start';

if (FORCE === 'start' || FORCE === 'reminder' || FORCE === 'test') mode = FORCE;
else if (FORCE === 'yes' && !mode) mode = 'test';

if (!mode) {
  console.log('not 8 PM or 10 PM in Cairo — skipping (this run covers the other DST offset)');
  process.exit(0);
}

const exams = await todayExams(date);
console.log(`mode=${mode} today's exams: ${exams.length ? exams.join(' | ') : 'none'}`);

if (!exams.length && !custom(date, mode) && mode !== 'test') {
  console.log('no exam scheduled today — nothing sent');
  process.exit(0);
}

if (process.env.DRY_RUN !== '1' && await alreadySent(mode, date)) {
  console.log(`already sent ${mode} for ${date} — skipping`);
  process.exit(0);
}

const minsLeft = START_HOUR * 60 - cairoMinutesNow();
const msg = buildMessage(mode, exams, date, minsLeft);
console.log(`sending [${mode}]: ${msg.title} / ${msg.body}`);
await send(mode, msg.title, msg.body);

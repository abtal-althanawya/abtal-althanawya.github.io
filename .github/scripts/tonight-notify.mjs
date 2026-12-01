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

const CHEERS = [
  'يلا بينا، عشرين دقيقة وهتعرف انت فين بالظبط 🔥',
  'ادخل امتحن وخلّي اسمك في القايمة اللي فوق 🏆',
  'الامتحان سهل لو دخلت بتركيز. جرّب وشوف درجتك 💪',
  'متسيبها لحد بكرة، درجة النهاردة أحلى 😉',
  'خش دلوقتي وخد درجتك، والتصحيح على طول ✅',
  'امتحن ربع ساعة وانت كسبان مراجعة كاملة 📚',
  'اللي بيدخل كل يوم هو اللي بيطلع الأول. دورك 🔥',
];

function cairoNow(now = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', hourCycle: 'h23',
  });
  const p = Object.fromEntries(fmt.formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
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
    if (d === dateStr && n) {
      const name = n.trim();
      if (name && !names.includes(name)) names.push(name);
    }
  }
  return names;
}

function custom(dateStr, mode) {
  const p = 'notify/tonight.json';
  if (!existsSync(p)) return null;
  try {
    const j = JSON.parse(readFileSync(p, 'utf8'));
    if (!j || j.date !== dateStr) return null;
    const jm = (j.mode || 'start').toLowerCase();
    if (jm !== mode) return null;
    if (j.title || j.body) return j;
  } catch (e) {
    console.log(`tonight.json ignored: ${e.message}`);
  }
  return null;
}

function buildMessage(mode, exams, dateStr) {
  const c = custom(dateStr, mode);
  const list = exams.map((e) => `«${e}»`).join(' و');
  const cheer = CHEERS[dayOfYear(dateStr) % CHEERS.length];

  if (c) {
    const body = String(c.body || '').replace('{exam}', list).replace('{cheer}', cheer);
    return { title: c.title || defaultTitle(mode), body: body || `${list} — ${cheer}` };
  }

  if (mode === 'reminder') {
    const head = exams.length > 1 ? 'امتحانات النهاردة' : 'امتحان النهاردة';
    return {
      title: `${head} 📚`,
      body: `${list} — الامتحان بيبدأ ١٠ بالليل، يعني باقي ساعتين تقريبًا. خد لفة سريعة على المنهج ويلا.`,
    };
  }

  if (mode === 'test') {
    return {
      title: 'تجربة إشعارات ✅',
      body: 'دي رسالة تجربة من الموقع، مش امتحان. لو وصلتك، يبقى الإشعارات شغالة تمام.',
    };
  }

  const verb = exams.length > 1 ? 'بدأوا' : 'بدأ';
  return { title: 'الامتحان بدأ 🔥', body: `${list} ${verb} دلوقتي — ${cheer}` };
}

function defaultTitle(mode) {
  if (mode === 'reminder') return 'امتحانات النهاردة 📚';
  if (mode === 'test') return 'تجربة إشعارات ✅';
  return 'الامتحان بدأ 🔥';
}

async function send(mode, title, body) {
  const payload = {
    app_id: APP_ID,
    target_channel: 'push',
    included_segments: ['Total Subscriptions'],
    headings: { en: title, ar: title },
    contents: { en: body, ar: body },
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

let mode = null;
if (hour === REMINDER_HOUR) mode = 'reminder';
else if (hour === START_HOUR) mode = 'start';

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

const msg = buildMessage(mode, exams, date);
console.log(`sending [${mode}]: ${msg.title} / ${msg.body}`);
await send(mode, msg.title, msg.body);

// تذكيرات الأذكار — بتتجدول جوّه OneSignal نفسه (مش وقت تشغيل جيت هاب)
//
// كل يوم ٧ و١٠ و١٣ و١٦ و١٩ و٢٢ بتوقيت القاهرة، والنصوص بتلف بالترتيب.
// السكريبت ده بيزود طابور الرسايل الجاية (١٤ يوم لقدّام) وبيتخطى أي slot
// متجدول خلاص، فمهما اتشغّل مش هيبعت حاجة مرتين. تشغيل جيت هاب محتاج ينجح
// مرة واحدة في اليوم بس — والباقي OneSignal بيوصّله في معاده بالظبط.

const APP_ID = process.env.ONESIGNAL_APP_ID;
const API_KEY = process.env.ONESIGNAL_API_KEY;
const SITE = 'https://abtal-althanawya.github.io/';
const TZ = 'Africa/Cairo';
const HOURS = [7, 10, 13, 16, 19, 22];
const TEXTS = [
  'صلوا على رسول الله ﷺ',
  'سبحان الله وبحمده، سبحان الله العظيم',
  'استغفر الله',
];
const ANCHOR_DATE = '2026-12-15'; // أول slot اتجدول
const ANCHOR_POS = 4;            // ١٩:٠٠ مكانه في HOURS
const DAYS_AHEAD = Number(process.env.DAYS_AHEAD || 14);
const DRY_RUN = process.env.DRY_RUN === '1';

if (!APP_ID || !API_KEY) throw new Error('missing ONESIGNAL_APP_ID / ONESIGNAL_API_KEY');

function cairoParts(d) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', hourCycle: 'h23',
  });
  const p = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}

// تاريخ القاهرة + الساعة → اللحظة بالـUTC (بيتعامل مع التوقيت الصيفي)
function cairoToUtc(dateStr, hour) {
  for (const off of [2, 3]) {
    const t = Date.parse(`${dateStr}T${String(hour).padStart(2, '0')}:00:00Z`) - off * 3600 * 1000;
    const f = cairoParts(new Date(t));
    if (f.date === dateStr && f.hour === hour) return t;
  }
  return null;
}

function addDays(dateStr, n) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function dayNum(dateStr) {
  return Math.round(Date.parse(`${dateStr}T00:00:00Z`) / 86400000);
}

function slotIndex(dateStr, pos) {
  return (dayNum(dateStr) - dayNum(ANCHOR_DATE)) * 6 + (pos - ANCHOR_POS);
}

// OneSignal بيرجّع ٥٠ رسالة كحد أقصى في الصفحة مهما طلبت، فبنلف ٥٠ ٥٠
const PAGE = 50;
async function existingSlots() {
  const found = new Set();
  for (let offset = 0; offset <= 4000; offset += PAGE) {
    const res = await fetch(
      `https://api.onesignal.com/notifications?app_id=${APP_ID}&limit=${PAGE}&offset=${offset}`,
      { headers: { Authorization: `Key ${API_KEY}` } },
    );
    if (!res.ok) throw new Error(`list failed: ${res.status}`);
    const j = await res.json();
    const list = j.notifications || [];
    for (const n of list) {
      const d = n && n.data;
      if (d && d.adhkar) found.add(String(d.adhkar));
    }
    if (list.length < PAGE) break;
  }
  return found;
}

async function queue(slotId, when, text) {
  const payload = {
    app_id: APP_ID,
    target_channel: 'push',
    included_segments: ['Total Subscriptions'],
    contents: { en: text, ar: text },
    url: SITE,
    send_after: new Date(when).toISOString(),
    data: { adhkar: slotId },
  };
  if (DRY_RUN) {
    console.log(`DRY ${slotId} ${new Date(when).toISOString()} ${text}`);
    return;
  }
  const res = await fetch('https://api.onesignal.com/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Key ${API_KEY}` },
    body: JSON.stringify(payload),
  });
  const body = await res.text();
  console.log(`${res.status} ${slotId} → ${body}`);
  if (!res.ok) throw new Error(`queue failed for ${slotId}: ${res.status}`);
}

const today = cairoParts(new Date()).date;
const have = DRY_RUN ? new Set() : await existingSlots();
let created = 0;

for (let d = 0; d < DAYS_AHEAD; d++) {
  const dateStr = addDays(today, d);
  for (let pos = 0; pos < HOURS.length; pos++) {
    const idx = slotIndex(dateStr, pos);
    if (idx < 0) continue;
    const slotId = `${dateStr}-${String(HOURS[pos]).padStart(2, '0')}`;
    const when = cairoToUtc(dateStr, HOURS[pos]);
    if (!when) continue;
    if (when < Date.now() + 60 * 1000) continue; // فات وقته
    if (have.has(slotId)) continue;
    const text = TEXTS[idx % TEXTS.length];
    await queue(slotId, when, text);
    created++;
  }
}

console.log(`queued ${created} new adhkar messages (horizon ${DAYS_AHEAD} days from ${today})`);

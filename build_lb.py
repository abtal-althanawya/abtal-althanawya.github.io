# Generates leaderboard/index.html from DATA. Add a new dict at the TOP of EXAMS each day.
import re,html
SITE='https://abtal-althanawya.github.io/'
EXAMS=[
 {"title":"الإنجليزي: الوحدة الأولى (Unit 1: Inside the World of Care)","date":"27 نوفمبر 2026","out_of":30,"tiers":[
   (1,30,["Jana Ali","Varynth","سما","Haneen hamza ❣️","سلمى محمد"]),
   (2,29,["حبيبة","عائشة","Osric","جمي عبده","الاء"]),
   (3,28,["عبدالرحمن الثلاثى","ملك","Menna","مصطفى عبد العزيز زغلول"]),
   (4,27,["يارا"])]},
]
MED={1:("🥇","المركز الأول","gold"),2:("🥈","المركز الثاني","silver"),3:("🥉","المركز الثالث","bronze"),4:("🏅","المركز الرابع","fourth")}
EM={1:"🔥",2:"✨",3:"🌟",4:"💫"}
def tiers(e):
    out=[]
    for p,score,names in e["tiers"]:
        m,l,c=MED[p]
        li=''.join('<li>%s <span>%s</span></li>'%(html.escape(n),EM[p]) for n in names)
        out.append('<div class="tier %s"><div class="th"><span>%s %s</span><b>%s/%d</b></div><ul>%s</ul></div>'%(c,m,l,score,e["out_of"],li))
    return ''.join(out)
cards=''.join('<section class="lbx"><h2>🏆 %s</h2><p class="d">%s</p>%s</section>'%(html.escape(e["title"]),e["date"],tiers(e)) for e in EXAMS)
s=open('/tmp/gh/index.html',encoding='utf8').read()
css=re.search(r'<style>(.*?)</style>',s,re.S).group(1)
js=re.search(r'(<script>\(function\(\)\{try\{var h=document.documentElement.*?</script>)',s,re.S).group(1)
extra='''.lbx{margin:14px 0}.lbx h2{font-size:19px;margin:0 0 2px}.lbx .d{margin:0 0 10px;font-size:13px;color:var(--ds-ink-2)}
.tier{border-radius:16px;padding:12px 14px;margin:10px 0;border:1px solid}.tier .th{display:flex;justify-content:space-between;font-size:16px;margin-bottom:6px}
.tier ul{list-style:none;margin:0;padding:0}.tier li{padding:5px 0;font-size:16px;border-top:1px dashed rgba(0,0,0,.12)}.tier li:first-child{border:0}
.gold{background:#fef9c3;border-color:#fde047;color:#713f12}.silver{background:#f1f5f9;border-color:#cbd5e1;color:#334155}.bronze{background:#ffedd5;border-color:#fdba74;color:#7c2d12}.fourth{background:#ede9fe;border-color:#c4b5fd;color:#4c1d95}
html.dark .gold{background:#3b3210;border-color:#854d0e;color:#fde68a}html.dark .silver{background:#232a36;border-color:#475569;color:#e2e8f0}html.dark .bronze{background:#3a2412;border-color:#9a3412;color:#fed7aa}html.dark .fourth{background:#2a2444;border-color:#5b4b9a;color:#ddd6fe}
html.dark .tier li{border-color:rgba(255,255,255,.14)}
'''
T='لوحة الشرف | أبطال الثانوية العامة 2027 - هادي ضياء'
D='لوحة شرف أبطال الثانوية العامة 2027: أوائل كل امتحان أونلاين. تصميم هادي ضياء (Hadi Diaa).'
page=f'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{T}</title><meta name="description" content="{D}"><link rel="canonical" href="{SITE}leaderboard/"><meta property="og:title" content="{T}"><meta property="og:description" content="{D}"><meta property="og:url" content="{SITE}leaderboard/"><meta property="og:image" content="{SITE}preview.png"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%F0%9F%8F%86%3C/text%3E%3C/svg%3E"><style>{css}{extra}</style></head><body><div class="wrap"><nav class="nav"><a href="../">الموقع</a><a href="../about/">عن المصمم</a><button class="tg" id="theme" type="button" aria-label="الوضع الليلي">🌙</button></nav>
<section class="abtal-hero"><div class="abtal-kicker">أبطال الثانوية العامة 2027</div><h1 class="abtal-title">لوحة الشرف 🏆</h1><p class="abtal-sub">أوائل كل امتحان. كل يوم بنضيف أوائل الامتحان الجديد.</p></section>
{cards}
<p class="srcs">الأسماء زي ما الطلاب كتبوها في الامتحان. الترتيب بحسب الدرجة من أول محاولة. لو اسمك مش عايز يظهر، قول لهادي في الجروب.</p>
<div class="closing"><a href="../" style="color:inherit">الرجوع لموقع أبطال الثانوية العامة</a><br>Designed by Hadi Diaa</div></div>{js}</body></html>'''
import os
os.makedirs('/tmp/gh/leaderboard',exist_ok=True)
open('/tmp/gh/leaderboard/index.html','w',encoding='utf8').write(page)
print(len(page),'instinct' in page.lower())

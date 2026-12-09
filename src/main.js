import { HDate, Location, Zmanim } from '@hebcal/core';
import { Capacitor } from '@capacitor/core';
import { getDevicePosition } from './device-location.js';
import './style.css';
import hilloulot from './hilloulot.json';
import addedHilloulot from './hilloulot-added.json';
import { hilloulotForDate } from './hilloulot.js';
import { translate, translateTree } from './i18n.js';
import { printGroups, allPrintColumnIds, readPrintColumns, selectPrintGroups, splitPrintGroups, importantPrintColumnIds } from './print-layout.js';
import { formatTime, isNetsIndex } from './time-format.js';
import { countdownText } from './countdown.js';
import { holyDayNightfall, continuesNextDay } from './holy-days.js';
import { hebrewMonths, firstHebrewMonth, hebrewMonthDates, hebrewMonthInYear, hebrewMonthName, stepHebrewMonth } from './months.js';
import { dawnPosen, dawnMazouz, talitMazouz, rabbenouTamPosen, rabbenouTamMazouz, shemaWithReflectedNight, netsIchMatsliah, hatsotHalayla, usePreviousNight } from './calculations.js';

const buildRevision = import.meta.env.VITE_BUILD_REVISION || 'local';
let language = localStorage.getItem('zmanim-language') === 'he' ? 'he' : 'fr';
const t = text => translate(text, language);
const locale = () => language === 'he' ? 'he-IL' : 'fr-FR';
const applyLanguage = () => {document.documentElement.lang = language; document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';};
applyLanguage();

const cities = {
  Paris: [48.888, 2.375022, 'Europe/Paris'], Lyon: [45.764, 4.8357, 'Europe/Paris'], Marseille: [43.2965, 5.3698, 'Europe/Paris'], Strasbourg: [48.5734, 7.7521, 'Europe/Paris'], Toulouse: [43.6047, 1.4442, 'Europe/Paris'], Nice: [43.7102, 7.262, 'Europe/Paris'], Bordeaux: [44.8378, -0.5792, 'Europe/Paris'], Lille: [50.6292, 3.0573, 'Europe/Paris']
};
let custom;
try { custom = JSON.parse(localStorage.getItem('zmanim-custom') || 'null'); } catch { custom = null; }
const validZone = tz => { try { new Intl.DateTimeFormat('fr-FR', {timeZone:tz}); return true; } catch { return false; } };
if (custom && typeof custom.name === 'string' && Number.isFinite(custom.lat) && Math.abs(custom.lat) <= 90 && Number.isFinite(custom.lon) && Math.abs(custom.lon) <= 180 && Number.isFinite(custom.elevation) && custom.elevation >= 0 && custom.elevation <= 10000 && validZone(custom.tz)) cities['Lieu personnalisé'] = [custom.lat,custom.lon,custom.tz,custom.elevation]; else custom = null;
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cityName = () => city === 'Lieu personnalisé' ? custom.name : city;
let city = localStorage.getItem('zmanim-city'); if (!cities[city]) city = 'Paris';
const todayString = () => new Intl.DateTimeFormat('en-CA', {timeZone:cities[city][2], year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let selected = todayString();
// Compact mode is automatic on very small displays until explicitly changed.
const savedCompact = localStorage.getItem('zmanim-compact');
let compact = savedCompact === 'on' || (savedCompact !== 'off' && window.matchMedia('(max-width: 320px)').matches);
const setCompact = value => {compact = value; localStorage.setItem('zmanim-compact',value ? 'on' : 'off'); document.body.classList.toggle('compact-mode',value);};
document.body.classList.toggle('compact-mode',compact);
const parse = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y,m-1,d,12); };
const key = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const move = (s, n) => {const d=parse(s); d.setDate(d.getDate()+n); return key(d)};
const location = () => {const [lat,lon,tz,elevation=0]=cities[city]; return new Location(lat,lon,false,tz,cityName(),undefined,undefined,elevation)};
const zman = s => new Zmanim(location(),parse(s),true);
const time = (value, seconds = false) => formatTime(value, cities[city][2], seconds);
// Every timer refers to the actual calculated instant for the selected date and city.
const timerMarkup = value => {
  const target = value instanceof Date ? value.getTime() : NaN;
  return Number.isFinite(target) ? `<small class="zman-timer" data-zman-target="${target}" dir="auto"></small>` : '';
};
function updateTimers() {
  const now = Date.now();
  document.querySelectorAll('[data-zman-target]').forEach(el => {
    const target = Number(el.dataset.zmanTarget);
    el.textContent = countdownText(target, now, language);
    el.classList.toggle('zman-timer-passed', now >= target);
  });
}
const dateLong = s => new Intl.DateTimeFormat(locale(),{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(parse(s));
const short = s => new Intl.DateTimeFormat(locale(),{weekday:'short',day:'numeric',month:'short'}).format(parse(s)).replace('.','');
const hebrew = s => new HDate(parse(s)).render(language === 'he' ? 'he' : 'fr');
const eveningNightMidpoint = (z, date) => hatsotHalayla(z, zman(move(date, 1)));
const previousNightApplies = (z, date, now = Date.now()) => usePreviousNight(date === todayString(), now, z.sunrise().getTime());
const nightMidpoint = (z, date) => previousNightApplies(z, date) ? hatsotHalayla(zman(move(date, -1)), z) : eveningNightMidpoint(z, date);
let lastRenderedToday = todayString();
let nextNightPhaseChange = Infinity;
const icons = {midnight:'☾',dawn:'☼',sunrise:'↗',shema:'◷',midday:'✳',sunset:'↘',night:'✦'};
const methods = [
 ['dawn','Aube',"Alot haCha’har", z=>z.alotHaShachar(), 'Soleil à 16,1° sous l’horizon'],
 ['sunrise','Lever du soleil','Nets ha’Hama',z=>z.sunrise(),'Début du jour solaire'],
 ['shema','Fin du Chéma','Selon le Gaon de Vilna',z=>z.sofZmanShma(),'3 heures proportionnelles après le lever'],
 ['midday','Milieu du jour','’Hatsot',z=>z.chatzot(),'Milieu de la journée solaire'],
 ['sunset','Coucher du soleil','Chekia',z=>z.sunset(),'Fin du jour solaire'],
 ['night','Tombée de la nuit','Tset haKokhavim',z=>z.tzeit(8.5),'Soleil à 8,5° sous l’horizon'],
 ['midnight','Hatsot halaïla','חצות הלילה',nightMidpoint,'Milieu entre le coucher du jour choisi et le lever suivant']
];
const offset = (date, minutes) => new Date(date.getTime() + minutes * 60000);
const seasonalMinute = z => (z.sunset().getTime()-z.sunrise().getTime()) / 720 / 60000;
const fullMethods = [
 ['Début des korbanot','Soleil à −19,8°', z=>z.timeAtAngle(19.8,true)],
 ['Aube · R. Posen','Soleil à −16,1°', z=>z.alotHaShachar()],
 ['Aube · R. Ovadia','72 minutes saisonnières avant le lever', z=>offset(z.sunrise(),-72*seasonalMinute(z))],
 ['Talith et téfilin · R. Posen','Soleil à −11°', z=>z.timeAtAngle(11,true)],
 ['Talith et téfilin · R. Ovadia','66 minutes saisonnières avant le lever', z=>offset(z.sunrise(),-66*seasonalMinute(z))],
 ['Lever du soleil','Horizon astronomique',z=>z.sunrise()],
 ['Fin Chéma · M. Avraham / R. Posen','Aube à 16,1° et nuit symétrique autour de hatsot',z=>shemaWithReflectedNight(z,dawnPosen(z))],
 ['Fin Chéma · M. Avraham / R. Ovadia','Journée prolongée de 72 minutes saisonnières',z=>offset(z.sunrise(),144*seasonalMinute(z))],
 ['Fin Chéma · Gaon de Vilna','3 heures saisonnières',z=>z.sofZmanShma()],
 ['Fin des bénédictions du Chéma','4 heures saisonnières · Gaon de Vilna',z=>z.sofZmanTfilla()],
 ['Milieu du jour · Hatsot','Milieu du jour solaire',z=>z.chatzot()],
 ['Min’ha guédola','6,5 heures saisonnières',z=>z.minchaGedola()],
 ['Min’ha kétana','9,5 heures saisonnières',z=>z.minchaKetana()],
 ['Plag hamin’ha · Gaon de Vilna','10,75 heures saisonnières',z=>z.plagHaMincha()],
 ['Plag hamin’ha · M. Avraham','Journée prolongée de 72 minutes saisonnières',z=>offset(z.sunrise(),(10.75*72-72)*seasonalMinute(z))],
 ['Coucher du soleil','Horizon astronomique',z=>z.sunset()],
 ['Nuit des Guéonim · minutes','13,5 minutes saisonnières après le coucher',z=>offset(z.sunset(),13.5*seasonalMinute(z))],
 ['Nuit des Guéonim · degrés','Soleil à −6°',z=>z.tzeit(6)],
 ['Chéma du soir','Soleil à −7,5°',z=>z.tzeit(7.5)],
 ['Fin / transition Chabbat ou fête','Soleil à −8,5°', (z,date)=>holyDayNightfall(z,parse(date))],
 ['Nuit · Rabbénou Tam / R. Ovadia','72 minutes saisonnières après le coucher',z=>offset(z.sunset(),72*seasonalMinute(z))],
 ['Nuit · Rabbénou Tam / R. Posen','Symétrique de l’aube à 16,1° autour de hatsot',rabbenouTamPosen],
 ['Aube · Rav Mazouz','72 minutes fixes avant le lever',dawnMazouz],
 ['Talith et téfilin · Rav Mazouz','6 minutes fixes après son aube',talitMazouz],
 ['Fin Chéma · Rav Mazouz','Aube à 72 minutes fixes et nuit symétrique autour de hatsot',z=>shemaWithReflectedNight(z,dawnMazouz(z))],
 ['Nuit · Rabbénou Tam / Rav Mazouz','Symétrique de son aube autour de hatsot',rabbenouTamMazouz],
 ['Nets · Ich Matsliah','Soleil à −0,3° ; altitude non prise en compte',netsIchMatsliah],
 ['Hatsot halaïla','Milieu entre le coucher du jour choisi et le lever suivant',nightMidpoint]
];
const hourLength = z => { const mins=(z.sunset()-z.sunrise())/12/60000; return Number.isFinite(mins) ? `${Math.floor(mins)} min ${String(Math.round((mins%1)*60)).padStart(2,'0')} s` : '—'; };


// The monthly sheet uses the same calculation functions and location as the daily view.
const monthColumns = [
  ['Kor.', 0], ['Aube P.', 1], ['Aube O.', 2], ['Tal. P.', 3], ['Tal. O.', 4],
  ['Lever', 5], ['Chéma P.', 6], ['Chéma O.', 7], ['Chéma G.', 8], ['Bérakh.', 9],
  ['Hatsot', 10], ['Min. G.', 11], ['Min. K.', 12], ['Plag G.', 13], ['Plag M.', 14],
  ['Coucher', 15], ['Gué. min', 16], ['Gué. 6°', 17], ['Soir 7,5°', 18], ['Nuit 8,5°', 19],
  ['R.T. O.', 20], ['R.T. P.', 21], ['Aube Mz.', 22], ['Tal. Mz.', 23], ['Chéma Mz.', 24], ['R.T. Mz.', 25], ['Nets I.M.', 26]
];
const monthLegend = 'Kor. : korbanot · P. : R. Posen · O. : R. Ovadia · Tal. : talith et téfilin · G. : Gaon de Vilna · M. : Maguen Avraham · Bérakh. : fin des bénédictions du Chéma · Min. : min’ha · Gué. : nuit des Guéonim · Soir : Chéma du soir · R.T. : Rabbénou Tam · Mz. : Rav Mazouz · I.M. : Ich Matsliah · Sortie : Chabbat/fête selon diaspora ; transition si jour saint suivant · All. : allumage (vendredi, −18 min) · H. temp. : heure saisonnière · Hatsot nuit : milieu entre le coucher du jour et le lever suivant (peut tomber le lendemain)';
function openMonth(initialMonth = selected.slice(0,7), initialCalendar = 'gregorian', initialHebrew = null) {
  let month = initialMonth;
  let calendar = initialCalendar;
  let hebrewMonth = initialHebrew || firstHebrewMonth(parse(month === selected.slice(0,7) ? selected : `${month}-01`));
  let printLayout = localStorage.getItem('zmanim-print-layout') === 'single' ? 'single' : 'readable';
  let selectedColumns = readPrintColumns(localStorage.getItem('zmanim-print-columns'));
  let columnsOpen = false;
  let cachedMonthKey = '';
  let cachedMonthDays = null;
  const view = document.querySelector('#month-view');
  document.body.classList.add('month-open');
  view.hidden = false;
  const refresh = focusId => { const {scrollX,scrollY}=window; update(); window.scrollTo({left:scrollX,top:scrollY,behavior:'instant'}); if(focusId) document.getElementById(focusId)?.focus({preventScroll:true}); };
  const update = () => {
    view.classList.toggle('print-single', printLayout === 'single');
    view.classList.toggle('print-few-columns', selectedColumns.length <= 14);
    const [year,number] = month.split('-').map(Number);
    const dates = calendar === 'hebrew' ? hebrewMonthDates(hebrewMonth) : Array.from({length:new Date(year,number,0).getDate()},(_,i)=>new Date(year,number-1,i+1,12));
    const monthName = calendar === 'hebrew' ? `${hebrewMonthName(hebrewMonth,language)} ${hebrewMonth.getFullYear()}` : new Intl.DateTimeFormat(locale(),{month:'long',year:'numeric'}).format(new Date(year,number-1,1,12));
    const civilFormatter=new Intl.DateTimeFormat(locale(),{day:'numeric',month:'long',year:'numeric'});
    const dateRange = calendar === 'hebrew' ? `${civilFormatter.format(dates[0])} — ${civilFormatter.format(dates[dates.length-1])}` : '';
    const [lat,lon,tz,elevation=0] = cities[city];
    const cacheKey = [calendar, key(dates[0]), key(dates[dates.length-1]), city, lat, lon, tz, elevation, language].join('|');
    const monthDays = cacheKey === cachedMonthKey ? cachedMonthDays : dates.map(d=>{
      const date=key(d), z=zman(date);
      const dateLabel=new Intl.DateTimeFormat(locale(),calendar === 'hebrew' ? {weekday:'short',day:'2-digit',month:'short'} : {weekday:'short',day:'2-digit'}).format(d).replace('.','');
      const times=monthColumns.map(([,index])=>time(fullMethods[index][2](z,date), isNetsIndex(index)));
      const mins=(z.sunset()-z.sunrise())/12/60000;
      const roundedMins=Math.round(mins);
      const temporal=Number.isFinite(roundedMins) ? `${String(Math.floor(roundedMins/60)).padStart(2,'0')}:${String(roundedMins%60).padStart(2,'0')}` : '—';
      return {dateLabel, hebrewDate:hebrew(date), saturday:d.getDay()===6, values:[...times, d.getDay()===5?time(z.sunsetOffset(-18)):'—', temporal, time(eveningNightMidpoint(z,date))]};
    });
    cachedMonthKey = cacheKey; cachedMonthDays = monthDays;
    const rowsFor = (start, end) => monthDays.map(day => `<tr class="${day.saturday?'month-saturday':''}"><th scope="row">${day.dateLabel}</th><td class="month-hebrew">${escapeHtml(day.hebrewDate)}</td>${day.values.slice(start,end).map(value=>`<td>${value}</td>`).join('')}</tr>`).join('');
    const printLabels=[...monthColumns.map(([label])=>label),'All.','H. temp.','Hatsot nuit'];
    const rows=rowsFor(0,printLabels.length);
    const groupedTable = groups => {
      const columns=groups.flatMap(group=>group.cols);
      const headings=groups.map(group=>`<th scope="colgroup" colspan="${group.cols.length}"><span class="group-he" lang="he" dir="rtl">${group.he}</span><span class="group-fr" lang="fr" dir="ltr">${group.fr}</span></th>`).join('');
      const subheadings=columns.map(([,label])=>`<th scope="col" dir="ltr">${label || ' '}</th>`).join('');
      const body=monthDays.map(day=>`<tr class="${day.saturday?'month-saturday':''}"><th scope="row">${day.dateLabel}</th>${columns.map(([index])=>`<td${importantPrintColumnIds.has(index)?' class="print-important"':''}>${day.values[index]}</td>`).join('')}<td class="month-hebrew">${escapeHtml(day.hebrewDate)}</td></tr>`).join('');
      return `<table class="month-table grouped-table" dir="ltr"><colgroup><col class="print-date-col">${columns.map(([index])=>`<col class="${isNetsIndex(index)?'print-nets-col':''}">`).join('')}<col class="print-hebrew-col"></colgroup><thead><tr><th scope="col" rowspan="2">${language==='he'?'יום':'Jour'}</th>${headings}<th scope="col" rowspan="2">${language==='he'?'תאריך עברי':'Date hébraïque'}</th></tr><tr>${subheadings}</tr></thead><tbody>${body}</tbody></table>`;
    };
    const selectedGroups=selectPrintGroups(selectedColumns);
    const selectedPages=splitPrintGroups(selectedGroups);
    const printPage = (groups, page, totalPages, extraClass='') => `<section class="month-print-page ${extraClass}"><header class="month-heading"><div><span>OR HAYOM · HORAIRES MENSUELS${page ? ` · ${page}/${totalPages}` : ''}</span><h1>${monthName}</h1>${dateRange ? `<span class="month-range">${dateRange}</span>` : ''}</div><div class="month-place"><strong>${escapeHtml(cityName())}</strong><span>${lat.toFixed(4)}°, ${lon.toFixed(4)}° · ${elevation} m · ${escapeHtml(tz)}</span></div></header><div class="month-print-table-wrap">${groupedTable(groups)}</div><div class="month-footer"><p>${monthLegend}</p><p>Calculs indicatifs : méthodes détaillées sur le site ; les horaires peuvent différer du classeur ou des usages locaux. « — » : horaire non applicable ou indisponible.</p></div></section>`;
    const printPages=selectedPages.map((groups,index)=>printPage(groups,index+1,selectedPages.length,index===selectedPages.length-1?'month-last-page':'')).join('') + printPage(selectedGroups,0,1,'month-single-page');
    const columnControls = printGroups.map(group=>`<fieldset><legend>${escapeHtml(language==='he'?group.he:group.fr)}</legend>${group.cols.map(([id,label])=>`<label><input type="checkbox" data-print-column="${id}" ${selectedColumns.includes(id)?'checked':''} ${selectedColumns.length===1 && selectedColumns.includes(id)?'disabled':''}> <span>${escapeHtml(label || (language==='he'?group.he:group.fr))}</span></label>`).join('')}</fieldset>`).join('');
    view.innerHTML = `<div class="month-toolbar"><button id="month-language" class="language-button" type="button">${language === 'he' ? 'Français' : 'עברית'}</button><button id="month-close" type="button">← Retour aux horaires</button><label class="calendar-label">Calendrier <select id="calendar-type"><option value="gregorian" ${calendar==='gregorian'?'selected':''}>Mois civil</option><option value="hebrew" ${calendar==='hebrew'?'selected':''}>Mois hébraïque</option></select></label><div class="month-switcher"><button id="month-prev" type="button" aria-label="Mois précédent">←</button>${calendar==='gregorian' ? `<label>Mois <input id="month-picker" type="month" value="${month}"></label>` : `<label>Mois hébraïque <select id="hebrew-month">${hebrewMonths(hebrewMonth.getFullYear()).map(h=>`<option value="${h.getMonth()}" ${h.getMonth()===hebrewMonth.getMonth()?'selected':''}>${escapeHtml(hebrewMonthName(h,language))}</option>`).join('')}</select></label><label>Année hébraïque <input id="hebrew-year" type="number" min="4000" max="9999" step="1" value="${hebrewMonth.getFullYear()}"></label>`}<button id="month-next" type="button" aria-label="Mois suivant">→</button></div><label class="print-layout-label">Format d’impression <select id="print-layout"><option value="readable" ${printLayout==='readable'?'selected':''}>2 pages · plus lisible</option><option value="single" ${printLayout==='single'?'selected':''}>1 page · compact</option></select></label><button id="month-print" class="month-print-button" type="button">⎙ Imprimer le mois</button></div><p class="month-tip">${printLayout==='single' ? t('Impression sur une seule page A4 paysage : la police sera plus petite. Choisissez une échelle de 100 % et désactivez les en-têtes et pieds de page du navigateur.') : selectedPages.length===1 ? t('Une seule catégorie sélectionnée : le tableau sera imprimé sur une page A4 paysage. Désactivez les en-têtes et pieds de page du navigateur.') : t('L’impression répartit les horaires sur deux pages A4 paysage pour une meilleure lisibilité. Choisissez une échelle de 100 % et désactivez les en-têtes et pieds de page du navigateur. Faites défiler le tableau horizontalement sur petit écran.')}</p><details class="print-columns" id="print-columns" ${columnsOpen?'open':''}><summary>Choisir les colonnes à imprimer <span class="print-column-count">${selectedColumns.length} / ${allPrintColumnIds.length}</span></summary><p>Décochez les horaires à masquer sur l’impression. Les dates restent affichées ; le tableau à l’écran reste complet.</p><div class="print-column-actions"><button type="button" id="select-all-columns">Tout sélectionner</button><span>Conservez au moins un horaire.</span></div><div class="print-column-grid">${columnControls}</div></details><div class="month-paper"><header class="month-heading"><div><span>OR HAYOM · HORAIRES MENSUELS</span><h1>${monthName}</h1>${dateRange ? `<span class="month-range">${dateRange}</span>` : ''}</div><div class="month-place"><strong>${escapeHtml(cityName())}</strong><span>${lat.toFixed(4)}°, ${lon.toFixed(4)}° · ${elevation} m · ${escapeHtml(tz)}</span></div></header><div class="month-table-wrap"><table class="month-table"><thead><tr><th scope="col">Jour</th><th scope="col">Date hébraïque</th>${monthColumns.map(([label,index])=>`<th scope="col" title="${fullMethods[index][0]} · ${fullMethods[index][1]}">${label}</th>`).join('')}<th scope="col">All.</th><th scope="col">H. temp.</th><th scope="col">Hatsot nuit</th></tr></thead><tbody>${rows}</tbody></table></div><div class="month-footer"><p>${monthLegend}</p><p>Calculs indicatifs : méthodes détaillées sur le site ; les horaires peuvent différer du classeur ou des usages locaux. « — » : horaire non applicable ou indisponible.</p></div></div>${printPages}`;
    translateTree(view, language);
    document.querySelector('#month-language').onclick=()=>{language=language==='fr'?'he':'fr'; localStorage.setItem('zmanim-language',language); applyLanguage(); render(); openMonth(month,calendar,hebrewMonth)};
    document.querySelector('#month-close').onclick=()=>{view.hidden=true;document.body.classList.remove('month-open');document.querySelector('#open-month').focus()};
    const details=document.querySelector('#print-columns');
    details.addEventListener('toggle',()=>{columnsOpen=details.open});
    document.querySelectorAll('[data-print-column]').forEach(input=>input.onchange=e=>{
      const id=Number(e.target.dataset.printColumn);
      selectedColumns=e.target.checked ? [...selectedColumns,id] : selectedColumns.filter(value=>value!==id);
      localStorage.setItem('zmanim-print-columns',JSON.stringify(selectedColumns));
      columnsOpen=true; const scrollY=window.scrollY; update(); window.scrollTo({top:scrollY,behavior:'instant'});
      const restored=document.querySelector(`[data-print-column="${id}"]`);
      (restored?.disabled ? document.querySelector('[data-print-column]:not(:disabled)') : restored)?.focus({preventScroll:true});
    });
    document.querySelector('#select-all-columns').onclick=()=>{selectedColumns=[...allPrintColumnIds];localStorage.setItem('zmanim-print-columns',JSON.stringify(selectedColumns));columnsOpen=true;refresh('select-all-columns')};
    document.querySelector('#print-layout').onchange=e=>{printLayout=e.target.value; localStorage.setItem('zmanim-print-layout',printLayout); refresh('print-layout')};
    document.querySelector('#month-print').onclick=()=>{if(Capacitor.isNativePlatform()){alert(t('Pour imprimer, ouvrez le site dans Safari ou Chrome : l’impression native de cette version n’est pas encore disponible.'));}else window.print()};
    document.querySelector('#calendar-type').onchange=e=>{
      if(e.target.value==='hebrew') hebrewMonth=firstHebrewMonth(parse(month===selected.slice(0,7)?selected:`${month}-01`));
      else month=key(hebrewMonth.greg()).slice(0,7);
      calendar=e.target.value; refresh('calendar-type');
    };
    if(calendar==='gregorian') document.querySelector('#month-picker').onchange=e=>{if(e.target.value){month=e.target.value;refresh('month-picker')}};
    else {
      document.querySelector('#hebrew-month').onchange=e=>{hebrewMonth=new HDate(1,Number(e.target.value),hebrewMonth.getFullYear());refresh('hebrew-month')};
      document.querySelector('#hebrew-year').onchange=e=>{const input=e.target, y=Number(input.value); if(input.validity.valid && Number.isInteger(y) && y>=4000 && y<=9999){hebrewMonth=hebrewMonthInYear(hebrewMonth.getMonth(),y);refresh('hebrew-year')} else input.value=hebrewMonth.getFullYear()};
    }
    const changeMonth = n => {if(calendar==='hebrew') {const next=stepHebrewMonth(hebrewMonth,n);if(next.getFullYear()<4000 || next.getFullYear()>9999) return;hebrewMonth=next;} else {const d=new Date(year,number-1+n,1,12);month=key(d).slice(0,7);} refresh(n<0?'month-prev':'month-next')};
    document.querySelector('#month-prev').onclick=()=>changeMonth(-1);
    document.querySelector('#month-next').onclick=()=>changeMonth(1);
  };
  update();
  view.scrollIntoView({block:'start'});
}

function rerenderKeepingFocus(id) { const {scrollX,scrollY}=window; render(); window.scrollTo({left:scrollX,top:scrollY,behavior:'instant'}); document.getElementById(id)?.focus({preventScroll:true}); }

function render(){
 const z=zman(selected), hd=new HDate(parse(selected)), hills=hilloulotForDate(hilloulot, hd), addedHills=hilloulotForDate(addedHilloulot, hd), fri=move(selected,parse(selected).getDay()===6 ? -1 : (5-parse(selected).getDay()+7)%7), sat=move(fri,1);
 const previousNight = previousNightApplies(z, selected);
 lastRenderedToday = todayString();
 nextNightPhaseChange = previousNight ? z.sunrise().getTime() : Infinity;
 const nightDescription = previousNight ? (language==='he' ? 'אמצע הלילה הקודם: בין שקיעת אתמול לזריחת היום' : 'Nuit en cours : milieu entre le coucher d’hier et le lever de ce matin') : t('Milieu entre le coucher du jour choisi et le lever suivant');
 const cards=methods.map(([icon,title,he,fn,desc],i)=>`<article class="time-card"><div class="card-top"><span class="card-icon ${i===4?'orange':''}">${icons[icon]}</span><span class="card-num">0${i+1}</span></div><div><p class="card-label">${title}</p><p class="card-sub">${he}</p></div><div class="card-bottom"><strong>${time(fn(z,selected), icon === 'sunrise')}</strong>${timerMarkup(fn(z,selected))}<span>${icon==='midnight' ? nightDescription : desc}</span></div></article>`).join('');
 const rows=Array.from({length:7},(_,i)=>{const day=move(selected,i), q=zman(day);return `<tr class="${i===0?'selected-row':''}"><td><span class="day-name">${short(day)}</span>${i===0?'<span class="today-tag">Sélectionné</span>':''}</td><td>${time(q.alotHaShachar())}</td><td>${time(q.sunrise(), true)}</td><td>${time(q.sofZmanShma())}</td><td>${time(q.chatzot())}</td><td>${time(q.sunset())}</td><td>${time(q.tzeit(8.5))}</td></tr>`}).join('');
 document.querySelector('#app').innerHTML=`<header class="topbar"><a class="brand" href="#top" aria-label="Or Hayom accueil"><span class="brand-mark">✳</span><span>or hayom<small>LES HORAIRES DU JOUR</small></span></a><nav aria-label="Navigation principale"><a class="active" href="#horaires">Horaires</a><a href="#semaine">Cette semaine</a><a href="#details">Détails</a><a href="#hilloulot">Hilloulot</a><a href="#methode">À propos</a></nav><div class="header-actions"><button id="compact-open" class="compact-toggle" type="button">Mode compact</button><button id="language-toggle" class="language-button" type="button" aria-label="${language === 'he' ? 'Passer en français' : 'מעבר לעברית'}">${language === 'he' ? 'Français' : 'עברית'}</button><div class="header-right"><span class="live-dot"></span> VOTRE TEMPS, EN LUMIÈRE</div><button id="theme-toggle" class="theme-toggle" type="button" aria-label="Activer le mode sombre" aria-pressed="false">☾ <span>Mode sombre</span></button></div></header>
 <main id="top"><nav class="mobile-nav" aria-label="Accès rapide"><a href="#horaires">Aujourd’hui</a><a href="#semaine">Cette semaine</a><a href="#details">Détails</a><a href="#hilloulot">Hilloulot</a></nav><section class="hero"><div class="hero-content"><div class="eyebrow"><span class="eyebrow-line"></span> UN REPÈRE POUR CHAQUE JOUR</div><h1>Le temps de<br><em>l’essentiel.</em></h1><p>Retrouvez les horaires qui rythment votre journée, calculés avec précision pour votre ville.</p><a href="#horaires" class="hero-link">Voir les horaires <span>↘</span></a></div><div class="hero-art" aria-hidden="true"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="sun"></div><div class="horizon"></div><div class="art-label">LE JOUR SE LÈVE <span>✳</span></div></div><span class="hero-index">01 / LES ZMANIM</span></section>
 <section id="horaires" class="content"><div class="section-head"><div><div class="eyebrow"><span class="eyebrow-line"></span> VOTRE JOURNÉE</div><h2>Les horaires du jour<span class="period">.</span></h2><p class="section-desc">Tous vos repères, du lever à la tombée de la nuit.</p></div><div class="controls"><label class="control"><span>⌖ &nbsp; VILLE</span><select id="city">${Object.keys(cities).map(c=>`<option value="${c}" ${c===city?'selected':''}>${escapeHtml(c==='Lieu personnalisé' ? cityName() : c)}</option>`).join('')}</select></label><label class="control date-control"><span>▦ &nbsp; DATE</span><input id="date" type="date" value="${selected}" aria-label="Choisir une date"></label><button class="configure" id="open-config">⚙ Configurer le lieu</button><button class="month-open-button" id="open-month">▦ Mode mois / imprimer</button></div></div>
 <div class="date-strip"><div role="status" aria-live="polite"><span class="date-symbol">✳</span><span class="date-text">${dateLong(selected)}</span><span class="date-divider"></span><span class="hebrew">${hebrew(selected)}</span></div><div class="date-actions"><button id="prev" aria-label="Jour précédent">←</button><button id="today">Aujourd’hui</button><button id="next" aria-label="Jour suivant">→</button></div></div>
 <div class="cards">${cards}</div><p class="note">${language==='he'?'הספירה מתייחסת לזמן המחושב המדויק בתאריך ובמיקום שנבחרו; לאחר שהזמן חלף מוצג הזמן שעבר.':'Les compteurs utilisent l’instant calculé précis pour la date et le lieu sélectionnés ; après le zman, ils indiquent le temps écoulé.'}</p><p class="note"><span>ⓘ</span> ${language==='he' ? `הזמנים מחושבים עבור ${escapeHtml(cityName())}, לפי השעה המקומית. השיטות והמנהגים עשויים להשתנות.` : `Horaires calculés pour ${escapeHtml(cityName())}, heure locale. Les usages et méthodes de calcul peuvent varier.`}</p>
 <div class="shabbat"><div class="shabbat-icon">✦</div><div class="shabbat-copy"><span class="shabbat-kicker">UN MOMENT À PART</span><h3>À l’approche de Chabbat</h3><p>${language==='he' ? `זמני יום שישי ${new Intl.DateTimeFormat(locale(),{day:'numeric',month:'long'}).format(parse(fri))} עד שבת ${new Intl.DateTimeFormat(locale(),{day:'numeric',month:'long'}).format(parse(sat))} ב־${escapeHtml(cityName())}.` : `Les horaires du vendredi ${new Intl.DateTimeFormat(locale(),{day:'numeric',month:'long'}).format(parse(fri))} au samedi ${new Intl.DateTimeFormat(locale(),{day:'numeric',month:'long'}).format(parse(sat))} à ${escapeHtml(cityName())}.`}</p></div><div class="shabbat-times"><div><small>ALLUMAGE · VENDREDI</small><strong>${time(zman(fri).sunsetOffset(-18))}</strong>${timerMarkup(zman(fri).sunsetOffset(-18))}<span>18 min avant le coucher</span></div><div><small>SORTIE · SAMEDI</small><strong>${time(zman(sat).tzeit(8.5))}</strong>${timerMarkup(zman(sat).tzeit(8.5))}<span>${continuesNextDay(parse(sat)) ? (language==='he' ? 'מעבר ליום טוב · 8.5°' : 'Transition vers un jour de fête · 8,5°') : t('Nuit à 8,5°')}</span></div></div></div>
 </section><section id="semaine" class="weekly content"><div class="weekly-head"><div><div class="eyebrow"><span class="eyebrow-line"></span> POUR ANTICIPER</div><h2>Les 7 prochains jours<span class="period">.</span></h2><p class="section-desc">Une semaine de repères, en un coup d’œil.</p></div><span class="week-location">⌖ &nbsp; ${escapeHtml(cityName())}</span></div><div class="table-wrap"><table><thead><tr><th>JOUR</th><th>AUBE</th><th>LEVER</th><th>FIN CHÉMA</th><th>’HATSOT</th><th>COUCHER</th><th>NUIT</th></tr></thead><tbody>${rows}</tbody></table></div></section>
 <section class="content detailed" id="details"><div class="eyebrow"><span class="eyebrow-line"></span> TOUTES LES OPINIONS</div><h2>Horaires détaillés<span class="period">.</span></h2><p class="section-desc">${language==='he' ? `ליום ${dateLong(selected)} · שעה זמנית: ${hourLength(z)}. זמן שאינו זמין מסומן במקף.` : `Pour le ${dateLong(selected)} · heure saisonnière : ${hourLength(z)}. Les horaires indisponibles sont indiqués par un tiret.`}</p><div class="details-grid">${fullMethods.map(([label,description,fn],index)=>`<div class="detail-row"><div><strong>${label}</strong><span>${label==='Hatsot halaïla' ? nightDescription : index===19 && continuesNextDay(parse(selected)) && Number.isFinite(fn(z,selected).getTime()) ? (language==='he' ? '8.5° · מעבר ליום קודש נוסף, לא סיום רצף החג' : '8,5° · transition vers un autre jour saint, pas fin de la fête') : description}</span></div><div class="detail-time"><b>${time(fn(z,selected), isNetsIndex(index))}</b>${timerMarkup(fn(z,selected))}</div></div>`).join('')}<div class="detail-row"><div><strong>Allumage des bougies</strong><span>Vendredi uniquement · 18 minutes avant le coucher</span></div><div class="detail-time"><b>${parse(selected).getDay()===5 ? time(z.sunsetOffset(-18)) : '—'}</b>${parse(selected).getDay()===5 ? timerMarkup(z.sunsetOffset(-18)) : ''}</div></div></div><p class="note">${language==='he' ? 'זמן יציאת שבת או חג מוצג רק ביום שבת או יום טוב, לפי לוח חוץ לארץ. כאשר למחרת יום קודש נוסף, זו שעת מעבר ולא סוף רצף החג. הזמנים להכוונה בלבד; יש לברר את המנהג המקומי.' : 'La sortie est affichée uniquement le jour de Chabbat ou de fête selon le calendrier de diaspora. Si un autre jour saint suit, il s’agit d’une transition et non de la fin de la fête. Vérifiez les usages locaux.'}</p><p class="note">Les définitions sont des approximations documentées ; elles ne reproduisent pas nécessairement les formules exactes du classeur.</p></section>
 <section id="hilloulot" class="content hill-section"><div class="eyebrow"><span class="eyebrow-line"></span> MÉMOIRE ET TRANSMISSION</div><h2>Hilloulot du jour<span class="period">.</span></h2><p class="section-desc">${hebrew(selected)}</p><h3>${language==='he'?'הרשימה שנוספה':'Liste ajoutée'}</h3><div class="hill-list">${addedHills.length ? addedHills.map(h=>`<div><span>✦</span><bdi dir="rtl" lang="he">${escapeHtml(h.name)}</bdi>${h.inferred ? ` <small>${language==='he'?'(תאריך משוער לפי מיקום ברשימה)':'(date déduite de la liste)'}</small>` : ''}</div>`).join('') : `<p>${language==='he'?'לא מופיעה הילולה ברשימה הנוספת לתאריך זה.':'Aucune hilloula dans la liste ajoutée pour cette date.'}</p>`}</div><h3>${language==='he'?'הרשימה מהקובץ המקורי':'Liste du classeur original'}</h3><div class="hill-list">${hills.length ? hills.map(h=>`<div><span>✦</span>${escapeHtml(h.name)}</div>`).join('') : `<p>${language==='he'?'לא מופיעה הילולה בקובץ המקורי לתאריך זה.':'Aucune hilloula dans le classeur pour cette date.'}</p>`}</div><p class="note">${language==='he'?"ייתכנו כפילויות בין הרשימות. התאריכים לא אומתו. בשנה מעוברת אדר ללא ציון מוצג באדר ב׳; בשנה רגילה גם אדר א׳ וגם אדר ב׳ מוצגים באדר. המנהגים עשויים להשתנות.":"Des doublons peuvent exister entre les deux listes ; les dates n’ont pas été vérifiées. En année embolismique, les entrées d’Adar non précisé figurent en Adar II. En année ordinaire, les deux Adar figurent en Adar. Les usages peuvent varier."}</p></section>
 <dialog id="config-dialog" aria-labelledby="config-title"><form id="config-form"><div class="dialog-heading"><div><div class="eyebrow">VOTRE LOCALISATION</div><h2 id="config-title">Configurer le lieu<span class="period">.</span></h2></div><button type="button" id="close-config" aria-label="Fermer">✕</button></div><p>Recherchez une ville, utilisez votre position GPS ou renseignez les coordonnées manuellement. Vérifiez les informations avant de les enregistrer.</p><div class="location-tools"><div class="search-line"><label for="place-search">Rechercher une ville</label><div><input id="place-search" type="search" autofocus placeholder="Ex. Jérusalem, Paris…" autocomplete="off"><button type="button" id="search-place">Rechercher</button></div></div><button type="button" id="use-gps">⌖ Utiliser ma position GPS</button><p class="privacy-note">La recherche envoie le nom de la ville à Open-Meteo. Pour le GPS, votre navigateur demande votre autorisation et transmet les coordonnées à Open-Meteo pour déterminer le fuseau horaire et l’altitude.</p><p id="location-status" role="status" aria-live="polite"></p><div id="search-results" class="search-results"></div></div><div class="form-grid"><label>Nom du lieu<input name="name" required maxlength="80" value="${escapeHtml(cityName())}"></label><label>Latitude (−90 à 90)<input name="lat" type="number" min="-90" max="90" step="any" required value="${cities[city][0]}"></label><label>Longitude (−180 à 180)<input name="lon" type="number" min="-180" max="180" step="any" required value="${cities[city][1]}"></label><label>Altitude en mètres<input name="elevation" type="number" min="0" max="10000" step="any" required value="${cities[city][3] ?? 0}"></label><label class="full">Fuseau horaire IANA<input name="tz" required value="${escapeHtml(cities[city][2])}" placeholder="Europe/Paris"><small>Exemples : Europe/Paris, Asia/Jerusalem, America/New_York. Le changement d’heure est automatique.</small></label></div><p class="note">Les horizons Est et Ouest personnalisés du classeur ne sont pas pris en charge. L’altitude agit sur les horaires fondés sur le lever et le coucher, pas sur les angles solaires.</p><p id="config-error" role="alert"></p><button class="save-config" type="submit">Enregistrer le lieu</button></form></dialog>
 <section id="methode" class="method content"><div><div class="eyebrow"><span class="eyebrow-line"></span> BON À SAVOIR</div><h2>Un peu de lumière<br><em>sur nos calculs.</em></h2></div><div><p>Les horaires sont calculés à partir de la position du soleil avec la bibliothèque Hebcal, à l’altitude choisie (zéro par défaut). Le Chéma suit l’opinion du Gaon de Vilna ; l’aube est calculée à 16,1° et la nuit à 8,5°.</p><p>Ces horaires peuvent différer du fichier Excel d’origine ou des usages de votre communauté. Pour toute décision religieuse, rapprochez-vous de votre autorité rabbinique.</p></div></section></main><footer><a class="brand footer-brand" href="#top"><span class="brand-mark">✳</span><span>or hayom<small>LES HORAIRES DU JOUR</small></span></a><span>Un peu de clarté, chaque jour. · Version ${escapeHtml(buildRevision.slice(0, 7))}</span><a href="#top">REMONTER ↑</a></footer><section id="compact-view" class="compact-view" aria-label="Horaires en mode compact"><div class="compact-header"><strong>✳ Or Hayom</strong><div><button type="button" id="compact-language" aria-label="${language === 'he' ? 'Passer en français' : 'מעבר לעברית'}">${language === 'he' ? 'FR' : 'עב'}</button><button type="button" id="compact-theme" aria-label="${document.documentElement.dataset.theme==='dark' ? t('Activer le mode clair') : t('Activer le mode sombre')}">${document.documentElement.dataset.theme==='dark'?'☀':'☾'}</button></div></div><p class="compact-kicker">LES HORAIRES DU JOUR</p><label class="compact-city-label">Ville<select id="compact-city">${Object.keys(cities).map(c=>`<option value="${c}" ${c===city?'selected':''}>${escapeHtml(c==='Lieu personnalisé' ? cityName() : c)}</option>`).join('')}</select></label><div class="compact-date"><button type="button" id="compact-prev" aria-label="Jour précédent">←</button><div><strong>${dateLong(selected)}</strong><span>${hebrew(selected)}</span></div><button type="button" id="compact-next" aria-label="Jour suivant">→</button></div><label class="compact-date-picker">Choisir une date <input id="compact-date-input" type="date" value="${selected}"></label><div class="compact-times">${methods.map(([icon,title,,fn])=>`<div><span>${title}</span><div class="compact-time"><strong class="${icon==='sunrise'?'compact-time-seconds':''}">${time(fn(z,selected), icon==='sunrise')}</strong>${timerMarkup(fn(z,selected))}</div></div>`).join('')}</div><p class="compact-note">Horaires indicatifs · heure locale<br>${nightDescription}<br>Version ${escapeHtml(buildRevision.slice(0, 7))}</p><div class="compact-actions"><button type="button" id="compact-config">Configurer le lieu</button><button type="button" id="compact-close">Vue complète</button></div></section><section id="month-view" class="month-view" hidden aria-label="Horaires mensuels"></section>`;
 translateTree(document.querySelector('#app'), language);
 updateTimers();
 document.querySelector('#compact-open').onclick=()=>{setCompact(true);render();window.scrollTo(0,0)};
 document.querySelector('#compact-close').onclick=()=>{setCompact(false);render();window.scrollTo(0,0)};
 document.querySelector('#compact-config').onclick=()=>{setCompact(false);render();document.querySelector('#config-dialog').showModal()};
 document.querySelector('#compact-language').onclick=()=>{language=language==='fr'?'he':'fr';localStorage.setItem('zmanim-language',language);applyLanguage();render()};
 document.querySelector('#compact-theme').onclick=()=>{const next=document.documentElement.dataset.theme==='dark' ? 'light' : 'dark';document.documentElement.dataset.theme=next;localStorage.setItem('zmanim-theme',next);render()};
 document.querySelector('#compact-city').onchange=e=>{city=e.target.value;localStorage.setItem('zmanim-city',city);rerenderKeepingFocus('compact-city')};
 document.querySelector('#compact-date-input').onchange=e=>{if(e.target.value){selected=e.target.value;rerenderKeepingFocus('compact-date-input')}};
 document.querySelector('#compact-prev').onclick=()=>{selected=move(selected,-1);rerenderKeepingFocus('compact-prev')};
 document.querySelector('#compact-next').onclick=()=>{selected=move(selected,1);rerenderKeepingFocus('compact-next')};
 document.querySelector('#language-toggle').onclick=()=>{language=language==='fr'?'he':'fr'; localStorage.setItem('zmanim-language',language); applyLanguage(); render()};
 const themeButton=document.querySelector('#theme-toggle');
 const syncThemeButton=()=>{const dark=document.documentElement.dataset.theme==='dark'; themeButton.setAttribute('aria-pressed',String(dark)); themeButton.setAttribute('aria-label',dark ? t('Activer le mode clair') : t('Activer le mode sombre')); themeButton.innerHTML=dark ? `☀ <span>${t('Mode clair')}</span>` : `☾ <span>${t('Mode sombre')}</span>`;};
 syncThemeButton();
 themeButton.onclick=()=>{const next=document.documentElement.dataset.theme==='dark' ? 'light' : 'dark'; document.documentElement.dataset.theme=next; try {localStorage.setItem('zmanim-theme',next)} catch {} syncThemeButton();};
 document.querySelector('#open-month').onclick=()=>openMonth();
 const dialog=document.querySelector('#config-dialog');
 document.querySelector('#open-config').onclick=()=>dialog.showModal();
 document.querySelector('#close-config').onclick=()=>dialog.close();
 const form=document.querySelector('#config-form');
 const status=document.querySelector('#location-status');
 const results=document.querySelector('#search-results');
 let requestId=0;
 const fillLocation = place => {
   form.elements.name.value=place.name;
   form.elements.lat.value=Number(place.latitude).toFixed(6);
   form.elements.lon.value=Number(place.longitude).toFixed(6);
   form.elements.elevation.value=Number.isFinite(place.elevation) && place.elevation >= 0 && place.elevation <= 10000 ? Math.round(place.elevation) : 0;
   form.elements.tz.value=place.timezone;
   results.replaceChildren();
   status.textContent=t('Lieu renseigné. Vérifiez les informations puis cliquez sur « Enregistrer le lieu ».');
 };
 const getJson = async url => { const response=await fetch(url); if(!response.ok) throw new Error('Service indisponible'); return response.json(); };
 const searchPlace = async () => {
   const query=document.querySelector('#place-search').value.trim();
   const id=++requestId; results.replaceChildren();
   if(query.length<2){status.textContent=t('Saisissez au moins deux caractères pour rechercher une ville.');return;}
   status.textContent=t('Recherche en cours…');
   try {
     const params=new URLSearchParams({name:query,count:'10',language:language,format:'json'});
     const data=await getJson('https://geocoding-api.open-meteo.com/v1/search?'+params);
     if(id!==requestId || !dialog.open) return;
     const places=(data.results || []).filter(p=>Number.isFinite(p.latitude) && Number.isFinite(p.longitude) && p.timezone && validZone(p.timezone));
     if(!places.length){status.textContent=t('Aucun lieu trouvé. Essayez une autre recherche ou saisissez les coordonnées manuellement.');return;}
     status.textContent=t('Sélectionnez un résultat :');
     for(const place of places){
       const button=document.createElement('button'); button.type='button';
       button.textContent=[place.name,place.admin1,place.country].filter(Boolean).join(' · ');
       button.addEventListener('click',()=>{requestId++;fillLocation({...place,name:[place.name,place.admin1,place.country].filter(Boolean).join(', ').slice(0,80)})});
       results.append(button);
     }
   } catch { if(id===requestId && dialog.open) status.textContent=t('Recherche indisponible. Vérifiez votre connexion ou saisissez les coordonnées manuellement.'); }
 };
 document.querySelector('#search-place').onclick=searchPlace;
 document.querySelector('#place-search').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();searchPlace()}};
 document.querySelector('#use-gps').onclick=async ()=>{
   const id=++requestId; results.replaceChildren();
   status.textContent=t('Autorisez la localisation dans votre navigateur…');
   try {
     const position=await getDevicePosition();
     if(id!==requestId || !dialog.open) return;
     status.textContent=t('Position reçue, recherche du fuseau horaire…');
     try {
       const {latitude,longitude}=position.coords;
       const params=new URLSearchParams({latitude:String(latitude),longitude:String(longitude),timezone:'auto',current:'temperature_2m'});
       const data=await getJson('https://api.open-meteo.com/v1/forecast?'+params);
       if(id!==requestId || !dialog.open) return;
       if(!data.timezone || !validZone(data.timezone)) throw new Error('Fuseau indisponible');
       fillLocation({name:'Ma position GPS',latitude,longitude,timezone:data.timezone,elevation:data.elevation});
     } catch {if(id===requestId && dialog.open) { form.elements.name.value='Ma position GPS'; form.elements.lat.value=position.coords.latitude.toFixed(6); form.elements.lon.value=position.coords.longitude.toFixed(6); form.elements.tz.value=''; status.textContent=t('Position obtenue, mais fuseau horaire indisponible. Renseignez le fuseau et l’altitude manuellement.'); }}
   } catch (error) {if(id===requestId && dialog.open) status.textContent=error.code===1 ? t('Accès à la position refusé. Autorisez-le dans votre navigateur ou recherchez une ville.') : t('Position indisponible. Réessayez ou recherchez une ville.');}
 };
 dialog.addEventListener('close',()=>{requestId++;});
 document.querySelector('#config-form').onsubmit=e=>{ e.preventDefault(); const f=new FormData(e.currentTarget); const next={name:String(f.get('name')).trim(),lat:Number(f.get('lat')),lon:Number(f.get('lon')),elevation:Number(f.get('elevation')),tz:String(f.get('tz')).trim()}; if(!next.name || !validZone(next.tz)){document.querySelector('#config-error').textContent=t('Indiquez un nom et un fuseau horaire IANA valide.');return} custom=next; cities['Lieu personnalisé']=[next.lat,next.lon,next.tz,next.elevation]; city='Lieu personnalisé'; localStorage.setItem('zmanim-custom',JSON.stringify(next)); localStorage.setItem('zmanim-city',city); render(); };
 document.querySelector('#city').onchange=e=>{city=e.target.value; localStorage.setItem('zmanim-city',city);rerenderKeepingFocus('city')};
 document.querySelector('#date').onchange=e=>{if(e.target.value){selected=e.target.value;rerenderKeepingFocus('date')}};
 document.querySelector('#prev').onclick=()=>{selected=move(selected,-1);rerenderKeepingFocus('prev')}; document.querySelector('#next').onclick=()=>{selected=move(selected,1);rerenderKeepingFocus('next')}; document.querySelector('#today').onclick=()=>{selected=todayString();rerenderKeepingFocus('today')};
}
render();
function tick() {
  const currentToday = todayString();
  // Do not rebuild the interface while the monthly editor is open.
  if (!document.body.classList.contains('month-open') && (currentToday !== lastRenderedToday || Date.now() >= nextNightPhaseChange)) {
    if (selected === lastRenderedToday && currentToday !== lastRenderedToday) selected = currentToday;
    const {scrollX,scrollY}=window, focused=document.activeElement?.id;
    render();
    window.scrollTo({left:scrollX,top:scrollY,behavior:'instant'});
    if (focused) document.getElementById(focused)?.focus({preventScroll:true});
  } else updateTimers();
}
setInterval(tick, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

const themePreference=window.matchMedia('(prefers-color-scheme: dark)');
themePreference.addEventListener('change', event => {
  try { if (localStorage.getItem('zmanim-theme')) return; } catch { return; }
  document.documentElement.dataset.theme=event.matches ? 'dark' : 'light';
  const compactTheme=document.querySelector('#compact-theme');
  if (compactTheme) {compactTheme.textContent=event.matches ? '☀' : '☾'; compactTheme.setAttribute('aria-label',t(event.matches ? 'Activer le mode clair' : 'Activer le mode sombre'));}
  const button=document.querySelector('#theme-toggle');
  if (button) { const dark=event.matches; button.setAttribute('aria-pressed',String(dark)); button.setAttribute('aria-label',dark ? t('Activer le mode clair') : t('Activer le mode sombre')); button.innerHTML=dark ? `☀ <span>${t('Mode clair')}</span>` : `☾ <span>${t('Mode sombre')}</span>`; }
});

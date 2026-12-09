// Values index into the monthly row: fullMethods in order, then candles and seasonal hour.
// Groups follow the order of the original workbook's bilingual heading.
export const printGroups = [
 {he:'תחילת הקרבנות',fr:'Début des korbanot', cols:[[0,'']]},
 {he:'עלות השחר',fr:'Lever du jour (aube)',cols:[[1,'R. Posen'],[2,'R. Ovadia'],[22,'R. Mazouz']]},
 {he:'זמן טלית ותפילין',fr:'Talith et téfilin',cols:[[3,'R. Posen'],[4,'R. Ovadia'],[23,'R. Mazouz']]},
 {he:'הנץ החמה',fr:'Lever du soleil',cols:[[5,'Standard'],[26,'Ich Matsliah']]},
 {he:'סוף זמן קריאת שמע',fr:'Fin lecture du Chéma',cols:[[6,'M.A. Posen'],[7,'M.A. Ovadia'],[24,'M.A. Mazouz'],[8,'G. Vilna']]},
 {he:'סוף ברכות שמע',fr:'Fin bénédictions',cols:[[9,'G. Vilna']]},
 {he:'חצות היום',fr:'Milieu du jour',cols:[[10,'Hatsot']]},
 {he:'מנחה גדולה',fr:'Min’ha guédola',cols:[[11,'']]},
 {he:'מנחה קטנה',fr:'Min’ha kétana',cols:[[12,'']]},
 {he:'פלג המנחה',fr:'Plag hamin’ha',cols:[[13,'G. Vilna'],[14,'M. Avraham']]},
 {he:'הדלקת נרות שבת',fr:'Allumage Chabbat',cols:[[27,'−18 min']]},
 {he:'שקיעת החמה',fr:'Coucher du soleil',cols:[[15,'']]},
 {he:'לילה דגאונים',fr:'Nuit des Guéonim',cols:[[16,'13,5 min'],[17,'6°']]},
 {he:'מצות קריאת שמע',fr:'Chéma du soir',cols:[[18,'7,5°']]},
 {he:'מוצאי שבת וחג',fr:'Sortie / transition Chabbat ou fête',cols:[[19,'8,5°']]},
 {he:'לילה לפי רבנו תם',fr:'Nuit Rabbénou Tam',cols:[[20,'R. Ovadia'],[21,'R. Posen'],[25,'R. Mazouz']]},
 {he:'חצות הלילה',fr:'Hatsot de la nuit',cols:[[29,'']]},
 {he:'שעה זמנית',fr:'Heure saisonnière',cols:[[28,'']]},
];
export const printGroupPages = [printGroups.slice(0,7),printGroups.slice(7)];

/** Keep headings in their original order and omit empty groups. */
export function selectPrintGroups(indices, groups = printGroups) {
  const wanted = new Set(indices);
  return groups.map(group => ({...group, cols:group.cols.filter(([index])=>wanted.has(index))}))
    .filter(group=>group.cols.length > 0);
}

/** Balance across two pages without splitting a group; one group uses one page. */
export function splitPrintGroups(groups) {
  if (groups.length < 2) return groups.length ? [groups] : [];
  const total=groups.reduce((sum,g)=>sum+g.cols.length,0);
  let count=0, best=1, distance=Infinity;
  for(let i=1;i<groups.length;i++) {
    count+=groups[i-1].cols.length;
    const delta=Math.abs(total-2*count);
    if(delta<distance){distance=delta;best=i;}
  }
  return [groups.slice(0,best), groups.slice(best)];
}

export const allPrintColumnIds = printGroups.flatMap(group=>group.cols.map(([index])=>index));
export function readPrintColumns(value) {
  try {
    const saved=JSON.parse(value);
    if(!Array.isArray(saved)) return [...allPrintColumnIds];
    // Existing full-table preferences should include newly introduced columns.
    if (!saved.includes(29) && Array.from({length:29},(_,i)=>i).every(id=>saved.includes(id))) saved.push(29);
    const valid=allPrintColumnIds.filter(id=>saved.includes(id));
    return valid.length ? valid : [...allPrintColumnIds];
  } catch { return [...allPrintColumnIds]; }
}

// Key daily and Shabbat times are emphasised regardless of the selected columns.
export const importantPrintColumnIds = new Set([1, 2, 22, 5, 26, 6, 7, 24, 8, 10, 27, 15, 16, 17, 18, 19, 20, 21, 25, 29]);

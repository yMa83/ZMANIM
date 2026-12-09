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
 {he:'מוצאי שבת',fr:'Fin de Chabbat',cols:[[19,'8,5°']]},
 {he:'לילה לפי רבנו תם',fr:'Nuit Rabbénou Tam',cols:[[20,'R. Ovadia'],[21,'R. Posen'],[25,'R. Mazouz']]},
 {he:'שעה זמנית',fr:'Heure saisonnière',cols:[[28,'']]},
];
export const printGroupPages = [printGroups.slice(0,7),printGroups.slice(7)];

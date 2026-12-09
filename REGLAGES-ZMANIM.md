# Réglages et méthodes des horaires — Or Hayom

Ce document décrit les réglages et les formules **actuellement utilisés par le site**. Il permet de reproduire ses résultats ; il ne constitue pas une validation halakhique. Les calculs sont des estimations astronomiques et peuvent différer du fichier `zmanim-PARIS.xls`, d'autres calendriers et des usages de votre communauté. Pour la pratique, demandez conseil à votre autorité rabbinique.

> **Écarts connus avec le tableau de formules fourni :** le site calcule le début des korbanot à −19,8°, alors que ce tableau indique 90 minutes saisonnières avant le lever. Le plag Maguen Avraham du site utilise une journée prolongée de 72 minutes saisonnières de chaque côté ; le tableau fourni décrit plutôt 1 h 15 saisonnière avant la nuit des Guéonim (13,5 minutes saisonnières après le coucher). Ces méthodes peuvent donner des résultats sensiblement différents. Le site ne propose pas actuellement de réglage pour choisir ces variantes.

## 1. Choisir la date et le lieu

1. Choisir la **date civile** dans « Date », ou utiliser les flèches pour changer de jour. « Aujourd'hui » utilise la date courante dans le fuseau horaire du lieu sélectionné.
2. Choisir une ville dans « Ville », ou ouvrir **Configurer le lieu**.
3. Pour un lieu personnalisé, rechercher une ville, utiliser le GPS ou saisir les paramètres ci-dessous, puis vérifier et enregistrer.

| Paramètre | Réglage et effet |
|---|---|
| Nom | Nom affiché ; il ne modifie pas le calcul. |
| Latitude | De −90° à +90° en degrés décimaux ; nord positif, sud négatif. |
| Longitude | De −180° à +180° en degrés décimaux ; est positif, ouest négatif. |
| Altitude | De 0 à 10 000 m. Elle ajuste le lever et le coucher standard et les calculs qui en dépendent. |
| Fuseau horaire | Identifiant IANA, par exemple `Europe/Paris`, `Asia/Jerusalem` ou `America/New_York`. L'heure d'été est appliquée selon ce fuseau, sans saisie manuelle GMT. |

Pour **Paris**, la configuration prédéfinie est latitude **48,888°**, longitude **2,375022°**, altitude **0 m** et fuseau **Europe/Paris**. C'est le lieu par défaut. Les autres villes prédéfinies ont aussi une altitude de 0 m.

La recherche transmet le nom recherché à Open-Meteo. Le GPS demande l'autorisation du navigateur et transmet les coordonnées à Open-Meteo pour obtenir le fuseau et une estimation d'altitude. Ces fonctions nécessitent Internet ; le GPS nécessite un contexte sécurisé, tel que HTTPS. Les valeurs reçues peuvent être modifiées avant l'enregistrement. Le lieu personnalisé est conservé dans le navigateur.

**Limites du lieu :** les horizons Est et Ouest et les reliefs personnalisés du classeur ne sont pas pris en charge. Les calculs par angle solaire, dont le Nets Ich Matsliah, n'appliquent pas l'altitude. Le Hatsot affiché par Hebcal utilise le lever et le coucher au niveau de la mer ; il peut donc différer légèrement du milieu des lever et coucher ajustés à l'altitude utilisés dans les formules symétriques ci-dessous.

## 2. Définitions pour lire les formules

- **L** : lever du soleil standard, avec altitude si elle est renseignée.
- **C** : coucher du soleil standard, avec altitude si elle est renseignée.
- **H** : durée d'une heure saisonnière, égale à `(C − L) / 12`.
- **m** : une minute saisonnière, égale à `H / 60`. Elle n'est pas nécessairement égale à une minute de 60 secondes.
- **M** : milieu de L et C, soit `(L + C) / 2`.
- **A(α)** : moment du matin où le centre du soleil est à α degrés sous l'horizon ; **N(α)** : moment correspondant le soir. Les angles ne sont pas corrigés par l'altitude.
- **Nuit symétrique d'une aube A** : `2 × M − A`. La fin du Chéma sur cette journée est `A + (nuit symétrique − A) / 4`.

Les opérations sur les horaires sont effectuées sur des instants. L'affichage utilise le fuseau choisi et montre les heures et minutes ; le Nets standard et le Nets Ich Matsliah sont affichés avec les secondes, y compris dans les tableaux et à l'impression. Des différences d'algorithme ou de précision peuvent produire des écarts avec le classeur.

## 3. Tous les horaires détaillés

Ces définitions sont fixes dans la version actuelle : elles sont affichées simultanément dans « Horaires détaillés » et dans le tableau mensuel, et **ne sont pas des options réglables** dans l'interface.

| Horaire affiché | Formule ou réglage du site |
|---|---|
| Début des korbanot | `A(19,8°)` — voir l'écart connu en introduction. |
| Aube · R. Posen | `A(16,1°)`. |
| Aube · R. Ovadia | `L − 72 × m`. |
| Aube · Rav Mazouz | `L − 72 minutes fixes`. |
| Talith et téfilin · R. Posen | `A(11°)`. |
| Talith et téfilin · R. Ovadia | `L − 66 × m`, soit six minutes saisonnières après son aube. |
| Talith et téfilin · Rav Mazouz | Aube Rav Mazouz + 6 minutes fixes, soit `L − 66 minutes fixes`. |
| Lever du soleil | `L` ; lever standard Hebcal, avec altitude activée. |
| Nets · Ich Matsliah | `A(0,3°)`, sans ajustement d'altitude. La feuille correspondante du classeur utilise un zénith de 90,3°. |
| Fin Chéma · M. Avraham / R. Posen | Chéma calculé entre l'aube Posen et sa nuit symétrique autour de M. |
| Fin Chéma · M. Avraham / R. Ovadia | `L + 144 × m`, équivalent à un quart de la journée allant de `L − 72 × m` à `C + 72 × m`. |
| Fin Chéma · Rav Mazouz | Chéma calculé entre l'aube Mazouz et sa nuit symétrique autour de M. |
| Fin Chéma · Gaon de Vilna | `L + 3 × H`. |
| Fin des bénédictions du Chéma | `L + 4 × H` ; méthode Gaon de Vilna. |
| Milieu du jour · Hatsot | `chatzot()` de Hebcal : milieu des lever et coucher **au niveau de la mer**. |
| Min'ha guédola | `L + 6,5 × H`. |
| Min'ha kétana | `L + 9,5 × H`. |
| Plag hamin'ha · Gaon de Vilna | `L + 10,75 × H`. |
| Plag hamin'ha · M. Avraham | `L + (10,75 × 72 − 72) × m` — voir l'écart connu en introduction. |
| Coucher du soleil | `C` ; coucher standard Hebcal, avec altitude activée. |
| Nuit des Guéonim · minutes | `C + 13,5 × m`. |
| Nuit des Guéonim · degrés | `N(6°)`. |
| Chéma du soir | `N(7,5°)`. |
| Sortie / transition de Chabbat ou fête | `N(8,5°)` uniquement le jour de Chabbat ou de Yom Tov selon le calendrier de diaspora. Si un autre jour saint suit, cette heure indique une transition et non la fin de la fête. Vérifier les usages locaux ; le calendrier israélien n’est pas encore proposé. |
| Nuit · Rabbénou Tam / R. Ovadia | `C + 72 × m`. |
| Nuit · Rabbénou Tam / R. Posen | Nuit symétrique de `A(16,1°)` autour de M. |
| Nuit · Rabbénou Tam / Rav Mazouz | Nuit symétrique de l'aube Mazouz autour de M ; équivaut ici à `C + 72 minutes fixes`. |
| Allumage des bougies | Le vendredi uniquement : `C − 18 minutes fixes`. Le site ne calcule pas ici tous les cas de fêtes. |
| Heure saisonnière | `H`, affichée en heures et minutes dans le tableau mensuel. |

Dans les cartes principales et la vue compacte, seuls six repères sont affichés : aube à 16,1°, lever, fin du Chéma du Gaon de Vilna, Hatsot, coucher et nuit à 8,5°. Le détail et le mois contiennent les autres opinions.

Le bloc Chabbat présente le vendredi et le samedi associés à la date choisie : allumage 18 minutes fixes avant le coucher du vendredi et sortie à 8,5° le samedi. Ce ne sont pas des réglages modifiables dans l'interface.

## 4. Méthode astronomique et cas indisponibles

Le site utilise `@hebcal/core` et sa classe `Zmanim`, fondée sur les calculs solaires de la NOAA. L'altitude est activée pour les calculs de lever/coucher standard ; les angles sous l'horizon ne sont pas corrigés par l'altitude. Les valeurs sont calculées localement dans le navigateur, sans appel réseau pour les horaires eux-mêmes.

À certaines latitudes et dates, le lever, le coucher ou un angle solaire peuvent ne pas exister. Un horaire dépendant d'une valeur indisponible est affiché **« — »** : le site ne le remplace pas par une approximation polaire. La date hébraïque est celle de la date civile choisie ; elle n'est pas automatiquement avancée après le coucher du soleil.

## 5. Réglages d'affichage et impression

- **Français / עברית** : sélecteur dans l'en-tête et dans le mode mensuel. L'hébreu utilise une présentation de droite à gauche. Les noms de hilloulot restent dans la transcription du classeur.
- **Mode sombre / clair** : suit le système tant qu'aucun choix n'a été enregistré ; le bouton permet ensuite de le choisir manuellement.
- **Mode compact** : sélection manuelle possible ; automatique sur un écran de 320 pixels ou moins tant qu'aucun choix n'est enregistré. C'est une vue web, pas une application watchOS native.
- **Mode mois / imprimer** : choisir le calendrier civil ou hébraïque, puis le mois et le format « 1 page · compact » ou « 2 pages · plus lisible ». En calendrier hébraïque, sélectionner aussi l’année ; Adar I et II apparaissent dans les années embolismiques. Les dates civiles indiquées correspondent à la partie diurne des dates hébraïques. Utiliser « Choisir les colonnes à imprimer » pour masquer les horaires non souhaités ; les dates restent toujours visibles et le tableau à l’écran reste complet. La sélection est conservée dans le navigateur. Si une seule catégorie subsiste, le mode deux pages imprime une seule page. Les en-têtes sont groupés en hébreu et en français. Pour remplir les pages, choisir A4 paysage, une échelle de 100 % et désactiver les en-têtes et pieds de page du navigateur ; vérifier l'aperçu avant impression.
- Les préférences de langue, thème, mode compact, lieu et format d'impression sont stockées dans le navigateur. Effacer les données du site peut les réinitialiser.

## 6. Hilloulot

Les noms proviennent de la feuille `Hilloulotes` du classeur. Ils sont associés à la date hébraïque de la journée sélectionnée. Pour une année non embolismique, le site affiche les entrées d'Adar II pendant Adar ; les usages de commémoration peuvent varier. L'absence de nom signifie seulement qu'aucune entrée n'est indiquée pour cette date dans les données importées.

## 7. Vérification et fichiers de référence

Exemple de contrôle : à Paris, le **1er décembre 2026**, Rabbénou Tam selon Rav Posen s'affiche à **18:38**, et le Nets Ich Matsliah vers **08:26** (les secondes sont affichées sur le site). Les autres horaires de cet exemple sont affichés à la minute ; elles sont des contrôles techniques, pas des instructions de pratique.

- `src/main.js` : villes, fuseau, altitude, formules et présentation.
- `src/calculations.js` : formules Posen, Mazouz et Ich Matsliah.
- `src/print-layout.js` : ordre et regroupement des colonnes imprimées.
- `src/hilloulot.json` : données importées du classeur.
- `test/calculations.test.js` et `test/print-layout.test.js` : tests automatisés, exécutables avec `npm test`.

# Or Hayom — Zmanim

Site statique en français inspiré du classeur `zmanim-PARIS.xls`. Les horaires sont calculés dans le navigateur avec [Hebcal](https://github.com/hebcal/hebcal-es6). Les calculs sont des approximations, et ne reproduisent pas nécessairement toutes les formules ou options du classeur.

## Développement

```sh
npm install
npm run dev
npm run build
```

## Déploiement Netlify

Importer ce dépôt dans Netlify. La commande de compilation est `npm run build` et le dossier publié est `dist` (également indiqués dans `netlify.toml`). Aucun serveur ou clé API n'est nécessaire.

Pour le détail complet des réglages et des formules, voir [Réglages et méthodes des horaires](REGLAGES-ZMANIM.md).

## Données et méthodes

Le lieu personnalisé permet de rechercher une ville, d’utiliser la position GPS ou de saisir latitude, longitude, altitude et fuseau horaire IANA (avec changement d'heure automatique). La recherche transmet le nom de la ville à Open-Meteo ; la position GPS nécessite l’autorisation du navigateur et transmet les coordonnées à Open-Meteo pour obtenir fuseau et altitude. Ces fonctions nécessitent une connexion Internet et le GPS nécessite un contexte sécurisé (HTTPS ou localhost). Vérifiez les résultats avant de les enregistrer. Il est conservé dans le navigateur. Les horizons Est et Ouest personnalisés du classeur ne sont pas pris en charge. Les angles solaires ne sont pas ajustés en fonction de l'altitude ; les horaires fondés sur le lever et le coucher le sont.

La page détaille les méthodes utilisées pour chaque horaire ; certaines sont des approximations des opinions du classeur et peuvent varier. Les horloges indiquent l'heure locale du lieu choisi. En régions polaires, les horaires incalculables sont affichés « — ». L'allumage de Chabbat est calculé 18 minutes avant le coucher, la sortie à 8,5°. Consultez votre autorité rabbinique pour la pratique.

Les hilloulot proviennent de la feuille `Hilloulotes` du classeur et suivent la date hébraïque civile sélectionnée. En année non embolismique, les entrées d'Adar II sont associées à Adar ; les usages peuvent varier. Pour régénérer `src/hilloulot.json`, installer `xlrd` puis exécuter `python scripts/extract-hilloulot.py`.

## Impression mensuelle

Le bouton « Mode mois / imprimer » affiche tous les horaires détaillés du mois pour le lieu sélectionné. Choisir « Mois civil » ou « Mois hébraïque » ; le mois et l’année hébraïques, y compris Adar I et II, sont sélectionnables. Les dates civiles correspondantes apparaissent dans le tableau. Le mois peut être changé sans modifier la date affichée sur la page principale. Le sélecteur d'impression permet de choisir deux pages plus lisibles ou une seule page compacte. « Choisir les colonnes à imprimer » permet de masquer des horaires ; les dates restent toujours visibles et le choix est conservé dans le navigateur. Si une seule catégorie reste sélectionnée, le mode deux pages imprime une seule page. En mode deux pages, chacune reprend toutes les dates. Choisir A4 paysage, une échelle de 100 %, et désactiver les en-têtes et pieds de page du navigateur dans la boîte d'impression. L'aperçu du navigateur permet de vérifier le résultat avant impression.

Le sélecteur « עברית / Français » permet de changer la langue du site et de la feuille mensuelle imprimable. Le choix est conservé dans le navigateur. Les noms des hilloulot restent dans la transcription française du fichier d'origine.

## Petits écrans

La mise en page est adaptée aux iPhone. Le bouton « Mode compact » affiche les principaux horaires dans une vue verticale, utilisable aussi sur les très petits écrans ; elle s'active automatiquement à 320 pixels ou moins tant qu'aucun choix n'a été enregistré. La vue complète reste accessible. Il s'agit d'un site web adaptatif, pas d'une application watchOS native : l'accès et les capacités du navigateur sur Apple Watch dépendent de la version de watchOS.

### Opinions Posen, Mazouz et Ich Matsliah

Pour Rabbénou Tam selon Rav Posen, la nuit est le symétrique de l'aube à 16,1° autour du milieu entre le lever et le coucher ; le Chéma correspondant utilise la même journée. L'option Rav Mazouz du classeur utilise une aube 72 minutes fixes avant le lever, les téfilin six minutes fixes plus tard et une nuit symétrique autour du milieu du jour ; le Chéma associé est calculé sur cette journée. Le Nets Ich Matsliah utilise le centre du soleil à 0,3° sous l'horizon, sans ajustement d'altitude, conformément à la feuille correspondante. Ces horaires figurent dans le détail et les tableaux mensuels ; les différences de modèles astronomiques et d'arrondis peuvent produire de légers écarts avec le classeur. Ils ne remplacent pas une décision rabbinique.

Les tests de ces formules se lancent avec `npm test`.

Les feuilles imprimées utilisent des en-têtes groupés en hébreu et en français, inspirés du classeur. Les colonnes supplémentaires pour Rav Mazouz et Ich Matsliah restent présentes ; la version sur deux pages conserve les groupes et améliore la lisibilité.

## Applications mobiles

Les projets Android et iOS et le workflow de création d'un APK de test et d'un IPA iOS non signé pour LiveContainer sont décrits dans [MOBILE.md](MOBILE.md). Ils nécessitent respectivement le SDK Android et Xcode ; les fichiers générés doivent être testés sur appareil.

La navigation rapide est accessible sur mobile ; les commandes de date conservent le focus après modification. Les calculs du mois sont réutilisés lors du choix des colonnes d'impression afin de rendre cette personnalisation plus réactive.

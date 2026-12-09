# Applications mobiles Or Hayom

Les projets Capacitor dans `android/` et `ios/` emballent le site et ses calculs locaux : aucun serveur n'est requis pour afficher les horaires des villes enregistrées. Le GPS et la recherche de lieux sont facultatifs ; Open-Meteo est contacté pour la recherche et pour déterminer le fuseau et l'altitude à partir du GPS. Les préférences sont séparées de celles du navigateur. La géolocalisation demande une autorisation explicite.

## Génération automatique sur GitHub

Le workflow **Build mobile apps** (`.github/workflows/mobile-apps.yml`) s'exécute après un push, ou manuellement depuis Actions. Il téléverse deux artefacts pendant 14 jours :

- **Or-Hayom-Android-APK** : `app-debug.apk`, signé avec la clé de débogage du runner. C'est un APK de test installable, pas une version de production ni un AAB Play Store. La clé de débogage peut changer entre deux exécutions : une mise à jour peut nécessiter de désinstaller l'ancien APK, ce qui efface les données locales.
- **Or-Hayom-iOS-unsigned-IPA** : `Or-Hayom-LiveContainer-<révision>-unsigned.ipa`, contenant l'application iOS compilée sans signature, destinée à l'import dans LiveContainer. Elle n'est pas installable directement comme application iOS signée. LiveContainer doit déjà être installé et configuré ; ouvrir LiveContainer, utiliser `+`, puis sélectionner l'IPA. Selon la version d'iOS et la configuration de LiveContainer, une signature ou le JIT peut être nécessaire. La compatibilité et les permissions doivent être vérifiées sur l'appareil ; cette version n'est pas une application watchOS.

Dans GitHub, ouvrir l'exécution réussie du workflow, puis télécharger et décompresser l'artefact. Ces fichiers ne sont disponibles que si les actions GitHub sont autorisées et que les compilations réussissent.

## Construire localement

Prérequis communs : Node.js 22+, `npm ci`, puis `npm run build` et `npx cap sync`.

- **Android** : Android Studio, JDK 21, SDK Android API 36 et outils de compilation 36.0.0. Dans `android/`, lancer `./gradlew assembleDebug`. Le résultat est `android/app/build/outputs/apk/debug/app-debug.apk`. Pour une diffusion de production, créer et sécuriser sa propre clé de signature et configurer une version release ; ne pas publier une clé privée dans le dépôt.
- **iOS** : macOS avec Xcode et le SDK iOS. Construire le projet `ios/App/App.xcodeproj`, cible `App`, pour un appareil iOS (pas le simulateur). L'exemple de commande et la structure `Payload/App.app` de l'IPA non signé sont dans le workflow. Pour une installation iOS classique, une signature et un provisioning Apple valides sont nécessaires ; ce n'est pas fourni ici.

L'interface comprend une vue compacte mais pas d'application Apple Watch native. **L'impression native n'est pas disponible dans cette version mobile** : ouvrir le site déployé dans Safari ou Chrome pour utiliser le mode imprimable. Le téléchargement, l'installation, l'ouverture et le GPS doivent être testés sur chaque appareil avant utilisation.

La version courte du commit est affichée au bas de la vue complète et du mode compact. Pour vérifier une mise à jour, comparez-la aux sept premiers caractères du commit indiqué dans GitHub Actions. Le workflow vérifie aussi que les fichiers web compilés sont bien présents dans l’application iOS avant de créer l’IPA. Pour remplacer une ancienne version dans LiveContainer, consultez les instructions de votre version de LiveContainer ; la suppression de l’application peut effacer ses données locales.

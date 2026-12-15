# Store submission guide (Google Play and App Store)

This guide lists everything both stores ask for, with answers that match how the app actually behaves. App text and store listings are in French (Charter of the French Language / Bill 96). This guide is in English for the team.

## 1. Before the first submission: items only the owner can provide

| Item | Where to set it | Current placeholder |
|---|---|---|
| Final app name | `app.json` → `expo.name`, `src/config/marque.ts` | La Ruche des mots |
| Bundle ID / package name (permanent after first upload) | `app.json` → `ios.bundleIdentifier`, `android.package` | `ca.ruchedesmots.app` |
| Privacy contact email | `src/config/marque.ts` → `courriel` | confidentialite@exemple.ca |
| Website + hosted privacy policy URL | `src/config/marque.ts` → `site`; host `docs/politique-de-confidentialite.md` | https://exemple.ca |
| Publisher legal name | `src/config/marque.ts` → `editeur` | Quebec Spelling Bee Masters |
| Apple Developer account (99 USD/yr) and Google Play Console account (25 USD once) | — | — |
| Final icon artwork | `assets/` | Placeholder hexagon + "é" |

Under Quebec Law 25, the business must name a person responsible for the protection of personal information (by default, the highest-ranking person) and publish their title and contact details on its website. The app collects nothing, but the business still needs this.

## 2. Build and submit (EAS, no Mac required)

```bash
npm install
npx eas-cli@latest login
npx eas-cli@latest init                 # links the project, writes the projectId
npx eas-cli@latest build -p all --profile production
npx eas-cli@latest submit -p ios --latest
npx eas-cli@latest submit -p android --latest   # goes to the "internal" track first
```

Test on real devices first with `--profile preview` (Android APK) or TestFlight (iOS).

## 3. Google Play

**Target audience and content:** select age groups that include children (e.g. 6–8, 9–12, 13–15, 16–17, 18+). This puts the app under the **Families Policy**. The app complies: no ads, no analytics or third-party SDKs that collect data, no accounts, no external links, no location, no camera or microphone.

**Data safety form:**
- Does your app collect or share any of the required user data types? **No.**
- Is all user data encrypted in transit? Not applicable (no data transmitted).
- Do you provide a way for users to request deletion? Data never leaves the device; users can delete everything in Réglages → Effacer toutes les données.

**Content rating (IARC questionnaire):** Category: Reference, News, or Educational. No violence, sexuality, language, controlled substances, gambling, user interaction, sharing of location or personal info, or digital purchases. Expected result: Everyone / PEGI 3.

**Ads:** "No, my app does not contain ads."
**App access:** all features are available without special access.
**Government app:** No. **Financial features:** None. **Health:** None.
**Category:** Education (or Word under Games).

## 4. App Store

**App Privacy ("nutrition label"):** "Data Not Collected." The privacy manifest (`PrivacyInfo.xcprivacy`) is generated from `app.json` → `ios.privacyManifests` and declares no tracking, no collected data, and the UserDefaults API reason CA92.1 (used by local storage).

**Age rating:** answer "None" to every content question. Expected 4+.

**Kids Category (optional):** you can list the app in the Kids Category (ages 6–8 or 9–11). Requirements are met: no third-party analytics or advertising, no external links or purchases. If a future version adds a website link or purchase, it must be placed behind a parental gate.

**Export compliance:** `ITSAppUsesNonExemptEncryption` is set to `false`; no encryption question at upload.

**Localization:** primary language French (Canada). `CFBundleDevelopmentRegion` is `fr`.

**Review notes (suggested):** « L’application ne nécessite aucun compte. Pour tester : Participants → ajouter deux prénoms, puis Nouveau concours → Lancer. Le mode Pratique dicte un mot et corrige la réponse. »

## 5. Store listing (French)

**Nom :** La Ruche des mots
**Sous-titre (iOS, 30 caractères) :** Concours d’épellation en français
**Description courte (Play, 80 caractères) :** Animez un concours d’épellation en français : fêtes, soirées de jeux et classes.

**Description :**

> Transformez n’importe quelle soirée en véritable concours d’épellation !
>
> La Ruche des mots permet à un animateur de diriger un concours d’épellation en français avec un seul téléphone. L’app propose les mots, affiche la définition, une phrase d’exemple, l’origine, la classe grammaticale et la prononciation, puis tient le pointage et le classement.
>
> 🎤 RÈGLES OFFICIELLES
> Élimination ronde par ronde, mot du championnat, mot raté qui passe au suivant en duel, minuterie, annulation d’une décision. Ou choisissez le format « points » : personne n’est éliminé, idéal pour les fêtes d’enfants.
>
> 🏆 TOURNOIS
> Enchaînez plusieurs manches et suivez le classement cumulatif de chaque participant.
>
> 🎧 MODE PRATIQUE
> Un joueur s’entraîne seul : l’app prononce le mot, il l’écrit, et l’app corrige, accents compris. Les mots ratés sont conservés pour être revus.
>
> 📚 182 MOTS, DU PRIMAIRE AU SECONDAIRE
> Six niveaux alignés sur les cycles scolaires québécois, des québécismes (tuque, courriel, poutine), et l’orthographe rectifiée acceptée, comme le recommande l’Office québécois de la langue française. Ajoutez vos propres listes en quelques secondes.
>
> 🔒 RESPECT DE LA VIE PRIVÉE
> Aucun compte, aucune publicité, aucune collecte de données. Tout reste sur votre appareil.

**Mots-clés (iOS, 100 caractères) :** épellation,orthographe,dictée,concours,français,école,québec,mots,jeu,vocabulaire

**Screenshots needed:** iPhone 6.9" (1320×2868) and 6.5", iPad 13" (because `supportsTablet` is on), Android phone. Suggested screens: Accueil, concours en direct, mot du championnat, résultats, tournoi, pratique.

## 5b. List sharing (v3.1)

The "Partager la liste" screen opens the device share sheet with a link to the web version. The list itself is encoded after the `#` of the link and is never sent to a server, so the data safety answers above stay the same. If you list the app in Apple's Kids Category, put this share button behind the same parent question the Coffre aux trésors uses, since it lets a child send a link out of the app.

## 6. Language and curriculum standards

- **Charter of the French Language / Bill 96:** the entire interface, store listing, privacy policy and terms are in French. No English text is shown to users. If an English version is added later, the French version must stay at least as available.
- **OQLF:** spellings follow the Banque de dépannage linguistique and the Grand dictionnaire terminologique (e.g. *courriel*, *chiropraticien*). Where the 1990 rectified spelling exists (*ognon*, *évènement*, *traineau*, *huitre*, *interpeler*, *millefeuille*), both spellings are accepted, which is the OQLF position.
- **MEQ:** the six levels follow Quebec school cycles (1er, 2e, 3e cycle du primaire; 1er and 2e cycle du secondaire; advanced). The MEQ's *Liste orthographique à l’usage du primaire* is the official reference for elementary words; teachers can paste that list (or any weekly list) into **Banque de mots → Mes listes → Coller une liste**, and words already in the bank pick up their definitions automatically.
- **Recommended before launch:** have a qualified French-language reviewer (linguist or teacher) review the definitions, sentences, etymologies and IPA transcriptions in `src/data/banque.ts`, and check level placement against the MEQ list. This review is what lets you claim alignment publicly. Since v3.1 the bank has 1,532 words: the 1,350 added in v3.1 are listed in `docs/revision/mots-a-reviser.csv` with columns for the reviewer's approval and corrections.

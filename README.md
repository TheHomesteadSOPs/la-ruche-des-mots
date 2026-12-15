# La Ruche des mots

**Essayer dans le navigateur :** https://thehomesteadsops.github.io/la-ruche-des-mots/

French-language spelling bee host app for Quebec (iOS and Android), built with Expo SDK 58, React Native and Expo Router. Working name; change it in `app.json` and `src/config/marque.ts`.

One host holds the phone, gets each word with its definition, example sentence, origin, part of speech and pronunciations, and marks each answer. The app runs the rounds, eliminations, the championship word and the scoring.

## Features

- **Live bee (host mode):** American-style rules adapted for French. Round-by-round elimination; everyone stays if the whole round misses; championship word for the last speller; in a duel the missed word passes to the other speller; optional timer; replace a word without penalty; undo any decision; resumes if the app is closed mid-bee.
- **Points format** for parties and game nights: nobody is eliminated, harder words earn more points.
- **Tournaments:** several rounds ("manches") with points by placement and a cumulative leaderboard.
- **Practice mode:** one player; the app speaks the word with text-to-speech (Quebec French voice by default), the player types it with an accent keyboard, and the app checks it (accents count) and keeps a "words to review" list.
- **Word bank:** 182 words in 6 levels mapped to Quebec school cycles, with IPA, homophone warnings, Quebec terms, and rectified spellings accepted. Teachers can create their own lists or paste a list.
- **Participants** with avatars, groups and statistics. Results can be shared.
- **Gamification (v2):** original sound effects (hand claps for correct answers, trumpet fanfare for tournaments and winners, drumroll for the championship word, gentle sounds for misses, timer ticks), confetti, bounces, an animated podium and celebration screens. Sounds and animations can each be turned off in Réglages; animations also follow the device's "reduce motion" setting.
- **Optional rewards (v2):** players earn stars (⭐) and XP for correct words, perfect practice sessions, contests and tournaments; daily practice streaks (🔥); 7 ranks from 🥚 to 👑; 19 badges. In the "Coffre aux trésors", parents create real-world rewards with a star price (dessert, screen time, movie night…); each exchange is confirmed through a simple parent question. The whole system can be turned off in Réglages.
- **Smart review (v3):** every word a player misses comes back after 1, 3, 7 and 14 days (Leitner boxes) until it is mastered. "Révision du jour" appears in Pratique and on the player's page. Only a typed answer moves a word up; a correct pick in a choice game doesn't.
- **"Ce qui accroche" error report (v3):** each wrong answer is classified (accents and signs, double consonants, silent final letters, homophones, same sound with another spelling, one letter off, word to memorize) with examples and a strategy parents or teachers can try.
- **Study games (v3):** besides typing the word, "Le bon mot" (pick the right spelling among four plausible ones, generated from common French mistakes and homophones) and "Mot à trous" (complete the tricky part: accent, double consonant, o/au/eau, an/en…). Good for younger kids and for discovering a new list.
- **Dictée de sélection (v3):** a written qualifying round for a whole class, like the written rounds US school bees use. The app reads each word (word, sentence, word), shows the host the answer key, takes each player's score, ranks them (ties at the cutoff all qualify) and starts the oral bee with the finalists.
- **Bigger word bank (v3.1):** 1,532 words, about 250 per level (was 182). The 1,350 new entries are marked `aVerifier` and show a "not yet reviewed" note on their word page until a Quebec teacher checks them; the review sheet is `docs/revision/mots-a-reviser.csv` (semicolon-separated, opens in Excel). The bank screen now shows 60 words at a time.
- **Share a list (v3.1):** from any list, "Partager la liste (code QR)" shows a QR code, a link and a text code. Families scan the QR code with their phone camera and the list opens in the web version, ready for practice; in the app, "Recevoir une liste" takes the pasted code or link. No server or account: the list travels inside the code, after the `#` of the link, which browsers never send to the website. Bank words travel as spellings only and pick up their full card on arrival.
- **Privacy:** no account, no ads, no analytics, no network calls. Data stays on the device; export and full delete are in Réglages.

## Development

```bash
npm install
npx expo start          # scan the QR code with Expo Go, or press w for web
npm test                # engine, spelling and word bank tests
npm run typecheck
```

## Structure

```
src/app/           screens (Expo Router)
src/engine/        bee.ts (pure rules engine), orthographe.ts (answer checking, spelling aloud), recompenses.ts (stars, XP, streaks, badges),
                   revision.ts (spaced review), erreurs.ts (error analysis), pieges.ts (study games), dictee.ts (qualifying dictation),
                   partage.ts (list share codes)
src/data/          banque.ts (reviewed word bank), banque-ajouts.ts (v3.1 additions, to review), pool.ts, import.ts
src/store/         local persistence (AsyncStorage)
src/components/    UI kit, anim.tsx (animations), sons.ts (sound effects), jeu.tsx (rewards UI)
assets/sons/       sound effects, generated by outils/sons/generer_sons.py (see LICENCE-SONS.md)
src/legal/         privacy policy and terms (also exported to docs/)
docs/PUBLICATION.md  store submission guide: data safety, privacy labels, ratings, listing text
```

Store submission steps are in [docs/PUBLICATION.md](docs/PUBLICATION.md).

## Licence

Tous droits réservés. Le code est public à titre de consultation seulement; voir [LICENSE](LICENSE).

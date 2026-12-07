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
src/engine/        bee.ts (pure rules engine), orthographe.ts (answer checking, spelling aloud)
src/data/          banque.ts (word bank), pool.ts, import.ts
src/store/         local persistence (AsyncStorage)
src/legal/         privacy policy and terms (also exported to docs/)
docs/PUBLICATION.md  store submission guide: data safety, privacy labels, ratings, listing text
```

Store submission steps are in [docs/PUBLICATION.md](docs/PUBLICATION.md).

## Licence

Tous droits réservés. Le code est public à titre de consultation seulement; voir [LICENSE](LICENSE).

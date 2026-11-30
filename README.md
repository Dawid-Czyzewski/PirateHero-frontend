# Freak Legends (frontend)

Przeglądarkowa gra RPG o fikcyjnych freak fightach. Frontend w Next.js 16 (App Router), React 19, TypeScript i Tailwind CSS v4. Dane gry pochodzą z osobnego API Symfony (`D:\portfolio\FameGame\freak-legends-api`).

## Uruchomienie

```bash
npm install
cp .env.example .env.local
npm run dev
```

Otwórz [http://localhost:3000](http://localhost:3000). API musi działać pod `http://localhost:8000` (`NEXT_PUBLIC_API_URL` w `.env.local`). Używaj `localhost`, nie `127.0.0.1`, bo inaczej przeglądarka nie wyśle ciasteczek sesji.

## Skrypty

| Polecenie | Co robi |
|---|---|
| `npm run dev` | serwer deweloperski na porcie 3000 |
| `npm run build` | build produkcyjny ze sprawdzeniem typów |
| `npm run lint` | ESLint |
| `npm run test:run` | testy jednostkowe i komponentów (Vitest + Testing Library) |
| `npm run test:e2e` | testy Playwright |
| `npm run check:responsive` | sprawdzenie układu na kilku szerokościach (wymaga działającego `npm run dev`) |

## Strony

| Ścieżka | Opis |
|---|---|
| `/`, `/o-grze`, `/contact` | strony publiczne |
| `/cookies`, `/privacy`, `/terms` | dokumenty prawne |
| `/login`, `/register` | logowanie i rejestracja. Zalogowany gracz trafia stąd do kreatora albo na Postać |
| `/create-character` | kreator postaci: podgląd z warstw SVG, wybór wariantów, Losuj, zapis w API |
| `/postac` | ekran Postać: nick, poziom, HP, statystyki, waluty, wygląd i 4 sloty ekwipunku. Bez postaci przekierowuje do kreatora, bez logowania do `/login` |

## Struktura

```
src/
  app/          trasy: (site) strony publiczne, (auth) logowanie i rejestracja, (game) kreator i Postać
  components/   komponenty widoku (tylko wyświetlają dane): site, landing, legal, auth, character, game
  modules/      logika gry: auth (sesja, formularze) i character (wygląd, tworzenie postaci, karta postaci)
  lib/api/      klient API: credentials "include", jedno odświeżenie sesji po 401, parser błędów walidacji
  content/      treści dokumentów prawnych
```

Zależności idą w jedną stronę: komponenty → moduły (usługi i hooki) → klient API. Odpowiedzi API są sprawdzane w module przed przekazaniem do widoku (np. `modules/character/parseCharacterSheet.ts`).

Style są tylko w Tailwindzie. Tokeny motywu (kolory, fonty, animacje) i kilka klas komponentów są w `src/app/globals.css`. Ikony walut są w jednym pliku `src/components/character/sheet/currencyIcons.tsx`.

## Dokumenty prawne

`/cookies`, `/privacy` i `/terms` to szablony z polami `[w nawiasach]` — do weryfikacji przez prawnika. Nie uzupełniaj tych pól w kodzie.

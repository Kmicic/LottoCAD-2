# Generator kombinacji

[← Okna narzędziowe](README.md)

## Przeznaczenie

Okno generujące zestawy zakładów (kombinacji) z liczb wybranych na podstawie historii losowań aktywnej gry (kategorie: gorące, zimne, oczekiwane, pewne, ostatnie). Wygenerowane zakłady są wstawiane do jednego z edytorów programu (Master / Slave). Stan formularza jest zapamiętywany między otwarciami (osobno dla gry).

## Jak otworzyć

Menu **Plik → Generatory → Generator kombinacji...** (`MainForm.ShowCombinationGenerator()`). Wymaga aktywnej gry – inaczej komunikat „Najpierw wybierz aktywną grę.”. Okno jest niemodalne, jednokrotne (ponowne wywołanie je aktywuje), tytuł „Generator kombinacji”, rozmiar ok. 88% × 90% okna głównego (min. 1000×760), bez minimalizacji i bez ikony na pasku zadań. Strona: `%APPDATA%\LottoCAD2\html\combination_page\index.html` (inny profil WebView2: `%APPDATA%\LottoCAD2\webview2\combination-generator`).

Okno dostaje od `MainForm` trzy delegaty: budowanie stanu początkowego (`BuildCombinationGeneratorState`), zastosowanie wygenerowanych zakładów (`ApplyGeneratedTickets`) i zapis stanu (`SaveCombinationGeneratorState`).

## Funkcje i opcje

Pasek tytułowy „Kombinacje — Generator Zestawów” z przyciskiem **✕**, trzy zakładki:

**Kombinacje** – **Rodzaj kombinacji** (przyciski opcji): Równomierna (domyślna), Wszystkie liczby z gry, Pseudolosowa, Liniowa (wszystkie / z paczki), Wykładnicza (wszystkie / z paczki), Chybił Trafił (lottomat), Wykł. przemienna +/- (wszystkie / z paczki), Wykł. z podziałem (wszystkie / z paczki). Dodatkowo: **Wykładnik** (domyślnie 1; podpowiedź „1 = gorące, -1 = zimne”), **Wstaw „twarde”** z polem liczb (np. `11 22`) oraz suwak **Zimne ↔ Gorące** (domyślnie 50%; procent gorących w zakładzie lub wśród zakładów).

**Wybór liczb** – listy kategorii z licznikami: **Gorące**, **Zimne**, **Oczekiwane**, **Pewne**, **Ostatnie**; kliknięcie liczby (`toggleNumber`) dodaje ją do paczki lub usuwa.

**Parametry** – formularz: `MAX_NUMBERS`, `DRAWS_NUMBERS`, `TOTAL_DRAWS`, `OFFSET` (indeks od 0), `COUNT` (liczba losowań od OFFSET), `PERCENTYL` (0–1), pola `DUE_ENABLED`, `LAST_ENABLED`, `SPEC_DUE_ENABLED`, lista **Podświetlaj liczby** (Tła / Fonty – domyślnie), pole tekstowe historii losowań (najnowsze na górze, jedno w wierszu, separatory: spacja, przecinek, średnik), przyciski **Generuj losowo**, **OK — zastosuj**, **Eksport JSON** (pobiera `lottocad-combinations.json`) oraz pole statusu. Pusty tekst zachowuje dotychczasową historię; liczba wierszy ustala TOTAL_DRAWS.

**Część wspólna (pod zakładkami)**:

- **Paczka do generacji** – licznik i pole liczb (`mainComboNumbers`, domyślnie `7 14 21`). Obok etykiety dwa linki: **↓ Wczytaj** (pobiera tekst z głównego pola edycji programu do paczki; akcja `generator:loadMainEdit`, odpowiedź `{text}`) i **↑ Wyślij** (wstawia paczkę do głównego pola edycji; `generator:sendMainEdit`, payload z tekstem, odpowiedź `{updated: true}`).
- **Wczytaj z losowań** – typ: Jednokrotnie / Kiedykolwiek / Ani razu / Ilość z zakresu; **ostatnich** (domyślnie 4); dla „Ilość z zakresu” pola **wystąpień od** (1) i **do** (3).
- **Zakład** – liczb w zakładzie (domyślnie 3, 1–20), opcja **system (ponad liczbę losowanych)** (domyślnie zaznaczona; bez niej zakład nie może mieć więcej liczb niż losowanych), **max ilość zakł.** (domyślnie 100).
- **GO !** – generuje i wysyła wynik do programu, okno zostaje otwarte; **✓ OK** – to samo, ale z zamknięciem okna; **✕ Zamknij** – zamyka okno bez generowania (zapisuje stan).
- **Wyjście do** – cel wstawienia: *Nowy w Slave* (domyślnie), *Nowy w Master*, *Dopisz w Master*, *Dopisz w Slave*.
- **Wyniki generacji** (pokaż | ukryj) – lista zakładów z kolorowaniem liczb wg kategorii i statystyką `Wygenerowano: N | Wystąpienia (Max-Min)`. Błędy generacji (np. brak możliwości uzyskania unikalnych zakładów) są pokazywane w tym polu jako „BŁĄD: …”.

Po stronie C# zakłady są normalizowane (liczby z zakresu 1..pula gry, bez powtórzeń, posortowane), wstawiane do wybranego edytora w formacie liczb rozdzielonych spacją (po jednym zakładzie w wierszu), a w pasku statusu pojawia się „Generator kombinacji: dopisano N zakładów (cel).”. Nieznany cel → „Dopisz w Master”. Gdy nie ma pasujących zakładów, wyświetlane jest ostrzeżenie „Generator zwrócił zakłady, ale żaden nie pasuje do parametrów aktywnej gry.”.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Ogólny mechanizm opisuje [README.md](README.md). Kod: `Forms\CombinationGeneratorForm.cs`, `Models\CombinationGeneratorContracts.cs`, `WebAssets\html\combination_page\index.html`, `WebAssets\html\webview-bridge.js`.

| Kierunek | `action` | `payload` | Odpowiedź |
|---|---|---|---|
| JS→C# | `form_ready` | `{ schemaVersion: 1 }` | `{}`; C# wysyła w trakcie `get_state` i `load_configuration`. Inna wersja → „Nieobsługiwana wersja formularza.” |
| C#→JS | `get_state` | `{}` | Obiekt stanu formularza (szablon) |
| C#→JS | `load_configuration` | Pełny stan: `schemaVersion: 1`, `parameters`, `fields`, `history`, `tickets`, `ui` … | Stan po wczytaniu (JS zwraca `getFormState()`); C# zapisuje go jako snapshot |
| JS→C# | `generation_done` | `{ close: bool, tickets: string[][], type: string, state: obiekt }` | `{}`; C# zapisuje `state`, wstawia zakłady do celu z `state.fields.outputTarget`, przy `close: true` zamyka okno |
| JS→C# | `close` | `{ state: obiekt }` | `{}`; C# zapisuje stan i zamyka okno |

Walidacja po stronie JS (`loadFormState`): m.in. `schemaVersion` = 1, spójność `parameters` z `history`, zakresy liczb, dozwolone wartości pól; błąd jest zgłaszany w polu statusu zakładki Parametry. Liczby w `tickets` mają postać tekstów dopełnionych do 2 znaków (np. `" 7"`); C# akceptuje liczby i teksty.

Przykład – GO/OK (JS → C#, `index.html`):

```js
sendBridgeMessage("generation_done", { close: zamknijPoGeneracji,
  tickets: formatTickets(result.tickets), type: comboType, state: getFormState() });
```

```json
{ "action": "generation_done",
  "payload": { "close": false, "type": "rowno",
    "tickets": [ [" 3", "11", "19"], [" 7", "14", "21"] ],
    "state": { "schemaVersion": 1, "fields": { "outputTarget": "new_slave" } } } }
```

Przykład – zamknięcie okna z poziomu strony:

```js
sendBridgeMessage("close", { state: getFormState() });
```

Dodatkowo strona udostępnia w konsoli `window.lottoCAD` (`getState()`, `loadState(json)`, `exportJSON()`). Przy zamykaniu okna krzyżykiem host sam pobiera stan przez `get_state` i go zapisuje.

## Zrzuty ekranu

![📷 Co pokazać: zakładka „Kombinacje” – lista rodzajów kombinacji, wykładnik, suwak Zimne/Gorące oraz dolna część z pa...](../website/assets/screens/combination-generator-l74.png)

![📷 Co pokazać: zakładka „Wybór liczb” z listami Gorące, Zimne, Oczekiwane, Pewne, Ostatnie i licznikami.](../website/assets/screens/combination-generator-l76.png)

![📷 Co pokazać: zakładka „Parametry” z polami MAX_NUMBERS…PERCENTYL, polem historii losowań i przyciskami Generuj loso...](../website/assets/screens/combination-generator-l78.png)

![📷 Co pokazać: rozwinięte „Wyniki generacji” z kolorowanymi zakładami i statystyką oraz edytor Master/Slave z wstawio...](../website/assets/screens/combination-generator-l80.png)

## Uwagi / czego nie ustalono

- Okno nie zawiera opisu algorytmów poszczególnych rodzajów kombinacji poza ich nazwami; szczegóły są w `generateCombinationTickets` w `index.html`.
- Sposób wyliczania listy historii (`GetHistoryForCombinationGenerator`) oraz miejsce zapisu stanu (`SaveCombinationGeneratorState`) wykraczają poza kod okna i nie były analizowane; wiadomo jedynie, że stan jest wiązany z `GameId`.
- W katalogu `combination_page` leżą też kopie robocze (`index1.html`, `indexA.html` itp.); okno ładuje `index.html`.

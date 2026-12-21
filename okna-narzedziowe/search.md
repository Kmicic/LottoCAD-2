# Wyszukiwanie i zamiana (Znajdź / Zamień, RegEx)

[← Okna narzędziowe](README.md)

## Przeznaczenie

Okno wyszukiwania i zamiany tekstu w aktywnym edytorze Scintilla. Zastąpiło klasyczne formularze WinForms Find/Replace i RegEx (podsumowanie z 2026-12-13); silnik wyszukiwania po stronie programu (`ScintillaFindService`, `SearchManager`) pozostał ten sam. Okno ma dwie zakładki: **Znajdź / Zamień** (tekst) i **RegEx**.

## Jak otworzyć

Menu edycji: **Znajdź / Zamień…** (`Ctrl+F`) otwiera zakładkę tekstową, **RegEx…** (`Ctrl+H`) zakładkę RegEx (`MainForm.ShowSearchWindow(SearchWindowMode)`). Tekst zaznaczony w edytorze (lub słowo pod kursorem) jest wstawiany do pola wzorca. Okno jest niemodalne (`Show`), ma tytuł „Wyszukiwanie i zamiana”, rozmiar domyślny 980 × 720 (min. 760 × 560). Skróty `F3` i `Shift+F3` (Szukaj następny/poprzedni) są pozycjami menu edycji.

## Funkcje i opcje

**Zakładka Znajdź / Zamień:** pola **Szukaj** i **Zamień na** (z listami historii wzorców i zamian), opcje **Rozróżniaj wielkość**, **Tylko całe słowa**, **Zawijaj wyszukiwanie** (domyślnie włączone), **Szukaj w zaznaczeniu**; przyciski **Znajdź następny**, **Znajdź poprzedni**, **Znajdź wszystko** (wyniki trafiają do panelu wyników wyszukiwania), **Zamień**, **Zamień wszystko**, **Oznacz wszystko**, **Wyczyść oznaczenia**.

**Zakładka RegEx:** pole **Wzorzec RegEx**, **Zamień na** (obsługa grup `$1`, `$2`…), historie wzorców i zamian RegEx, opcje **Rozróżniaj wielkość**, **Tryb multiline** (domyślnie włączony), **Zawijaj wyszukiwanie** (domyślnie włączone), **Szukaj w zaznaczeniu**; przyciski **Znajdź następny/poprzedni/wszystko**, **Zamień wszystko**, **Oznacz wszystko**, **Wyczyść oznaczenia**. Poprawność wzorca sprawdza akcja `search:regexValidate`.

Okno pokazuje status sekcji (sukces / ostrzeżenie / błąd) zwracany przez program. Położenie, rozmiar i powiększenie okna są zapamiętywane osobno dla każdej gry (klucz `WindowKeySearch`).

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm wiadomości: patrz [README.md](README.md). Pliki: `Forms\SearchWebWindow.cs`; HTML/JS/CSS `Api\WebViewPages\Search\index.html`, `search.js`, `search.css` (zasoby kopiowane do `%APPDATA%\LottoCAD2\html\search\`, jeśli plików brak). Strona jest serwowana spod `https://app.local/search/index.html`.

| Kierunek | `action` | Znaczenie |
|---|---|---|
| JS → C# | `search:init` (`{schemaVersion: 1}`) | Zwraca `mode`, `prefillText`, `histories` oraz ostatnie ustawienia (`pattern`, `matchCase`, `wholeWord`, `wrapAround`, `useRegex`, `regexMultiline`) |
| C# → JS | `search:setMode` (`{mode: "text"\|"regex"}`) | Przełącza zakładkę (JS → C# zwraca bieżący tryb) |
| C# → JS | `search:prefill` (`{text}`) | Wstawia tekst do pola wzorca |
| JS → C# | `search:getHistory` | Historie wzorców i zamian |
| JS → C# | `search:textFindNext`, `search:textFindPrevious`, `search:textFindAll` | Wzorzec `pattern`, `matchCase`, `wholeWord`, `wrapAround`, `inSelection`; odpowiedź m.in. `found`/`count`, `status`, `statusType`, `section` |
| JS → C# | `search:textReplaceOnce`, `search:textReplaceAll`, `search:textMarkAll`, `search:clearMarks` | Zamiana / oznaczanie w edytorze |
| JS → C# | `search:regexValidate`, `search:regexFindNext`, `search:regexFindPrevious`, `search:regexFindAll`, `search:regexReplaceAll`, `search:regexMarkAll` | Odpowiedniki dla RegEx |

Przykład – wyszukiwanie następnego wystąpienia:

```json
{ "messageId": "…", "action": "search:textFindNext",
  "payload": { "pattern": "abc", "matchCase": false, "wholeWord": false, "wrapAround": true, "inSelection": false },
  "status": "SUCCESS", "errorMessage": null }
```

Odpowiedź (`search:textFindNext_RESPONSE`): `{ "found": true, "status": "Znaleziono.", "statusType": "success", "section": "text" }`.

## Zrzuty ekranu

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: okno w zakładce „Znajdź / Zamień” z wpisanym wzorcem, rozwiniętą listą historii i widocznym statusem po „Znajdź następny”.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: zakładka „RegEx” z wzorcem zawierającym grupy, polem „Zamień na” (`$1`) i zaznaczoną opcją „Szukaj w zaznaczeniu”.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: edytor z oznaczonymi trafieniami po „Oznacz wszystko” oraz panel wyników po „Znajdź wszystko”.

## Uwagi / czego nie ustalono

- Format historii i miejsce jej trwałego zapisu nie były analizowane.
- Algorytmy `ScintillaFindService` i `SearchManager` nie są tu opisywane.

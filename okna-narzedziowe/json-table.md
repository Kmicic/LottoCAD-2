# Uniwersalna tabela JSON

[← Okna narzędziowe](README.md)

## Przeznaczenie

Niezależne okno z tabelą danych JSON (sortowanie, filtrowanie, zaznaczanie wierszy). Wartości zaznaczonych wierszy z wybranej kolumny można dopisać do `select.txt`, skopiować lub pobrać jako JSON. Stan widoku (sortowanie, filtr, kolumna) oraz rozmiar i położenie okna są zapamiętywane.

## Jak otworzyć

Wyłącznie z AppApi: `UI.ShowTable` (`AppApi\Modules\UiApi.cs`, obsługa `MainForm.ShowJsonTable`). Okno jest niemodalne (`Show`). Parametry: `data` (tablica lub obiekt raportu), `title` (domyślnie „Tabela danych”), `format` (`objects` | `matrix`, domyślnie `objects`), `stateKey` (niepusty, domyślnie `default`). W menu programu nie znaleziono pozycji otwierającej to okno.

## Funkcje i opcje

- Nagłówek z tytułem oraz przycisk **Zamknij** (zapisuje stan i zamyka okno).
- **Filtr** (`filter`) – wyszukiwanie tekstu w komórkach wszystkich kolumn (bez rozróżniania wielkości liter).
- **Kolumna do wysłania** (`column`) – kolumna, z której pobierane są wartości zaznaczonych wierszy.
- **Wyślij wybrane** – wysyła wartości do C# (dopisanie do `select.txt`), **Odznacz**, **Kopiuj JSON**, **Pobierz JSON** (plik `selection.json`; format `{ "column", "values": [...] }`).
- Sekcja **Wczytaj dane JSON (plik lub wklej)**: lista **Format** (Tablica obiektów / Macierz z nagłówkiem), wybór pliku `.json`, pole tekstowe i przycisk **Wczytaj**.
- Tabela: klik nagłówka sortuje (▲/▼, sortowanie numeryczne dla liczb, kolejność „pl” dla tekstu; `null` zawsze na końcu, wyświetlany jako „—”), klik wiersza zaznacza/odznacza. Podpowiedź nagłówka = `hint` kolumny. Kolumna `id` jest przesuwana na początek.
- Stopka: „Wiersze: widoczne / wszystkie | Zaznaczone: N” i komunikaty błędów.

Formaty danych: `objects` – tablica obiektów; `matrix` – pierwszy wiersz to nazwy kolumn (niepuste, unikalne). Dane mogą być też obiektem `{ "rows": [...], "columns": [ { "field", "title", "hint" } ] }`. Dozwolone są tylko proste wartości JSON (string, liczba, bool, null).

Przy wysyłaniu C# zamienia nieujemne liczby całkowite na tekst dopełniony do 2 znaków, pozostałe wartości zapisuje jako surowy JSON; elementy łączy spacjami i dopisuje jedną linię do `select.txt`.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm wiadomości: patrz [README.md](README.md). Pliki: `Forms\JsonTableWindow.cs`; HTML `AppData\html\json_table\index.html`, `table.js`, `table.css` (zasoby osadzone `LottoCAD.JsonTable.html/.js/.css` – źródła w `Api\WebViewPages\JsonTable.*` – kopiowane do `%APPDATA%\LottoCAD2\html\json_table\`, jeśli brak plików; wymagany `html\webview-bridge.js`).

| Kierunek | `action` | `payload` | Odpowiedź |
|---|---|---|---|
| JS → C# | `form_ready` | `{ "schemaVersion": 1 }` | `{}` |
| C# → JS | `load_table` | `{ "data", "format", "title", "state" }` | `{ "state": { "sortField", "sortDir", "filter", "column" } }` |
| JS → C# | `select_values` | `{ "column": "…", "values": [ … ] }` (min. 1 wartość prosta) | `{}` |
| JS → C# | `close_window` | `{ "state": { … } }` | `{}`; okno zamyka się |
| C# → JS | `get_state` | `{}` (przy zamykaniu okna krzyżykiem) | `{ "state": { … } }` |

Stan zapisywany jest w `AppSettings.JsonTableStateJson` pod kluczem `<gameId|none>:<stateKey>`.

Przykład – wysłanie zaznaczenia (`table.js`):

```js
await send("select_values", selection()); // { column, values: [...] }
```

Przykład – ładowanie tabeli przez C#:

```csharp
await _dispatcher!.SendAsync("load_table",
  new { data = _data, format = _format, title = Text, state = _saved["state"] ?? new JsonObject() });
```

## Zrzuty ekranu

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: okno z załadowaną tabelą, paskiem narzędzi (Filtr, Kolumna do wysłania, Wyślij wybrane, Odznacz, Kopiuj JSON, Pobierz JSON), kilkoma zaznaczonymi wierszami i stopką „Wiersze … | Zaznaczone: N”.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: tabela posortowana po kliknięciu nagłówka (▲/▼) z wpisanym tekstem w polu Filtr.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: rozwinięta sekcja „Wczytaj dane JSON” z listą Format i polem na wklejony JSON.

## Uwagi / czego nie ustalono

- Konstruktor jest wywoływany tylko z `MainForm.ShowJsonTable`; nie znaleziono pozycji menu ani skryptu w repozytorium, który go używa – dostęp wyłącznie przez `UI.ShowTable`.
- Kopia `AppData\html\json_table\table.js` (9504 B) różni się rozmiarem od osadzonego źródła `Api\WebViewPages\JsonTable.js` (8144 B); opis oparto na wersji z `AppData\html`.
- Przy braku `window.chrome.webview` strona działa w trybie przeglądarkowym (przycisk Zamknij tylko próbuje zamknąć kartę).

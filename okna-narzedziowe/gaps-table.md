# Macierz / tablica odstępów

[← Okna narzędziowe](README.md)

## Przeznaczenie

Okno wyświetla macierz odstępów (wiersze = kolejne losowania od najnowszego, kolumny = liczby 1..N). Pozwala sortować kolumny wg wybranego wiersza, wygaszać wartości inne niż zero, zaznaczać liczby (kolumny) i wysyłać je do edytora/pliku `select.txt`. Rozmiar, położenie i stan widoku są zapamiętywane (osobno dla gry i `stateKey`).

## Jak otworzyć

- Menu **Raporty → Tablica odstępów** (`MainForm.ShowGapsReport()`): wymaga aktywnej gry i dokumentu; liczy odstępy z losowań w bieżącym zakresie analizy (offset / „wstecz”), otwiera okno **modalnie** (`ShowDialog`) z tytułem „Tablica odstępów — <gra> (offset …, losowań …)”, `cellChars = 3`, `zerosOnly = false`, `stateKey = "raporty"`. Zaznaczone liczby są wstawiane do dokumentu, z którego otwarto okno (liczby dwucyfrowo, rozdzielone spacją).
- AppApi: `UI.ShowGapsTable` (`AppApi\Modules\UiApi.cs`) – okno niemodalne (`Show`); liczby dopisywane są do `select.txt`. Parametry: `matrix` (niepusta macierz int32 o równych wierszach), `title` (domyślnie „Macierz odstępów”), `cellChars` (1..12, domyślnie 3), `zerosOnly` (domyślnie `false`), `stateKey` (niepusty, domyślnie `default`). Przykład użycia: `AppData\scripts_python\ShowGapsTable.py`.

## Funkcje i opcje

Pasek narzędzi:

- tytuł (z `title`),
- **Znaki** (`cellCharsInput`, 1–12, domyślnie 3) – szerokość komórki w znakach,
- **Wygaś oprócz zer** (`zerosOnlyCheckbox`) – wygasza wartości niezerowe; wartość widać w dymku po najechaniu (`[W:wiersz, L:liczba] = wartość`),
- **Reset sortowania** – przywraca kolejność kolumn 1..N (aktywny tylko po posortowaniu),
- **Wyczyść wybór** – odznacza liczby,
- **Wyślij zaznaczone** – wysyła zaznaczone liczby do C# (aktywny tylko, gdy coś zaznaczono).

Tabela: kolumny to numery liczb; komórki równe 0 są oznaczone jako zera. Interakcje:

- klik nagłówka kolumny – zaznacz/odznacz liczbę; **Shift+klik** – zaznaczenie zakresu,
- klik nagłówka wiersza – sortowanie kolumn wg wartości tego wiersza (kolejny klik zmienia kierunek: rosnąco ▲ / malejąco ▼); remisy wg numeru liczby,
- klik narożnika `O\N` – reset sortowania; dwuklik – wyczyszczenie wyboru.

Pasek stanu pokazuje sortowanie i wybrane liczby oraz komunikaty. W zwykłej przeglądarce (bez WebView2) strona działa w trybie podglądu z polem do wklejenia JSON.

Okno ma minimalny rozmiar 640 × 450, domyślnie 1100 × 720; zapamiętuje położenie i maksymalizację.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm wiadomości: patrz [README.md](README.md). Pliki: `Forms\GapsTableWindow.cs`, `AppApi\Modules\UiApi.cs`, HTML `AppData\html\gapsmatrix\index.html` (spod `https://app.local/gapsmatrix/index.html`, wymaga też `html\webview-bridge.js`).

| Kierunek | `action` | `payload` | Odpowiedź |
|---|---|---|---|
| JS → C# | `form_ready` | `{ "schemaVersion": 1 }` (inna wersja → błąd; ponowna inicjalizacja → błąd) | `{}` |
| C# → JS | `load_configuration` | `{ "title", "state", "data": { "title", "cellChars", "zerosOnly", "matrix" } }` | `{}` |
| JS → C# | `select_numbers` | `{ "numbers": [int, …] }` – liczby od 1 do szerokości macierzy, bez powtórzeń, min. 1 | `{}` |
| C# → JS | `get_state` | `{}` (wysyłane przy zamykaniu okna) | `{ "state": { "cellChars", "zerosOnly", "sortRow", "sortDir", "selectedNumbers" } }` |

Przy zamykaniu okna C# pobiera `get_state` i zapisuje wynik w `AppSettings.GapsTableStateJson` pod kluczem `<gameId|none>:<stateKey>`. W trakcie ładowania macierzy zamknięcie okna jest blokowane komunikatem „Poczekaj na załadowanie macierzy.”. Zapisane `cellChars` (1..12) i `zerosOnly` mają pierwszeństwo przed wartościami z konstruktora.

Przykład – wysłanie zaznaczenia (z `gapsmatrix\index.html`):

```js
await window.sendMessageToHost('select_numbers', { numbers });
```

```json
{ "messageId": "…", "action": "select_numbers", "payload": { "numbers": [3, 17, 24] }, "status": "SUCCESS", "errorMessage": null }
```

Przykład – ładowanie danych przez C# (`GapsTableWindow.cs`):

```csharp
await _dispatcher!.SendAsync("load_configuration", new
{
    title = Text,
    state = state ?? new JsonObject(),
    data = new { title = Text, cellChars = chars, zerosOnly = zeros, matrix = _matrix }
});
```

## Zrzuty ekranu

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: całe okno z paskiem narzędzi (Znaki, Wygaś oprócz zer, Reset sortowania, Wyczyść wybór, Wyślij zaznaczone) i tabelą odstępów z wyróżnionymi zerami.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: tabela po sortowaniu wg wybranego wiersza (strzałka ▲ w nagłówku wiersza) z kilkoma zaznaczonymi kolumnami i paskiem stanu „Wybrane liczby: …”.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: włączone „Wygaś oprócz zer” z dymkiem `[W:…, L:…] = …` nad wygaszoną komórką.

## Uwagi / czego nie ustalono

- Strona `load_configuration` odtwarza z `state` sortowanie (`sortRow`, `sortDir`) i zaznaczone liczby (`selectedNumbers`).
- `GapsTableWindow` jest tym samym oknem pod nazwą „Tablica odstępów” (menu) i „Macierz odstępów” (domyślny tytuł AppApi).

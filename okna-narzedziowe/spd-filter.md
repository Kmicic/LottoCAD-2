# Filtr SPD

[← Okna narzędziowe](README.md)

## Przeznaczenie

Okno „Filtr SPD" (strona „Filtr SPD — zakres statystyki") pozwala wybrać jedną z obliczonych statystyk losowań, obejrzeć jej histogram i ustalić zakres wartości (start–stop, granice włączone) do filtrowania. Strona liczy ile losowań mieści się w zakresie (`In`) i ile poza nim (`Out`). Zakresy, wybrana statystyka i rozmiar/położenie okna są zapamiętywane osobno dla każdej gry.

Wspólny mechanizm komunikacji strony HTML z programem opisuje [README.md](README.md).

## Jak otworzyć

**Okno nie jest obecnie dostępne z interfejsu.** W kodzie nie znaleziono żadnego wywołania konstruktora `SpdFilterWindow(Form owner, AppSettings settings, int gameId)` (przeszukano `MainForm.cs`, `Forms\*.cs`, `Services`, `Api`), a menu **Filtry** zawiera tylko „Filtr Gaussa" i „Filtr MHD". Podsumowanie `docs\Codex\podsumowanie20261211000503.md` potwierdza: „Starszy filtr SPD pozostał w kodzie i ustawieniach, ale nie jest dostępny z menu" (pozycję SPD zastąpił filtr Gaussa).

Pozostałości w programie: klasa `Forms\SpdFilterWindow.cs`, strona `Api\WebViewPages\SPD.html`, ustawienie `SpdFilterStateJson` (kategoria „Filtr SPD", opis „Zakresy statystyk i wymiary okna według identyfikatora gry").

## Funkcje i opcje

Plik HTML: `Api\WebViewPages\SPD.html` (zasób osadzony `LottoCAD.SpdFilter.html`, kopiowany do `%APPDATA%\LottoCAD2\html\Filtry\SPD\index.html`, jeśli tego pliku nie ma; plik pusty powoduje błąd). Wymagany jest także `html\webview-bridge.js`.

**Okno**: tytuł „Filtr SPD", minimalny rozmiar 640×500, domyślnie 940×680 (po poprzednim użyciu – zapisane wymiary, pozycja i stan zmaksymalizowania, o ile mieszczą się na dostępnym ekranie).

**Elementy strony**
- **Start filtrowania** – liczba całkowita (domyślnie 0),
- **Stop filtrowania** – liczba całkowita (domyślnie 0); start nie może przekraczać stop,
- **Statystyka** – lista nazw statystyk wyznaczonych z wczytanych danych (zagnieżdżone obiekty mają nazwy z kropką, np. `parzyste-nieparzyste.parzystych`),
- **Odśwież wykres** – ponowne narysowanie wykresu,
- **Zamknij** – wysyła stan do programu i zamyka okno,
- **wykres** (canvas) – histogram wartości wybranej statystyki; słupki w zakresie są niebieskie, pozostałe szare; linie granic: start (jasnoniebieska), stop (czerwona). Przeciągnięcie myszą zaznacza zakres, kliknięcie przesuwa bliższą granicę,
- **linia stanu**: `Start`, `Stop`, `In`, `Out`,
- komunikaty błędów pod wykresem,
- **Dane wejściowe JSON** (rozwijane) – pole tekstowe i przycisk **Wczytaj dane JSON**; oczekiwana jest tablica obiektów-losowań (od najnowszego), każdy z polem `id_losowania` i liczbami całkowitymi statystyk, np. `[{"id_losowania":1,"suma":150,"różnica":60,"parzyste-nieparzyste":{"parzystych":10,"nieparzystych":10}}]`. Każda statystyka musi występować w każdym losowaniu.

Zmiana zakresu zapisuje się w programie automatycznie (z opóźnieniem 250 ms) przez `state_changed`. Przy zamykaniu krzyżykiem okna program sam prosi stronę o stan (`get_state`) i zapisuje go.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Pliki: C# – `Forms\SpdFilterWindow.cs` (`HandleMessageAsync`, `OnClosing`); HTML – `Api\WebViewPages\SPD.html`. Strona ładowana z `https://app.local/Filtry/SPD/index.html` (hosta `app.local` mapuje katalog `%APPDATA%\LottoCAD2\html`).

| Kierunek | action | payload | Odpowiedź |
|---|---|---|---|
| JS → C# | `form_ready` | `{ schemaVersion: 1 }` | brak treści; C# w odpowiedzi wysyła `load_configuration` i zapisuje zwrócony stan |
| JS → C# | `state_changed` | `{ state }` | zapis stanu w ustawieniach (`SpdFilterStateJson`) |
| JS → C# | `close` | `{ state }` | zapis stanu i zamknięcie okna |
| C# → JS | `load_configuration` | `{ state }` (zapisany stan gry lub `{}`); strona obsługuje też opcjonalne `data` | `{ state }` |
| C# → JS | `get_state` | `{}` (timeout 30 s) | `{ state }` |
| C# → JS | `set_data` | `{ data }` – tablica losowań | `{ state }` – obsługiwane przez stronę, ale C# go nie wysyła |

`state`: `{ statistic, ranges: { "<nazwa statystyki>": [start, stop] }, startFiltrowania, stopFiltrowania }`. Zakresy poza formatem `[liczba całkowita, liczba całkowita]` z start ≤ stop są pomijane przy wczytywaniu. Nieznana akcja → `ERROR`.

Przykład – C# prosi stronę o konfigurację (`SpdFilterWindow.cs`):

```csharp
var result = await _dispatcher!.SendAsync("load_configuration", new { state = _saved["state"] ?? new JsonObject() });
```

Przykład – JS powiadamia o zmianie zakresu (`SPD.html`):

```js
send('state_changed', { state: snapshot() });
// snapshot() → { statistic, ranges, startFiltrowania, stopFiltrowania }
```

Przykład wiadomości `form_ready`:

```json
{ "messageId": "…", "action": "form_ready", "payload": { "schemaVersion": 1 }, "status": "SUCCESS", "errorMessage": null }
```

Stan okna w ustawieniach: `{ "<gameId>": { "state": {…}, "width": …, "height": …, "x": …, "y": …, "maximized": … } }`.

## Zrzuty ekranu

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: okno „Filtr SPD" z wczytanymi danymi – histogram wybranej statystyki z zaznaczonym zakresem (niebieskie słupki w zakresie) i linią stanu Start/Stop/In/Out. (Okno nie ma wejścia z menu – wymaga ręcznego uruchomienia w wersji deweloperskiej.)

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: rozwinięta sekcja „Dane wejściowe JSON" z przykładową tablicą losowań i przyciskiem „Wczytaj dane JSON".

## Uwagi / czego nie ustalono

- Okno nie ma ścieżki otwarcia w aktualnym kodzie (patrz wyżej) – nie ustalono, czy zostanie przywrócone.
- C# nie wysyła danych losowań (`data` w `load_configuration` ani `set_data`); w kodzie nie ustalono źródła danych poza ręcznym wklejeniem JSON na stronie.
- W repozytorium istnieje też `AppData\html\Filtry\SPD\index.html` o innej zawartości niż `Api\WebViewPages\SPD.html`; używana jest ta, która leży w `%APPDATA%\LottoCAD2\html\Filtry\SPD\`, a osadzona kopia jest wypakowywana tylko wtedy, gdy plik nie istnieje.

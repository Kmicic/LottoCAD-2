# Spectrum Liczb

[← Okna narzędziowe](README.md)

## Przeznaczenie

„Spectrum Liczb" (strona w folderze `fenceviewer`, nagłówek „Analiza G/Z • Oś stała + Odstępy") to modalne okno z tabelą analizy każdej liczby z puli aktywnej gry: stan G/Z (gorąca/zimna), łańcuch Markowa, średnia krocząca z autokorelacją i okresem FFT oraz statystyki odstępów. Raport liczy skrypt Pythona, a okno pozwala go przeglądać, sortować, filtrować i wysłać zaznaczone liczby do dokumentu `select.txt`.

Wspólny mechanizm komunikacji strony HTML z programem opisuje [README.md](README.md).

## Jak otworzyć

Menu **Raporty → Spectrum Liczb** (`MainForm.ShowSpectrumWindow()`). Wymagane są: wybrana aktywna gra i aktywny dokument edytora; w przeciwnym razie pojawia się komunikat „Wybierz aktywną grę i dokument przed otwarciem Spectrum Liczb.". Okno otwiera się modalnie (`ShowDialog`), a po jego zamknięciu odświeżane są wartości Inspektora opcji.

Źródła: `Forms\MainForm.cs`, `Forms\SpectrumWindow.cs`.

## Funkcje i opcje

Okno ma dwie zakładki: **Tabela liczb** (analiza opisana niżej) i **Pomoc**. Pomoc wyjaśnia prostym językiem pojęcia G i Z, pasek informacji, każdą kolumnę tabeli i przykładowe zastosowania. Jest dostępna po polsku i po angielsku; w angielskim interfejsie stany liczb są oznaczone H/C zamiast G/Z.

Plik HTML: `WebAssets\html\fenceviewer\index.html` w repozytorium; w czasie działania `%APPDATA%\LottoCAD2\html\fenceviewer\index.html`. Okno wymaga istnienia tego pliku oraz `html\webview-bridge.js` – kopiuje je instalator programu; gdy ich brak, pojawia się komunikat „Nie udało się otworzyć Spectrum Liczb" i okno się zamyka.

**Okno**: tytuł „Spectrum Liczb", minimalny rozmiar 640×450, domyślnie 1100×720 (zapamiętywane są wymiary, pozycja i stan zmaksymalizowania dla każdej gry).

**Nagłówek**: plakietki *Gra*, *Pula*, *Losowań*, *Norma*, *Okno kroczące* (z `meta` raportu), wskaźnik połączenia („WebView2 połączony" / „Tryb lokalny") i przycisk **Zamknij**.

**Pasek narzędzi**
- pole **Filtruj nr** (np. „1, 7, 26" – liczby oddzielone spacją, przecinkiem lub średnikiem),
- lista stanu: *wszystkie* / *Tylko G (Gorące)* / *Tylko Z (Zimne)*,
- **Odznacz wiersze**,
- **Wyślij zaznaczone do LC2** – wysyła zaznaczone liczby do programu,
- **Odśwież z LC2** – prosi program o ponowne wyliczenie raportu,
- **Wczytaj JSON** (plik) i **Wklej JSON** (pole tekstowe + „Załaduj do tabeli") – ręczne wczytanie raportu `gz_dual_fence_report.json`; wklejenie tekstu zaczynającego się od `{` (Ctrl+V) poza polem też go wczytuje.

**Tabela** (kliknięcie nagłówka sortuje ▲/▼, domyślnie po „Nr" rosnąco; kliknięcie wiersza zaznacza liczbę). Kolumny: Nr, Stan, Ogon G, P(G|G), P(Z|G), P(G|Z), P(Z|Z), Roll ost., ACF lag, ACF r, FFT T, N odst., Śr. odst., Max odst., Akt. odst., Pasek G/Z (ostatnie maksymalnie 45 stanów). Podświetlenia: ACF r ≥ 0,75; ogon G ≥ 15; aktualny odstęp 0 lub większy niż 2× norma. Stopka: „Wiersze: widoczne / wszystkie | Zaznaczone: n".

**Zapis stanu**: sortowanie, filtry, zaznaczone liczby i wymiary okna są zapisywane w ustawieniach (`SpectrumStateJson`, wg identyfikatora gry) i przywracane przy kolejnym otwarciu.

**Wynik wysłania zaznaczenia**: liczby (rosnąco, dopełnione do 2 znaków, rozdzielone spacją) są dopisywane jako nowy wiersz do dokumentu `select.txt` (jeśli nie jest otwarty – tworzony w katalogu plików programu i otwierany); komunikat „Selekcję dopisano do select.txt. Zapisz dokument, aby utrwalić zmiany." Jeśli otwartych jest kilka dokumentów `select.txt` lub dokument jest tylko do odczytu – błąd.

**Generowanie raportu** (`MainForm.GenerateSpectrumReportAsync`): uruchamia skrypt `%APPDATA%\LottoCAD2\scripts_python\gz_dual_fence.py` w środowisku Pythona programu (po zatwierdzeniu zaufania skryptu), z zakresem analizy aktywnego edytora. Skrypt musi zwrócić JSON z obiektem `meta` i tablicą `rows`.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Pliki: C# – `Forms\SpectrumWindow.cs` (`HandleMessageAsync`, `RefreshAsync`, `OnClosing`); HTML – `WebAssets\html\fenceviewer\index.html`. Strona ładowana z `https://app.local/fenceviewer/index.html`.

| Kierunek | action | payload | Odpowiedź / skutek |
|---|---|---|---|
| JS → C# | `form_ready` | `{ schemaVersion: 1, viewer: "gz_dual_fence", state }` (wymagane `schemaVersion == 1`) | `{}`; C# wysyła `restore_state`, następnie generuje raport i wysyła `load_report`. Powtórne wywołanie → błąd |
| JS → C# | `refresh_report` | `{ state }` | `{}`; zapis stanu, ponowne wygenerowanie raportu i `load_report` |
| JS → C# | `select_numbers` | `{ numbers: [int…], state }` | `{}`; liczby muszą być unikalne, w zakresie 1…pula, co najmniej jedna; dopisanie do `select.txt` |
| JS → C# | `close_window` | `{ state }` | `{}`; zapis stanu i zamknięcie (błąd, gdy trwa analiza) |
| C# → JS | `restore_state` | `{ state }` (zapisany lub `{}`) | `{ state }` |
| C# → JS | `load_report` | `{ report }` – `{ meta, rows }` | `{ state }` |
| C# → JS | `get_state` | `{}` (timeout 30 s, przy zamykaniu okna krzyżykiem) | `{ state }` |

Strona obsługuje też aliasy `load_data` i `load_configuration` (jak `load_report`), ale C# ich nie wysyła.

`state`: `{ widthWindow, highWindow, sortKey, sortDir, filterState, filterNum, selectedNumbers[], meta }`. `report.meta`: m.in. `game_name`, `pool_size`, `draws_count`, `norma`, `rolling_window`; `report.rows[]`: `number`, `last_state`, `trailing_g`, `markov{p_gg,p_zg,p_gz,p_zz}`, `rolling{last_value,acf_period,acf_r,fft_period}`, `gaps{count,avg,max,current}`, `gz_tail`.

Przykład – wysyłanie zaznaczonych liczb (JS, `index.html`):

```js
sendBridgeAction("select_numbers", { numbers: nums, state: getCurrentState() });
```

Przykład – C# przekazuje raport do strony (`SpectrumWindow.cs`):

```csharp
var report = await _generateReport();
await _dispatcher!.SendAsync("load_report", new { report });
```

Przykład wiadomości JS → C#:

```json
{ "messageId": "…", "action": "form_ready",
  "payload": { "schemaVersion": 1, "viewer": "gz_dual_fence", "state": { "sortKey": "number", "sortDir": 1, "filterState": "ALL", "filterNum": "", "selectedNumbers": [] } },
  "status": "SUCCESS", "errorMessage": null }
```

Zamknięcie okna jest blokowane, dopóki trwa analiza („Poczekaj na zakończenie analizy.").

## Zrzuty ekranu

![📷 Co pokazać: okno „Spectrum Liczb" z załadowanym raportem – nagłówek z plakietkami Gra/Pula/Losowań/Norma/Okno kroc...](../website/assets/screens/spectrum-l84.png)

![📷 Co pokazać: pasek narzędzi z wpisanym filtrem numerów, wybranym filtrem „Tylko G" i kilkoma zaznaczonymi wierszami...](../website/assets/screens/spectrum-l86.png)

![📷 Co pokazać: dokument `select.txt` w edytorze po kliknięciu „Wyślij zaznaczone do LC2" (dopisana linia z liczbami) ...](../website/assets/screens/spectrum-l88.png)

## Uwagi / czego nie ustalono

- Skryptu `gz_dual_fence.py` nie ma w repozytorium (kod odwołuje się do `%APPDATA%\LottoCAD2\scripts_python`) – dokładny algorytm obliczeń nie jest tu opisany.
- „Norma" to typowy odstęp: co ile losowań średnio wypada pojedyncza liczba (`meta.norma`). Dokładne wyliczenie jest w skrypcie Pythona.
- Wskaźniki opisują przeszłość. Zaległość liczby nie zwiększa jej szansy w kolejnym losowaniu.

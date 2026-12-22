# AppApi — skondensowany katalog komend (Python)

* **Zasady wywołań Python:** `appapi.call("Moduł.Metoda", parametr=wartość)` — wyłącznie **argumenty nazwane** (zgodna wielkość liter w nazwach parametrów; drugi argument pozycyjny nie jest obsługiwany). Błędy zgłaszają `RuntimeError` z kodem błędu w treści.

## 1. System i Game

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `System.Help` | `format: string = "text"` (`"text"`, `"md"`, `"snippet"`) | Tekst katalogu metod lub JSON snippetów. |
| `Game.GetActive` | brak | Słownik kolumn aktywnej gry z tabeli `Games` (np. `Nbrs_Pool_1`); brak gry/wiersza: `NO_ACTIVE_GAME` / `GAME_NOT_FOUND`. |

## 2. Sql (tylko odczyt SQLite; parametryzuj zapytania)

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `Sql.Query` | `sql: string` **wym.**; `parameters: object/null = null`; `maxRows: int = 1000` (1..10000) | `{columns: string[], rows: object[], rowCount: int, truncated: bool}`. |
| `Sql.Scalar` | `sql: string` **wym.**; `parameters: object/null = null` | `{value: any/null, hasValue: bool, type: string, warning: string/null}` — pierwsza kolumna pierwszego wiersza. |

## 3. Documents

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `Documents.List` | brak | Lista `{id, title, role, filepath, isDirty}` otwartych dokumentów. |
| `Documents.Find` | `title: string` **wym.** | Lista DTO dopasowanych dokumentów po tytule. |
| `Documents.Resolve` | `target: string = "source"` | DTO dokumentu dla aliasu (`source`, `active`, `master`, `slave`, `output`) lub `id`. |
| `Documents.Create` | `title: string = "Nowy dokument"`; `text: string = ""`; `target: string/null = null` (`"master"` lub `"slave"`) | Tworzy dokument i zwraca DTO z `id`. |
| `Documents.Close` | `target: string` **wym.**; `discardChanges: bool = false` | Zamyka dokument; zwraca `{id, closed, wasDirty}`. |

## 4. Editor (`line` i `occurrence` od `0`; domyślne `target = "source"`)

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `Editor.GetText` | `target: string = "source"` | `string`: cały tekst dokumentu. |
| `Editor.SetText` | `text: string` **wym.**; `target: string = "source"` | `void`: nadpisuje cały tekst dokumentu. Dokument Master lub skryptu spoza `Documents.Create` → błąd `DOCUMENT_WRITE_PROTECTED`. |
| `Editor.AppendText` | `text: string` **wym.**; `target: string = "source"` | `{totalLength: int, appendedLength: int}` — dopisuje tekst bez końca linii. Ta sama ochrona (`DOCUMENT_WRITE_PROTECTED`). |
| `Editor.AppendLine` | `text: string = ""`; `target: string = "source"` | `{totalLength: int, appendedLength: int}` — dopisuje linię z EOL. Ta sama ochrona (`DOCUMENT_WRITE_PROTECTED`). |
| `Editor.GetLine` | `line: int` **wym.**; `target: string = "source"` | `string`: treść linii bez końca linii. |
| `Editor.SetLine` | `line: int` **wym.**; `text: string` **wym.**; `target: string = "source"` | `void`: podmienia treść linii (bez CR/LF). |
| `Editor.SelectLine` | `line: int` **wym.**; `target: string = "source"` | `void`: zaznacza linię. |
| `Editor.SelectText` | `text: string` **wym.**; `occurrence: int = 0`; `matchCase: bool = true`; `target: string = "source"` | `bool`: zaznacza wystąpienie tekstu. |
| `Editor.SetPredictPackReport` | `report: PredictPackReportDto` **wym.**; `target: string` **wym.** | `void`: ustawia tekst i kolorowanie linii z raportu AMS (`target` wymagany). |
| `Editor.BackgroundLine` | `line: int` **wym.**; `bkcolor: string` **wym.** (`#RRGGBB` lub nazwa koloru .NET); `target: string = "source"` | `void`: koloruje tło linii. |
| `Editor.ClearLineBackground` | `line: int` **wym.**; `target: string = "source"` | `void`: usuwa kolor tła jednej linii. |
| `Editor.ClearLineBackgrounds` | `target: string = "source"` | `void`: usuwa wszystkie podświetlenia linii w dokumencie. |

## 5. UI

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `UI.ShowTable` | `data: JSON` **wym.**; `title: string = "Tabela danych"`; `format: string = "objects"` (`"objects"` lub `"matrix"`); `stateKey: string = "default"` | Otwiera niemodalne okno tabeli i zwraca `None` (wybór trafia do `select.txt`). |
| `UI.Prompt` | `message: string` **wym.**; `title: string = "Wprowadź dane"`; `defaultValue: string = ""` | `string`: tekst wprowadzony w oknie dialogowym. |
| `UI.Confirm` | `message: string` **wym.**; `title: string = "Potwierdzenie"` | `bool`: `True` po kliknięciu Yes. |
| `UI.Select` | `message: string` **wym.**; `options: string[]` **wym.**; `title: string = "Wybierz opcję"`; `defaultValue: string = ""` | `string`: wybrana pozycja z listy. |
| `UI.SelectDocument` | `message: string = "Wybierz dokument:"`; `title: string = "Wybór dokumentu"` | `string`: `id` wybranego dokumentu lub `""`. |

## 6. Analysis (`draws` w analizach to `[r["numbers"] for r in slice]`, indeks `0` = najnowsze losowanie)

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `Analysis.ParseTickets` | `text: string` **wym.** | `{tickets: int[][], statistics: NumStatistics}`. |
| `Analysis.ShowGaussFilter` | `draws: int[][]/null`; `matrix: int[][]/null`; `pool: int/null`; `modal: bool = false` (parametry płaskie, bez obiektu `request`) | `{Opened, Source, DrawsCount, MatrixRows, Pool, Modal}`; otwiera okno Filtra Gaussa. Bez `draws`/`matrix`/`pool` użyte zostaną aktywna gra i aktywny edytor. Wątek UI. |
| `Analysis.MultiFilter` | `matrixRows: int[][]` **wym.**; `stats: MultiFilterStat[]` **wym.**; `pool: int/null`; `modal: bool = false` | To samo co `ShowGaussFilter`; okno Filtra Gaussa dla statystyk ze skryptu. `MultiFilterStat`: `{id, name, isBinary, drawValues: double[], matrixValues: double[], defaultMin, defaultMax, enabled}`; wszystkie `drawValues` mają równą długość, a `matrixValues` dokładnie tyle wartości, ile jest `matrixRows`; `NaN`/`Infinity` są odrzucane. |
| `Analysis.ShortSystem` | `n: int` **wym.**; `k: int` **wym.**; `q: int` **wym.** (n ≥ k ≥ q ≥ 1); `nums: int[]/null`; `docId: string/null` | `{System: int[][], Text, NumbersValid, ValidationMessage, DocId}`; pobiera system La Jolla z bazy, opcjonalnie podstawia `n` różnych liczb z `nums` i dopisuje tekst do dokumentu `docId`. Błędy: `LAYOLLA_BUSY`, `LAYOLLA_NOT_FOUND`, `DOCUMENT_READ_ONLY`. |
| `Analysis.GetFolders` | `folderNames: string[]/null = null`; `appName: string = "LottoCAD2"` | Słownik ścieżek katalogów (`appdata`, `mydocuments`, `root` i podane). |
| `Analysis.GetActiveRange` | brak | `{offset: int, back: int}` — aktualny zakres paska analizy. |
| `Analysis.GetSlice` | `offset: int = 0`; `back: int = 100` | Lista `[{id, timeMinutes, numbers}]` (od najnowszych). |
| `Analysis.GetRangeByDateTime` | `fromInclusive: DateTime` **wym.**; `toInclusive: DateTime` **wym.** (ISO 8601) | Lista `DrawRecord` w podanym zakresie czasu. |
| `Analysis.ReplaceDrawsInCache` | `draws: CacheDrawInputDto[]` **wym.** | `int`: liczba rekordów; podmienia bufor losowań w RAM. |
| `Analysis.AppendDrawsToCache` | `draws: CacheDrawInputDto[]` **wym.** | `int`: liczba rekordów; dopisuje rekordy do bufora w RAM. |
| `Analysis.Markov` | `tickets: list<int[]>` **wym.**; `poolSize: int = 49`; `isChronologicalAscending: bool = false` | `{ "liczba": int[] }` — liczby posortowane malejąco według częstości przejścia. |
| `Analysis.AmsPredict` | `draws: list<int[]>` **wym.**; `options: AmsOptions/null = null`; `packStart: int = 5`; `packStop: int = 15` | `options`: `{poolSize, level, levelStop, offset, percentHotCold, lastColdMode, forceCold}`; zwraca `[{packSize, level, offset, count, selectedNumbers}]`. |
| `Analysis.PredictPackReport` | `draws: list<int[]>` **wym.**; `analysis: AmsOptions/null = null`; `packStart: int = 5`; `packStop: int = 15`; `reportOptions: PredictPackReportOptions/null = null` | `{text: string, highlights: [{line: int, color: string}]}` (wyświetl przez `Editor.SetPredictPackReport`). |
| `Analysis.ExpGen` | `options: ExpGenOptions` **wym.**; `mode: string = "tickets"` (`"tickets"`, `"generate"`, `"formatted"`, `"spec_nums"`) | Główne pola `options`: `numLWZ, numDRW, numALL, paramFromAllSET, paramEXP, paramOffset, paramBack, paramTickets, paramHotPercent, paramHotTickets, paramForceHot, onceProbes, mainProbes, draws, stringSet`. |
| `Analysis.Spaces` | `draws: list<int[]>` **wym.**; `poolSize: int = 49` | `{ "liczba": int[] }` — odstępy między trafieniami (indeks 0 = najnowsze). |
| `Analysis.Indicators` | `draws: list<int[]>` **wym.**; `number: int` **wym.**; `poolSize: int = 49`; `rsiPeriod: int = 14`; `smaFast: int = 5`; `smaSlow: int = 20` | Lista `{number, draw_idx, space, rsi, macd, macd_signal, macd_hist, sma_fast, sma_slow, slope}`. |
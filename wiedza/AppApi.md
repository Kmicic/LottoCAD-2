# AppApi — przewodnik dla użytkowników LottoCAD2

Dokument opisuje kod programu według stanu na 28 grudnia 2026 r. AppApi jest wspólnym interfejsem skryptów Python i PHP do dokumentów, interfejsu, danych gry oraz analiz. Metody i ich parametry mogą się zmienić w kolejnych wersjach; aktualny katalog można pobrać przez `System.Help`.

## 1. Pierwsze kroki i zasady

Uruchom skrypt z edytora LottoCAD2. W Pythonie dostępny jest obiekt `appapi`, w PHP: `$appapi`, `$AppApi` i `$app` (aliasy tego samego obiektu). Python używa Python.NET, PHP — PeachPie. Poniższe fragmenty PHP są kodem wykonywanym w edytorze aplikacji, bez znaczników `<?php ... ?>`.

```python
zakres = appapi.call("Analysis.GetActiveRange")
losowania = appapi.call("Analysis.GetSlice", offset=zakres["offset"], back=zakres["back"])
print("Pobrano:", len(losowania))
```

```php
$zakres = $appapi->call('Analysis.GetActiveRange');
$losowania = $appapi->call('Analysis.GetSlice', [
	'offset' => $zakres['offset'],
	'back' => $zakres['back']
]);
echo 'Pobrano: ' . count($losowania) . "\n";
```

* W Pythonie argumenty metody podaje się **nazwami**: `appapi.call("Nazwa", parametr=wartosc)`. Drugi pozycyjny słownik nie jest obsługiwany. W PHP drugim argumentem jest tablica asocjacyjna nazw parametrów. Wartości muszą dać się zakodować do JSON: liczby, tekst, boolean, null, listy i obiekty/słowniki. Zagnieżdżone obiekty w PHP podawaj jako tablice asocjacyjne; pusty obiekt jako `(object)[]`, nie `[]`.
* Nazwy komend są rozpoznawane bez uwzględniania wielkości liter, ale **nazwy parametrów metody** muszą odpowiadać pisowni w sygnaturze (np. `poolSize`, nie `PoolSize`). Właściwości wejściowych DTO są deserializowane bez uwzględniania wielkości liter; zalecane są nazwy z tego dokumentu. Nieznane nazwy parametrów metody nie zastępują wymaganych parametrów i są ignorowane.
* Wyniki są dekodowane z JSON do typów języka: słowników/tablic asocjacyjnych, list, tekstu, liczb, boolean i `None`/`null`. Właściwości DTO zapisano poniżej dokładnie w postaci JSON. Klucze słowników liczbowych w JSON są tekstami, np. `wynik["1"]` w Pythonie.
* Przy błędzie pomocnik Python zgłasza `RuntimeError`, a PHP `RuntimeException`, z tekstem `KOD: wiadomość`. To nie jest udostępniony skryptowi obiekt C# `ApiException`. Przykład:

```python
try:
	gra = appapi.call("Game.GetActive")
except RuntimeError as err:
	print("Nie udało się pobrać gry:", err)
```

* Wewnętrzny protokół `ApiDispatcher.Execute` przyjmuje JSON `{ "Command": "...", "Parameters": { ... } }` i typowo zwraca `{"Success":true,"Result":...,"Error":null}` albo `{"Success":false,"Result":null,"Error":{"Code":"...","Message":"..."}}`. Pomocnicy `call` zwracają tylko `Result` albo zgłaszają wyjątek. Serializacja końcowej odpowiedzi odbywa się poza blokiem przechwytywania błędów dyspozytora: nie należy zakładać, że każdy możliwy błąd serializacji przyjmie postać `ApiError`.
* Atrybut `UiThread=true` kieruje wywołanie na wątek UI, gdy jest to potrzebne; wywołanie jest synchroniczne i może oczekiwać na okno dialogowe. Wszystkie metody `Editor`, `Documents`, `UI` oraz `Game.GetActive` mają ten atrybut. Pozostałe nie mają go zadeklarowanego. Nie istnieje tu atrybut `ReadOnly`: **tryb tylko do odczytu** dotyczy połączenia SQLite w `Sql`.
* `Sql.Query` i `Sql.Scalar` otwierają bazę jako SQLite `ReadOnly`. Służą do odczytu; nie należy ich używać do zapisu, migracji czy `VACUUM INTO`. Skrypty jako takie nie są sandboxem: mogą wykonywać operacje poza AppApi zgodnie z uprawnieniami procesu. Uruchamiaj tylko zaufany kod. `ScriptTrustManager` sprawdza SHA-256 treści i prosi o zgodę, chyba że hash jest już zaufany w sesji lub włączono ustawienie `EkspertWieCoRobi`.
* Dozwolone `target`: `source` (domyślny dokument, z którego uruchomiono skrypt), `active` (obecnie aktywny), `master` (aktywny dokument lewego/pierwszego panelu), `slave` (prawego/ostatniego, jeśli są co najmniej dwa), `output` albo identyfikator z `Documents.List`. `output` to aktualnie aktywny dokument, jeśli jest inny niż źródłowy, w przeciwnym razie dokument źródłowy — **nie zawsze Slave**. Panele ustalane są według położenia. Tytuł nie jest identyfikatorem; wyszukaj go przez `Documents.Find`. Do zapisu wyniku najbezpieczniej utworzyć dokument i użyć jego `id`.
* Bufor losowań jest w RAM; indeks `0` oznacza najnowszy rekord. `offset` jest liczbą pomijanych rekordów, `back` — liczbą pobieranych, nie końcowym indeksem. Operacje zmieniające cache nie zapisują losowań do SQLite. `Analysis.GetActiveRange` zwraca ustawienia paska, a `Analysis.GetSlice` dane; samo pobranie zakresu nie pobiera historii.
* `numbers` może zawierać zarówno liczby główne, jak i dodatkowe, umieszczone razem w jednej liście. Bufor nie oznacza granicy między nimi; ładowanie danych może pominąć brakujące wartości. Dla gier z dodatkowymi pulami lub numerem bonusowym nie zakładaj, że cała lista nadaje się do AMS dla puli głównej. Sprawdź strukturę danych swojej gry i wybierz właściwe liczby.

Przykładowy kształt rekordów z `Analysis.GetSlice` (wartości są ilustracyjne):

```json
[{"id": 123, "timeMinutes": 14160000, "numbers": [1, 7, 23]}]
```

## 2. Mapa metod i struktur

W tabelach **wym.** oznacza argument wymagany; `= ...` oznacza wartość domyślną w C#. `int` to liczba całkowita 32-bitowa, `double` liczba zmiennoprzecinkowa, `bool` wartość logiczna, `string` tekst. `list<int[]>` oznacza listę list liczb. Obiekty DTO podaje się jako słowniki/obiekty JSON, nie jako tekst zawierający JSON. Dla metod `void` wynik `call` to `None` / `null`.

### 2.1 System — 1 metoda

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `System.Help` | `format: string = "text"` — `text`, `md` albo `snippet` | Tekst katalogu z sygnaturami, opisami i przykładowymi wywołaniami Pythona. `snippet` to tekst JSON ze zbiorem snippetów; pozostałe formaty to zwykły tekst. Nieobsługiwany format: `INVALID_PARAMETERS`. |

Przykłady automatyczne mogą zawierać wartości zastępcze, a nazwy typów generycznych są skrócone; traktuj je jako wskazówki, nie zawsze gotowe argumenty.

### 2.2 Game — 1 metoda

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `Game.GetActive` | brak | Słownik wszystkich kolumn rekordu aktywnej gry z tabeli `Games`, odczytany z SQLite. Nazwy kluczy są oryginalnymi nazwami kolumn bazy, np. `Nbrs_Pool_1`; SQL NULL → `null`. JSON zapisany w kolumnie tekstowej pozostaje tekstem. Brak wybranej gry: `NO_ACTIVE_GAME`, brak wiersza: `GAME_NOT_FOUND`. |

Przed użyciem konkretnej kolumny sprawdź jej obecność — schemat bazy decyduje o kompletnym zestawie pól. Domyślna pula AMS i innych metod to 49, **nie** jest automatycznie pobierana z aktywnej gry.

### 2.3 Sql — 2 metody

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `Sql.Query` | `sql: string` **wym.** — SQL; `parameters: object/null = null` — nazwy i wartości parametrów SQL; `maxRows: int = 1000` — limit 1..10000 | `{columns: string[], rows: object[], rowCount: int, truncated: bool}`. Każdy wiersz to słownik nazw kolumn i wartości; `rowCount` to liczba zwróconych wierszy. `truncated=true`, jeśli istnieje co najmniej jeden dalszy wiersz. |
| `Sql.Scalar` | `sql: string` **wym.**; `parameters: object/null = null` | `{value: any/null, hasValue: bool, type: string, warning: string/null}`. Bierze pierwszą kolumnę pierwszego wiersza; jeśli są dalsze wiersze, `warning` zawiera ostrzeżenie. Brak wierszy: `hasValue=false`, `value=null`, `type="null"`. Wiersz z SQL NULL: `hasValue=true`, `value=null`, `type="null"`. `type` to nazwa typu .NET, np. `Int64`. |

Parametry SQL przyjmują tekst, liczbę, boolean lub null; tablice i obiekty są odrzucane. Klucz bez prefiksu dostaje `@`; można podać `@`, `:` lub `$`. Używaj parametrów dla wartości. SQL wykonuje się z limitem czasu polecenia 30 sekund; błędy SQLite są zgłaszane jako `SQL_ERROR`. `columns` może zawierać powtarzające się nazwy, ale słownik wiersza ma jeden klucz dla danej nazwy — nadaj kolumnom unikalne aliasy. Dane binarne SQLite przechodzą serializację JSON jako base64, nie jako lista bajtów.

### 2.4 Documents — 5 metod

`DocumentInfoDto`: `{id: string, title: string, role: "master"|"slave"|"other", filepath: string/null, isDirty: bool}`. `id` jest identyfikatorem dokumentu w bieżącej sesji, nie ścieżką ani tytułem.

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `Documents.List` | brak | Lista `DocumentInfoDto` otwartych dokumentów. |
| `Documents.Find` | `title: string` **wym.** — szukany tytuł | Lista DTO: bez rozróżniania wielkości liter, najpierw dokładne trafienia; jeśli ich brak — tytuły zawierające tekst. Pusty tekst daje `[]`. |
| `Documents.Resolve` | `target: string = "source"` | `DocumentInfoDto` dla aliasu lub id; brak dokumentu: `DOCUMENT_NOT_FOUND`. |
| `Documents.Create` | `title: string = "Nowy dokument"`; `text: string = ""`; `target: string/null = null` — `master` lub `slave` | Tworzy dokument i zwraca `DocumentInfoDto`. Bez `target` zachowuje dotychczasowe umieszczanie w aktywnym panelu. Z `target` tworzy kartę we wskazanym panelu; gdy Slave nie istnieje, dzieli Master i tworzy go po prawej. Brak panelu dokumentów: `DOCUMENT_NOT_FOUND`; inna wartość niż `master`/`slave`: `INVALID_PARAMETERS`. Pusty tytuł zastępowany jest domyślnym. |
| `Documents.Close` | `target: string` **wym.** — alias/id; `discardChanges: bool = false` | `{id: string, closed: bool, wasDirty: bool}`. Jeśli dokument jest zmieniony, a `discardChanges=false`, występuje `DOCUMENT_DIRTY`; `true` pozwala zamknąć bez zapisu. |

Przykład: `doc = appapi.call("Documents.Create", title="Histogram temperatur G/Z", target="slave")`. W PHP: `$doc = $appapi->call('Documents.Create', ['title' => 'Histogram temperatur G/Z', 'target' => 'slave']);`. Parametr `target` tej metody oznacza panel, a nie alias dokumentu: nie przyjmuje `source`, `active`, `output` ani ID. `text` nadal może służyć do ustawienia początkowej zawartości.

### 2.5 Editor — 12 metod

Wszystkie przyjmują `target: string = "source"`, **oprócz** `Editor.SetPredictPackReport`, dla którego `target` jest wymagany. `line` i `occurrence` są indeksami od **0**. Polecenia modyfikujące tekst tymczasowo wyłączają `ReadOnly` kontrolki i przywracają jego stan; nie oznacza to ochrony zawartości przed zmianą.

| Komenda | Pozostałe parametry | Wynik i działanie |
|---|---|---|
| `Editor.GetText` | brak | `string`: cały tekst dokumentu. |
| `Editor.SetText` | `text: string` **wym.** | `void`: zastępuje cały tekst; istniejąca zawartość przepada. Zapis do dokumentu Master lub dokumentu skryptu (`.py`/`.php`, lekser python/php) nieutworzonego przez `Documents.Create` kończy się błędem `DOCUMENT_WRITE_PROTECTED`. |
| `Editor.AppendText` | `text: string` **wym.** | `{totalLength: int, appendedLength: int}` — długość całego tekstu i dopisanej części w jednostkach długości tekstu .NET. Nie dopisuje końca linii. Ta sama ochrona zapisu (`DOCUMENT_WRITE_PROTECTED`). |
| `Editor.AppendLine` | `text: string = ""` | Ten sam DTO; dopisuje tekst i koniec linii zgodny z trybem EOL dokumentu. Ta sama ochrona zapisu (`DOCUMENT_WRITE_PROTECTED`). |
| `Editor.GetLine` | `line: int` **wym.** | `string`: zawartość linii bez końca linii. |
| `Editor.SetLine` | `line: int` **wym.**; `text: string` **wym.** | `void`: zastępuje zawartość linii, zachowuje jej EOL. Tekst nie może być null ani zawierać CR/LF. |
| `Editor.SelectLine` | `line: int` **wym.** | `void`: zaznacza linię wraz z końcem linii, jeżeli istnieje. |
| `Editor.SelectText` | `text: string` **wym.**; `occurrence: int = 0`; `matchCase: bool = true` | `bool`: zaznacza wskazane niepokrywające się wystąpienie lub zwraca false. Pusty tekst i ujemny indeks są błędne. |
| `Editor.SetPredictPackReport` | `report: PredictPackReportDto` **wym.**; `target: string` **wym.** | `void`: usuwa wcześniejsze podświetlenia linii, zastępuje tekst raportem i nakłada jego podświetlenia. Linie muszą być poprawne i niepowtarzalne, maksymalnie 12 kolorów. |
| `Editor.BackgroundLine` | `line: int` **wym.**; `bkcolor: string` **wym.** — `#RRGGBB` lub znana nazwa .NET, np. `LightBlue` | `void`: nakłada kolor na znaki linii; tło jest nakładką Scintilla, nie zmianą składni. |
| `Editor.ClearLineBackground` | `line: int` **wym.** | `void`: usuwa podświetlenie jednej linii, nie zwalniając palety. |
| `Editor.ClearLineBackgrounds` | brak | `void`: usuwa podświetlenia dokumentu i resetuje paletę 12 kolorów. |

Błędy: `INVALID_LINE`, `INVALID_COLOR`, `BACKGROUND_COLOR_LIMIT`, `DOCUMENT_NOT_FOUND`, `INVALID_PARAMETERS`, `DOCUMENT_WRITE_PROTECTED` (zapis `SetText`/`AppendText`/`AppendLine` do dokumentu Master lub skryptu nieutworzonego przez `Documents.Create`; komunikat: „Odmowa zapisu: dokument zawiera kod skryptu lub należy do edytora Master i jest chroniony przed modyfikacją przez AppApi. Użyj najpierw Documents.Create(..., target="slave").”). Pusta linia bez znaków nie ma powierzchni do podświetlenia. `Editor.SetText` bez `target` wskazuje dokument źródłowy skryptu, więc kończy się odmową — zawsze podawaj `target` dokumentu z `Documents.Create`.

### 2.6 UI — 6 metod

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `UI.ShowTable` | `data: JSON` **wym.**; `title: string = "Tabela danych"`; `format: string = "objects"` (`objects` lub `matrix`); `stateKey: string = "default"` | Otwiera niemodalne okno tabeli i zwraca `null`/`None` nie czekając na wybór. Wybór użytkownika dopisywany jest do edytora `select.txt`, wymaga zapisania Ctrl+S. Błędy w strukturze danych są pokazywane w oknie. |
| `UI.ShowGapsTable` | `matrix: int[][]` **wym.**; `title: string = "Macierz odstępów"`; `cellChars: int = 3`; `zerosOnly: bool = false`; `stateKey: string = "default"` | Otwiera niemodalne okno macierzy z `%APPDATA%\LottoCAD2\html\gapsmatrix\index.html`, zwraca `None`/`null`. Zaznaczone numery kolumn dopisuje do `select.txt` (zapisz dokument Ctrl+S). |
| `UI.Prompt` | `message: string` **wym.**; `title: string = "Wprowadź dane"`; `defaultValue: string = ""` | `string`: tekst wprowadzony w oknie; po anulowaniu `defaultValue`. |
| `UI.Confirm` | `message: string` **wym.**; `title: string = "Potwierdzenie"` | `bool`: true po Yes, false w pozostałych przypadkach. |
| `UI.Select` | `message: string` **wym.**; `options: string[]` **wym.**; `title: string = "Wybierz opcję"`; `defaultValue: string = ""` | `string`: wybrana wartość; po anulowaniu albo przy pustej liście — `defaultValue`. |
| `UI.SelectDocument` | `message: string = "Wybierz dokument:"`; `title: string = "Wybór dokumentu"` | `string`: id wybranego dokumentu albo `""` po anulowaniu/braku dokumentów. Przy identycznych etykietach wybierany jest pierwszy pasujący dokument. |

W Pythonie pomocnik definiuje także `input(prompt="")` przez `UI.Prompt`; anulowanie zwraca pusty tekst domyślny, a nie EOF.

`UI.ShowGapsTable` wymaga niepustej prostokątnej macierzy liczb całkowitych int32, bez nagłówków. `cellChars` ma zakres 1..12. Stan formularza i geometria są zapisywane według gry i `stateKey`; zapisane `cellChars` i `zerosOnly` mają pierwszeństwo przed wartościami z wywołania. Pliki strony i `html\webview-bridge.js` muszą istnieć w AppData — nie są nadpisywane ani automatycznie instalowane. Dla ograniczonego `Analysis.Gaps` usuń wiersze `null`: widoczne indeksy wierszy rozpoczynają się wtedy od 0 dla pierwszego wiersza przekazanej macierzy.

Raport **Raporty → Tablica odstępów** używa aktywnej gry i bieżącego zakresu analizy (offset oraz liczba losowań). Wiersz 0 odpowiada początkowi tego zakresu. Okno zapisuje swój stan osobno dla gry; przycisk wysyłania wstawia niepusty wybór w miejscu kursora lub zaznaczenia dokumentu aktywnego przy otwarciu, a nie do `select.txt`.

```python
rekordy = appapi.call("Analysis.GetSlice", offset=0, back=100)
draws = [r["numbers"] for r in rekordy]
gra = appapi.call("Game.GetActive")
gaps = appapi.call("Analysis.Gaps", draws=draws, totalNumbers=gra["Nbrs_Pool_1"],
                   drawnPerDraw=gra["Nbrs_Drawn_1"], offset=0, count=len(draws))
appapi.call("UI.ShowGapsTable", matrix=gaps, title="Odstępy", stateKey="odstepy")
```

W PHP użyj `$appapi->call('UI.ShowGapsTable', ['matrix' => $gaps, 'stateKey' => 'odstepy']);`.

Przykład przekazania wyliczonej w Pythonie listy bez zapisu pliku:

```python
wiersze = [{"liczba": 9, "stan": "G"}, {"liczba": 36, "stan": "Z"}]
appapi.call("UI.ShowTable", data=wiersze, title="Moja analiza", stateKey="moja-analiza")
```

W PHP użyj tego samego polecenia:

```php
$wiersze = [['liczba' => 9, 'stan' => 'G'], ['liczba' => 36, 'stan' => 'Z']];
$appapi->call('UI.ShowTable', ['data' => $wiersze, 'title' => 'Moja analiza', 'stateKey' => 'moja-analiza']);
```

`objects`: lista obiektów; nagłówki pochodzą ze wszystkich ich kluczy w kolejności pierwszego wystąpienia. Opcjonalnie `data={"columns":[{"field":"liczba","title":"Liczba","hint":"Numer"}],"rows":[...]}` wybiera kolumny oraz ich podpisy i dymki; `columns` jest wymagane dla pustej listy. `matrix`: lista list, pierwszy wiersz to unikalne, niepuste nazwy, a następne mają identyczną liczbę komórek. Komórki: tekst, liczba, boolean lub null; brakujące pole obiektu wyświetlane jest jak null. Obiekty i listy w widocznych komórkach są odrzucane. Zaznaczenie pozostaje przy wierszach podczas sortowania i filtrowania; zwracane są także zaznaczone wiersze ukryte przez filtr, w kolejności pierwotnej. Teksty w `select.txt` są zapisywane jako literały JSON w cudzysłowie, boolean i null jako literały JSON, liczby całkowite nieujemne są wyrównywane do szerokości 2. Stan sortowania, filtra, wybranej kolumny i wymiary zapisywane są według aktywnej gry i `stateKey`; zaznaczenia nie są przywracane między uruchomieniami. Zmiany w edytorze nie są automatycznie zapisywane.

### 2.7 Analysis — 18 metod

#### Operacje na danych i katalogach

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `Analysis.ParseTickets` | `text: string` **wym.** | `{tickets: int[][], statistics: NumStatistics}`. Każdy niepusty wiersz z liczbami daje posortowany zakład. Parser odczytuje ciągi cyfr ASCII, ignoruje pozostałe znaki i nie usuwa powtórzeń; np. `-3` jest odczytywane jako `3`, a `2..4` jako `2, 4`, nie jako zakres. Liczby niemieszczące się w `int` są pomijane. |
| `Analysis.GetFolders` | `folderNames: string[]/null = null` — katalogi; `appName: string = "LottoCAD2"` | Słownik `appdata`, `mydocuments`, `root` i wpisów dla podanych nazw. Tworzy katalog główny i wskazane katalogi. Nazwy są łączone ze ścieżką, bez dodatkowej walidacji; podawaj tylko zaufane, względne nazwy. |
| `Analysis.GetActiveRange` | brak | `{offset: int, back: int}` — aktualne wartości dolnego paska analizy. Jeśli moduł użyty jest bez dostawcy zakresu, domyślnie `{offset:0, back:300}`. |
| `Analysis.GetSlice` | `offset: int = 0`; `back: int = 100` | Lista `DrawRecord`, od najnowszego w stronę starszych. Ujemny `offset` jest sprowadzany do 0, `back <= 0`, brak danych lub offset poza buforem dają `[]`; koniec jest ograniczony do bufora. |
| `Analysis.GetRangeByDateTime` | `fromInclusive: DateTime` **wym.**; `toInclusive: DateTime` **wym.** — teksty daty/czasu w formacie ISO 8601 | Lista `DrawRecord` w zakresie włącznie, malejąco według czasu. Odwrócone granice są zamieniane. Porównanie odbywa się w rozdzielczości minut — sekundy granic są zaokrąglane w dół. |
| `Analysis.ShowGaussFilter` | `draws: int[][]/null`; `matrix: int[][]/null`; `pool: int/null`; `modal: bool = false` — parametry płaskie (bez obiektu `request`) | `{opened, source, drawsCount, matrixRows, pool, modal}`. Otwiera okno Filtra Gaussa (wątek UI). Bez `draws`/`matrix`/`pool` używana jest aktywna gra i aktywny edytor. Błąd `UNAVAILABLE`, gdy filtr nie jest dostępny w kontekście. |
| `Analysis.MultiFilter` | `matrixRows: int[][]` **wym.**; `stats: MultiFilterStat[]` **wym.**; `pool: int/null`; `modal: bool = false` | Jak wyżej, ale okno pracuje na statystykach ze skryptu. `MultiFilterStat`: `id`, `name`, `isBinary`, `drawValues: double[]`, `matrixValues: double[]`, `defaultMin/defaultMax: double/null`, `enabled`. Wymagane: niepuste `stats`, równe długości `drawValues` we wszystkich statystykach, `matrixValues` o długości `matrixRows`, brak `NaN`/`Infinity`. Błędy: `INVALID_PARAMETERS`, `UNAVAILABLE`. |
| `Analysis.ReplaceDrawsInCache` | `draws: CacheDrawInputDto[]` **wym.** | `int`: liczba przekazanych rekordów; zastępuje cały bufor RAM, sortując malejąco po czasie i ID. Nie zapisuje do bazy. |
| `Analysis.AppendDrawsToCache` | `draws: CacheDrawInputDto[]` **wym.** | `int`: liczba przekazanych rekordów; dołącza je do bufora i sortuje malejąco. Wbrew komentarzowi w kodzie aktualna implementacja **nie usuwa duplikatów ID**. Nie zapisuje do bazy. |

Indeksy kolejnych analiz odnoszą się do przekazanej tablicy `draws`, a nie do pełnego bufora. Po pobraniu fragmentu przez `GetSlice(offset=..., back=...)` jego pierwszy element ma indeks `0`; nie stosuj tego samego offsetu ponownie, chyba że chcesz dodatkowo przesunąć początek analizy w obrębie fragmentu.

`DrawRecord`: `{id: int, timeMinutes: int, numbers: int[]}`. `timeMinutes` to minuty od `2000-01-01 00:00` (lokalna epoka w kodzie); rekord nie zawiera pól `date` ani `extra`. `CacheDrawInputDto` przyjmuje `{id: int, numbers: int[], timeMinutes: int/null, drawDateTime: string/null}`: niepuste `numbers` i co najmniej `timeMinutes` lub `drawDateTime` są wymagane; jeśli oba występują, pierwszeństwo ma `timeMinutes`. `id` pominięte ma wartość 0. `drawDateTime` to ISO 8601. Przekazuj daty w spójnej konwencji czasu; kod nie dokumentuje przeliczania stref czasowych jako kontraktu API. Nie używaj operacji podmiany/dodawania cache bez zamiaru zmiany bieżących danych analitycznych.

`NumStatistics`: `{minNum: int, maxNum: int, histogram: object, linesCountHistogram: object, linesCountList: int[]}`. Histogram to częstość liczby; `linesCountHistogram` — liczba wierszy o danej liczbie elementów, `linesCountList` — liczności kolejnych wierszy. Dla pustego/białego wejścia `minNum=2147483647`, `maxNum=-2147483648`; dla niepustego tekstu bez liczb obie wartości są 0.

#### Analizy i generatory

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `Analysis.Markov` | `tickets: list<int[]>` **wym.**; `poolSize: int = 49`; `isChronologicalAscending: bool = false` | Obiekt `{ "liczba": int[] }`: kolejne liczby 1..poolSize posortowane malejąco według częstości przejścia, **nie** częstości ani prawdopodobieństwa. Domyślnie wejście od najnowszego; `true` oznacza od najstarszego. Liczby poza pulą są pomijane. Mniej niż 2 losowania lub niedodatnia pula dają pusty słownik. |
| `Analysis.AmsPredict` | `draws: list<int[]>` **wym.**; `options: AmsOptions/null = null`; `packStart: int = 5`; `packStop: int = 15` | Lista `AmsResult` po jednej dla każdej pary poziom/paczka, najpierw poziom, potem paczka. Losowania od najnowszego; szczegóły poniżej. |
| `Analysis.PredictPackReport` | `draws: list<int[]>` **wym.**; `analysis: AmsOptions/null = null`; `packStart: int = 5`; `packStop: int = 15`; `reportOptions: PredictPackReportOptions/null = null` | `PredictPackReportDto`: tekst i indeksy kolorowanych linii. Analiza dotyczy jednego `analysis.offset`; wyświetl przez `Editor.SetPredictPackReport`. |
| `Analysis.ExpGen` | `options: ExpGenOptions` **wym.**; `mode: string = "formatted"` | `formatted`: tekst; `tickets` lub `generate`: `int[][]` zakładów. Każde wywołanie generuje nowe zakłady. Usunięty tryb `spec_nums` zastępuje `Analysis.SpecNumbers`. |
| `Analysis.ShortSystem` | `n`, `k`, `q`: int **wym.**; `nums: int[]/null = null`; `docId: string/null = null` | Zwraca `{system, text, numbersValid, validationMessage, docId}` na podstawie bazy La Jolla. Szczegóły poniżej. |
| `Analysis.SpecNumbers` | `draws`, `totalNumbers`, `drawnPerDraw`, `offset`, `count`, `percentile` **wym.**; `dueEnabled`, `lastEnabled`, `specDueEnabled`: bool = true | Wynik `{offset, count, histogram, hits, gaps, categories}`; kategorie `{hot, cold, due, specDue, last}` są rozłączne. `gaps[n]` odpowiada liczbie `n`, indeks 0 jest nieużywany. `percentile` to procent gorących 0..100. |
| `Analysis.Gaps` | `draws`, `totalNumbers`, `drawnPerDraw`, `offset`, `count` **wym.** | Macierz `[indeks losowania][numer liczby - 1]`, o długości całej tablicy wejściowej. Wiersze poza analizowanym zakresem są `null`; przerwy nie wychodzą poza jego starszą granicę. Dla pełnej macierzy podaj `offset=0`, `count=len(draws)`. |
| `Analysis.Spaces` | `draws: list<int[]>` **wym.**; `poolSize: int = 49` | Obiekt `{ "liczba": int[] }`. Dla każdej liczby wartości są w kolejności wejścia, indeks 0 = najnowsze. Trafienie = 0, kolejne brakujące losowania zwiększają wartość; na najstarszej granicy brak wystąpienia inicjowany jest jako 1. Liczby poza pulą są pomijane. |
| `Analysis.Indicators` | `draws: list<int[]>` **wym.**; `number: int` **wym.**; `poolSize: int = 49`; `rsiPeriod: int = 14`; `smaFast: int = 5`; `smaSlow: int = 20` | Lista obiektów `{number, draw_idx, space, rsi, macd, macd_signal, macd_hist, sma_fast, sma_slow, slope}`. Wiersze od najstarszego do najnowszego, ale `draw_idx` indeksuje wejście od najnowszego. MACD używa okresów 12/26/9, slope 14; początkowe niezainicjalizowane wartości są zerami. `number` powinno należeć do 1..poolSize. |

##### `Analysis.ShortSystem`

Wybierz katalog bazy w oknie La Jolla lub Inspektorze opcji. Wymagane są pliki `covers.json` i `coverdata.json`; pierwsze wywołanie może przebudować indeks. Parametry muszą spełniać `n >= k >= q >= 1` i `n >= 2`. `system` to tablica wierszy, `text` — sformatowany tekst, a `numbersValid` informuje, czy podstawiono liczby. `nums` musi zawierać dokładnie `n` różnych dodatnich liczb; są sortowane przed podstawieniem. Bez `nums` albo przy niepoprawnej liście wynik zawiera oryginalne indeksy z bazy i niepusty `validationMessage`. Brak systemu lub niepoprawne parametry są błędem AppApi; równoległa operacja zwraca `LAYOLLA_BUSY`.

Opcjonalne `docId` wskazuje istniejący dokument (`Documents.List`); wynik jest do niego **dopisany**, także wtedy, gdy walidacja liczb się nie powiodła i zwracane są oryginalne indeksy. Bez `docId` nic nie jest zapisywane. Dokument trzeba zapisać ręcznie. Jeśli wynik ma nie trafić do edytora przy błędzie walidacji, najpierw wywołaj metodę bez `docId` i sprawdź `numbersValid`.

```python
wynik = appapi.call("Analysis.ShortSystem", n=4, k=2, q=1, nums=[11, 22, 33, 44])
if wynik["numbersValid"]:
    appapi.call("Editor.AppendText", text=wynik["text"], target=documentId)
else:
    print(wynik["validationMessage"], wynik["system"])
# Bezwarunkowe dopisanie: appapi.call("Analysis.ShortSystem", n=4, k=2, q=1, nums=[11, 22, 33, 44], docId=documentId)
```

```php
$wynik = $appapi->call('Analysis.ShortSystem', [
    'n' => 4, 'k' => 2, 'q' => 1, 'nums' => [11, 22, 33, 44], 'docId' => $documentId
]);
if (!$wynik['numbersValid']) echo $wynik['validationMessage'];
```

##### `AmsOptions` i `AmsResult`

| Pole opcji | Typ; domyślnie | Znaczenie |
|---|---|---|
| `poolSize` | int; 49 | Pula liczb 1..poolSize. |
| `level` | int; 3 | Pierwsza liczba kolejnych okresów analizy, ≥ 1. |
| `levelStop` | int; 4 | Ostatnia liczba okresów włącznie, ≥ level. Dla jednego poziomu ustaw oba równe. |
| `offset` | int; 0 | Indeks pierwszego analizowanego losowania w przekazanym `draws`, ≥ 0. |
| `percentHotCold` | double; 30 | Procent określający docelową liczbę pozycji gorących, 0..100. |
| `lastColdMode` | bool; true | Czy najnowszy okres jest zimny; każdy kolejny okres ma przeciwny tryb. |
| `forceCold` | bool; false | Dodaje niewylosowane liczby do części zimnej; bez tej opcji brak ich w histogramie. |

Wymagana jest pełna historia: `len(draws) >= offset + levelStop * packStop`; `1 <= packStart <= packStop`. Każde przekazane losowanie musi być niepuste, zawierać niepowtarzające się liczby w puli. Wynik `{packSize:int, level:int, offset:int, count:int, selectedNumbers:int[]}` zawiera przecięcie masek kolejnych okresów. Granica jest wyznaczana od `ceil(liczba pozycji histogramu * procent / 100)`; remisy nie są rozdzielane, przesuwana jest w dół histogramu, a gdy dojdzie do końca — w górę. Przy `forceCold` wartości o częstości zero pozostają zimne. Silnik wypisuje także diagnostykę przez `Console.WriteLine`. Walidacja silnika może dać `INTERNAL_ERROR` z treścią wyjątku, niekoniecznie `INVALID_PARAMETERS`.

##### `PredictPackReportOptions` i wynik

| Pole | Typ; domyślnie | Znaczenie |
|---|---|---|
| `extendLevelBefore` | int; 2 | Liczba paczek nowszego rozszerzenia, nieujemna, ograniczona przez początek danych. |
| `extendLevelAfter` | int; 2 | Liczba paczek starszego rozszerzenia, nieujemna, ograniczona przez koniec danych. |
| `userHeader` | string; `""` | Tekst przed każdym wynikiem. |
| `userFooter` | string; `""` | Tekst po każdym wyniku. |
| `separatorBefore` | string; `">>>------>"` | Separator przed nowszym rozszerzeniem. |
| `separatorAfter` | string; `"<------<<<"` | Separator przed blokiem analizowanym. |
| `highlightColorHot` | string; `"#FF0000"` | Kolor wiersza gorącego. |
| `highlightColorCold` | string; `"#0000FF"` | Kolor wiersza zimnego. |

Nagłówki, stopki i separatory nie mogą być null. Raport ma `{text: string, highlights: [{line: int, color: string}, ...]}`. `line` liczy się od 0; `Id` wypisany w raporcie jest indeksem w przekazanym `draws`, **nie ID losowania w bazie**. W obrębie każdego bloku wiersze idą od starszego do nowszego. Kolory są walidowane przed generowaniem.

##### `ExpGenOptions`

Argument `options` jest wymaganym obiektem; każde z poniższych pól ma wartość domyślną. Właściwości mają nazwy JSON pokazane w tabeli.

| Pole | Typ; domyślnie | Znaczenie |
|---|---|---|
| `numLWZ` | int; 6 | Liczba liczb w zakładzie, nie rozmiar puli. |
| `numALL` | int; 49 | Rozmiar pełnej puli. |
| `type` | string; `"wykladnicza"` | `pseudolosowa`, `chybiltrafil49`, `rowno`, `wszystkie49`, `liniowa`, `liniowa49`, `wykladnicza`, `wykladnicza49`, `wykl_przemienna`, `wykl_przemienna49`, `wykl_podzial`, `wykl_podzial49`. Sufiks `49` oznacza pełną pulę gry, niezależnie od jej rozmiaru. |
| `selectedNumbers` | int[]; null | Wybrana paczka liczb dla typów bez sufiksu `49`. |
| `paramFromAllSET`, `stringSet` | bool; true, string; `""` | Jeśli nie podano `selectedNumbers`, false wybiera paczkę z tekstu `stringSet`; true — całą pulę. |
| `paramEXP` | double; 1 | Waga `(hits+1)^paramEXP`: ujemny preferuje zimne, dodatni gorące, zero daje równe wagi. `liniowa` dopuszcza -1, 0 lub 1. |
| `paramOffset`, `paramBack` | int; 0, int; 50 | Indeks początku oraz liczba losowań w `draws` dla histogramu. Zakres musi mieścić się w przekazanej historii. |
| `paramTickets` | int; 20 | Liczba unikalnych zakładów. |
| `splitPercent` | double; 50 | Udział gorących w `wykl_przemienna` to procent liczb na zakład; w `wykl_podzial` — procent zakładów. Podział puli według rankingu częstości następuje w połowie; w grupie gorącej używa się wykładnika `paramEXP`, w zimnej `-paramEXP`. |
| `onceProbes`, `mainProbes` | int; 500, int; 50 | Iloczyn to limit kolejnych nieudanych prób wyznaczenia następnego unikalnego zakładu. |
| `draws` | int[][]; `[]` | Historia od najnowszego; wymagana w zakresie używanym przez tryby ważone. |
| `seed` | int/null; null | Opcjonalne ziarno dla powtarzalnego wyniku. |

Pola legacy `numDRW`, `paramHotPercent`, `paramHotTickets`, `paramForceHot` oraz `paramSN...` nie sterują generowaniem zakładów. KLS wywołuj przez `Analysis.SpecNumbers`. Żądanie niemożliwe lub wyczerpanie limitu prób zgłasza błąd zamiast zwracać niepełny wynik. Zakłady są sortowane rosnąco; format tekstowy używa szerokości 2 i pojedynczej spacji jako separatora. Filtrowanie w locie nie jest jeszcze zaimplementowane.

Przykład (Python):

```python
rekordy = appapi.call("Analysis.GetSlice", offset=0, back=100)
draws = [r["numbers"] for r in rekordy]
gra = appapi.call("Game.GetActive")
pula, rozmiar = gra["Nbrs_Pool_1"], gra["Nbrs_Drawn_1"]
kls = appapi.call("Analysis.SpecNumbers", draws=draws, totalNumbers=pula,
                  drawnPerDraw=rozmiar, offset=0, count=len(draws), percentile=50)
zaklady = appapi.call("Analysis.ExpGen", mode="tickets", options={
    "numALL": pula, "numLWZ": rozmiar, "paramBack": len(draws), "draws": draws,
    "paramEXP": -1, "paramTickets": 10})
```

W PHP parametry przekazuje się w tablicy asocjacyjnej: `$appapi->call("Analysis.Gaps", ["draws" => $draws, "totalNumbers" => $pool, "drawnPerDraw" => $size, "offset" => 0, "count" => count($draws)]);`.

### 2.8 Systems — 11 metod

Moduł `Systems` liczy i generuje systemy (pełny, strefowy, składany), zamienia kombinacje na numery (`Rank`) i z powrotem (`Unrank`), przepuszcza zakłady przez aktywne reguły `FilterMHD` oraz liczy histogram rozkładu `Rank` losowań. Te same obliczenia napędzają okna **Baza danych → Histogram Rank…** i **Baza danych → Kalkulator systemów…**.

Zasady wspólne: liczby `BigInteger` (liczności systemów) są zwracane jako `string`, aby nie tracić precyzji; `order` przyjmuje `"lex"` (leksykalny) albo `"colex"` (koleksykalny), a numery `Rank` liczone są od `0`. `Rank`/`Unrank` wymagają `n <= 100`, `k <= 20` i `C(n,k)` mieszczącego się w `long` (np. `C(100,20)` daje błąd). Strefa to obiekt `{pool: int[], pickCount: int}`. Błędne dane: `INVALID_PARAMETERS`.

| Komenda | Parametry | Wynik i działanie |
|---|---|---|
| `Systems.FullSystemCount` | `n: int` **wym.**; `k: int` **wym.** | `string`: `C(n,k)`. Wymagane `1 <= k <= n`. |
| `Systems.ZoneSystemCount` | `zones: Zone[]` **wym.** | `string`: iloczyn `C(len(pool_i), pickCount_i)`. `pickCount = 0` daje czynnik 1; pusta lista daje `"0"`. |
| `Systems.CompoundSystemBreakdown` | `poolSize: int` **wym.**; `playSizes: int[]` **wym.** | `{"k": "liczba zakładów"}` dla Keno / Multi Multi. Duplikaty są usuwane, `k > poolSize` daje `"0"`. |
| `Systems.ExactHitsInFullSystem` | `poolSize: int`, `ticketSize: int`, `hitsInPool: int`, `hitTarget: int` **wym.** | `string`: liczba zakładów systemu pełnego z dokładnie `hitTarget` trafieniami, gdy w puli jest `hitsInPool` trafionych liczb (rozkład hipergeometryczny). |
| `Systems.GenerateFull` | `pool: int[]` **wym.**; `k: int` **wym.**; `maxResults: int = 100000` | `{tickets: int[][], total: string, truncated: bool}`. Zakłady posortowane rosnąco; wynik obcięty do `maxResults` (`truncated=true`). |
| `Systems.GenerateZones` | `zones: Zone[]` **wym.**; `maxResults: int = 100000` | `{tickets, total, truncated}`. Iloczyn kartezjański stref; zakład to złączone liczby wszystkich stref. |
| `Systems.Substitute` | `template: int[][]` **wym.**; `userNumbers: int[]` **wym.**; `oneBasedTemplate: bool = true`; `maxResults: int = 100000` | `{tickets, total, truncated}`. Podstawia liczby użytkownika w miejsce indeksów szablonu (np. z La Jolla); indeks spoza `userNumbers` to błąd. |
| `Systems.Rank` | `ticket: int[]` **wym.**; `n: int` **wym.**; `order: string = "lex"`; `oneBased: bool = true` | `int`: numer kombinacji od `0`. Liczby są sortowane; duplikaty i liczby spoza `1..n` to błąd. |
| `Systems.Unrank` | `rank: int` **wym.**; `n: int` **wym.**; `k: int` **wym.**; `order: string = "lex"`; `oneBased: bool = true` | `int[]`: kombinacja rosnąco. `rank` poza `0..C(n,k)-1` to błąd. |
| `Systems.MhdFilter` | `tickets: int[][]` **wym.**; `gameId: int/null = null` | `{accepted: int[][], rejected: int, rejectedByRule: [{name, count}]}`. Stosuje aktywne reguły tabeli `FilterMHD` (`dokładnie`, `nie więcej`, `nie mniej`; liczby 1..127). Bez `gameId` używa aktywnej gry; gdy jej brak: `NO_ACTIVE_GAME`. |
| `Systems.RankHistogram` | `draws: int[][]` **wym.**; `n: int` **wym.**; `k: int` **wym.**; `order: string = "lex"`; `bucketCount: int = 20` | `{bins: [{rankFrom, rankTo, count, expected}], expectedPerBucket, meanNormalizedRank, chiSquare, degreesOfFreedom, pValue, verdict, drawCount, skippedDraws}`. `rankFrom`/`rankTo` to `string`; `pValue` wg przybliżenia Wilsona–Hilferty'ego; losowania o złej długości lub spoza puli są pomijane (`skippedDraws`). |

```python
print(appapi.call("Systems.FullSystemCount", n=49, k=6))                         # "13983816"
rank = appapi.call("Systems.Rank", ticket=[1, 2, 5], n=5, order="colex")         # 4
print(appapi.call("Systems.Unrank", rank=rank, n=5, k=3, order="colex"))         # [1, 2, 5]
wynik = appapi.call("Systems.GenerateFull", pool=[1, 2, 3, 4, 5], k=3, maxResults=4)
print(wynik["total"], wynik["truncated"], wynik["tickets"])                      # "10" True [[1,2,3], ...]
```

```php
$ile = $appapi->call('Systems.FullSystemCount', ['n' => 49, 'k' => 6]);
$rank = $appapi->call('Systems.Rank', ['ticket' => [1, 2, 5], 'n' => 5, 'order' => 'colex']);
```

## 3. Praktyczne przykłady

Poniższe przykłady uruchamia się **wewnątrz LottoCAD2**, przy wybranej grze i załadowanej historii. Wartości i schemat bazy zależą od instalacji. Nie wpisuj na stałe `d10`: ID dokumentów pochodzi z bieżącej sesji.

### Gra, aktywny zakres i zapis wyniku do nowego dokumentu

```python
import json

gra = appapi.call("Game.GetActive")
zakres = appapi.call("Analysis.GetActiveRange")
rekordy = appapi.call("Analysis.GetSlice", offset=zakres["offset"], back=zakres["back"])
raport = {"gra": gra, "zakres": zakres, "pierwsze_losowania": rekordy[:3]}
doc = appapi.call("Documents.Create", title="Podgląd gry", text=json.dumps(raport, ensure_ascii=False, indent=2))
print("Wynik w dokumencie", doc["id"])
```

```php
$gra = $appapi->call('Game.GetActive');
$zakres = $appapi->call('Analysis.GetActiveRange');
$rekordy = $appapi->call('Analysis.GetSlice', [
	'offset' => $zakres['offset'], 'back' => $zakres['back']
]);
$raport = ['gra' => $gra, 'zakres' => $zakres, 'pierwsze_losowania' => array_slice($rekordy, 0, 3)];
$doc = $appapi->call('Documents.Create', [
	'title' => 'Podgląd gry',
	'text' => json_encode($raport, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
]);
echo 'Wynik w dokumencie ' . $doc['id'] . "\n";
```

### SQLite — odczyt parametryzowany

Przykład korzysta tylko z tabeli i kolumny używanych w `Game.GetActive`; `id` pobiera z aktywnego rekordu, nie zakładając pisowni klucza słownika. Samo zapytanie to:

```sql
SELECT * FROM Games WHERE Id = @id
```

```python
gra = appapi.call("Game.GetActive")
id_gry = next(v for k, v in gra.items() if k.lower() == "id")
wynik = appapi.call("Sql.Query", sql="SELECT * FROM Games WHERE Id = @id", parameters={"id": id_gry}, maxRows=10)
for wiersz in wynik["rows"]:
	print(wiersz)
print("Obcięto:", wynik["truncated"])
liczba = appapi.call("Sql.Scalar", sql="SELECT COUNT(*) FROM Games")
print("Liczba gier:", liczba["value"] if liczba["hasValue"] else "brak wyniku")
```

```php
$gra = $appapi->call('Game.GetActive');
$id = null;
foreach ($gra as $key => $value) {
	if (strtolower($key) === 'id') { $id = $value; break; }
}
if ($id === null) { throw new RuntimeException('Brak kolumny Id gry.'); }
$wynik = $appapi->call('Sql.Query', [
	'sql' => 'SELECT * FROM Games WHERE Id = @id',
	'parameters' => ['id' => $id], 'maxRows' => 10
]);
print_r($wynik['rows']);
$liczba = $appapi->call('Sql.Scalar', ['sql' => 'SELECT COUNT(*) FROM Games']);
echo 'Liczba gier: ' . ($liczba['hasValue'] ? $liczba['value'] : 'brak wyniku') . "\n";
```

### Analiza AMS i kolorowany raport — Python

W przykładzie jawnie ustawiono pulę na podstawie gry. Paczki 3..4 i poziomy 1..2 wymagają co najmniej 8 losowań. Przykład zakłada, że `numbers` zawiera wyłącznie liczby puli głównej; dla gry z pulą dodatkową trzeba najpierw wybrać właściwe liczby. Każde losowanie musi zawierać unikalne liczby z tej puli.

```python
gra = appapi.call("Game.GetActive")
rekordy = appapi.call("Analysis.GetSlice", offset=0, back=100)
if len(rekordy) < 8:
	raise RuntimeError("Potrzeba co najmniej 8 losowań w buforze.")
liczby = [r["numbers"] for r in rekordy]
raport = appapi.call(
	"Analysis.PredictPackReport", draws=liczby,
	analysis={"poolSize": gra["Nbrs_Pool_1"], "level": 1, "levelStop": 2,
			  "offset": 0, "lastColdMode": True, "forceCold": True},
	packStart=3, packStop=4,
	reportOptions={"userHeader": "Raport AMS"})
doc = appapi.call("Documents.Create", title="Raport AMS")
appapi.call("Editor.SetPredictPackReport", report=raport, target=doc["id"])
```

### Parsowanie, wybór i dopisanie — PHP

```php
$pars = $appapi->call('Analysis.ParseTickets', ['text' => "1 2 3\n4 5 6"]);
$doc = $appapi->call('Documents.Create', ['title' => 'Zakłady']);
foreach ($pars['tickets'] as $zaklad) {
	$appapi->call('Editor.AppendLine', ['text' => implode(' ', $zaklad), 'target' => $doc['id']]);
}
if ($appapi->call('UI.Confirm', ['message' => 'Zaznaczyć pierwszy wiersz?'])) {
	$appapi->call('Editor.SelectLine', ['line' => 0, 'target' => $doc['id']]);
}
```

## 4. Ściągawka do promptu AI

Skopiuj i dołącz do opisu zadania:

```text
Napisz skrypt dla LottoCAD2 AppApi. Nie wymyślaj komend. Python: appapi.call("Moduł.Metoda", parametr=wartość). PHP: $appapi->call('Moduł.Metoda', ['parametr' => wartość]). Wyniki to zdekodowany JSON; błędy call: RuntimeError/RuntimeException z kodem w tekście.

Game.GetActive() -> słownik kolumn tabeli Games, m.in. Nbrs_Pool_1.
Analysis.GetActiveRange() -> {offset, back}; Analysis.GetSlice(offset=0, back=100) -> [{id,timeMinutes,numbers}], najnowsze pierwsze. back to liczba wierszy. Do analiz przekazuj [r["numbers"] for r in rekordy], nie same rekordy. Offset w AmsOptions dotyczy przekazanej listy.
Analysis.ParseTickets(text) -> {tickets,statistics}; Analysis.Markov(tickets,poolSize=49,isChronologicalAscending=False); Analysis.Spaces(draws,poolSize=49); Analysis.Indicators(draws,number,poolSize=49,rsiPeriod=14,smaFast=5,smaSlow=20).
Analysis.AmsPredict(draws,options=None,packStart=5,packStop=15): options = {poolSize,level,levelStop,offset,percentHotCold,lastColdMode,forceCold}; wynik [{packSize,level,offset,count,selectedNumbers}]. Wymagana historia offset + levelStop * packStop.
Analysis.PredictPackReport(draws,analysis=None,packStart=5,packStop=15,reportOptions=None) -> {text,highlights:[{line,color}]}; Editor.SetPredictPackReport(report,target) zastępuje zawartość i podświetlenia.
Sql.Query(sql,parameters=None,maxRows=1000) -> {columns,rows,rowCount,truncated}; Sql.Scalar(sql,parameters=None) -> {value,hasValue,type,warning}. SQLite jest tylko do odczytu; wartości w SQL parametryzuj.
Documents.List() -> [{id,title,role,filepath,isDirty}]; Documents.Create(title="Nowy dokument",text="",target=None) -> DTO z id; target to opcjonalnie "master" lub "slave". Editor.GetText(target="source"), Editor.SetText(text,target="source"), Editor.AppendLine(text="",target="source"). Użyj id nowego dokumentu dla wyników; source to dokument skryptu, output nie musi być slave. Linie liczone od 0.
UI.Prompt(message,title="Wprowadź dane",defaultValue=""), UI.Confirm(message,title="Potwierdzenie"), UI.Select(message,options,title="Wybierz opcję",defaultValue=""), UI.SelectDocument(message="Wybierz dokument:",title="Wybór dokumentu").
UI.ShowTable(data,title="Tabela danych",format="objects",stateKey="default") otwiera okno niemodalne; wybór dopisywany jest do select.txt, a nie zwracany skryptowi.
Systems.FullSystemCount(n,k) -> "string"; Systems.ZoneSystemCount(zones) -> "string" (zones=[{pool,pickCount}]); Systems.CompoundSystemBreakdown(poolSize,playSizes) -> {"k":"liczba"}; Systems.ExactHitsInFullSystem(poolSize,ticketSize,hitsInPool,hitTarget) -> "string". Systems.GenerateFull(pool,k,maxResults=100000), Systems.GenerateZones(zones,maxResults=100000), Systems.Substitute(template,userNumbers,oneBasedTemplate=True,maxResults=100000) -> {tickets,total,truncated}. Systems.Rank(ticket,n,order="lex",oneBased=True) -> int od 0; Systems.Unrank(rank,n,k,order="lex",oneBased=True) -> int[]; order to "lex" albo "colex"; n<=100, k<=20. Systems.MhdFilter(tickets,gameId=None) -> {accepted,rejected,rejectedByRule}; Systems.RankHistogram(draws,n,k,order="lex",bucketCount=20) -> {bins,expectedPerBucket,meanNormalizedRank,chiSquare,degreesOfFreedom,pValue,verdict,drawCount,skippedDraws}. Liczności zwracane jako string.
Aktualny katalog: System.Help(format="text"/"md"/"snippet"). Dobierz pulę do gry; sprawdź dostępność danych, nie zakładaj stałego ID dokumentu.
```

## 5. Błędy i uwagi o zgodności

| Kod | Typowe źródło |
|---|---|
| `INVALID_REQUEST` | Brak komendy w żądaniu do dyspozytora. |
| `UNKNOWN_COMMAND` | Komenda niezarejestrowana w katalogu. |
| `INVALID_PARAMETERS` | Brak/zły typ argumentu, nieprawidłowe wartości jawnie walidowane przez AppApi, błędny format pomocy/tryb ExpGen. |
| `DOCUMENT_NOT_FOUND`, `DOCUMENT_DIRTY` | Nieodnaleziony cel lub próba zamknięcia zmienionego dokumentu bez zgody na odrzucenie. |
| `INVALID_LINE`, `INVALID_COLOR`, `BACKGROUND_COLOR_LIMIT` | Błędna linia/kolor lub przekroczona paleta edytora. |
| `NO_ACTIVE_GAME`, `GAME_NOT_FOUND` | Brak aktywnej gry lub jej wiersza w bazie. |
| `SQL_ERROR` | Wyjątek SQLite, również próba niedozwolonego zapisu. |
| `INTERNAL_ERROR` | Inny wyjątek przechwycony przez dyspozytor, np. część wyjątków walidacji helperów AMS. |

Kody pochodzą z bieżącej implementacji, nie stanowią gwarancji kompletnej klasyfikacji wszystkich błędów bibliotek ani serializacji. Kod wyjątku użytkownik otrzymuje w tekście błędu pomocnika, nie w osobnym polu.

Starsze `md\AppApi_Summary.md` nie jest pełną ani aktualną mapą: wymienia nieistniejący moduł `Cache`, `Cache.GetSlice` z `count`, pole `date`/`extra` w rekordzie, tryb ExpGen `weights` i inne niezgodności. Używaj `Analysis.GetSlice` z `back` oraz aktualnych sygnatur powyżej. Nie ma gwarancji, że generowana pomoc `System.Help` opisuje szczegóły DTO i ograniczenia — w razie różnic rozstrzyga kod aktualnie uruchomionej wersji.

Źródła: `AppApi\Modules`, `AppApi\ApiDispatcher.cs`, `AppApi\ApiCatalog.cs`, `AppApi\AppApiPythonHelper.cs`, `AppApi\AppApiPhpHelper.cs`, `AppApi\Documents`, `AppApi\Sql`, `Services\DrawCacheService.cs`, `helpers\LCUtils.cs`, `helpers\NumbersMap.cs`, `helpers\AmsEngine.cs`, `helpers\PredictPackReport.cs`, `helpers\ExpGen.cs`, `Forms\MainForm.cs`. `helpers\AmsEngineNew.cs` jest wyłączony z kompilacji w `LottoCAD.csproj` i nie opisuje aktywnego silnika.

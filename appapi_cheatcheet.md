Zestawienie wszystkich wywołań `appapi.call(...)` występujących w wybranych skryptach wzorcowych, pogrupowane według modułów:

---

### 1. `Game` — Parametry aktywnej gry

* **`Game.GetActive`**
* **Cel:** Pobiera słownik z definicją aktualnie wybranej gry (`ID`, `Game_Code`, `Game_Name`, `Nbrs_Pool_1`, `Nbrs_Drawn_1`, `Ticket_Cols`, `Ticket_Rows`, itp.).
* **Składnia:**
```python
game = appapi.call("Game.GetActive")
pool = game["Nbrs_Pool_1"]
drawn = game["Nbrs_Drawn_1"]

```





---

### 2. `Analysis` — Dane losowań, silniki analityczne i generatory

* **`Analysis.GetActiveRange`**
* **Cel:** Odczytuje bieżący zakres analizy ustawiony na pasku narzędziowym aplikacji (`offset` oraz `back`).
* **Składnia:**
```python
rng = appapi.call("Analysis.GetActiveRange")
offset, back = rng["offset"], rng["back"]

```




* **`Analysis.GetSlice`**
* **Cel:** Pobiera wycinek historii losowań z bufora RAM (indeks `0` = najświeższe losowanie). Zwraca listę słowników zawierających `id`, `timeMinutes` oraz `numbers`.
* **Składnia:**
```python
records = appapi.call("Analysis.GetSlice", offset=0, back=500)
draws = [r["numbers"] for r in records]

```




* **`Analysis.Gaps`**
* **Cel:** Wylicza macierz 2D odstępów (ile losowań temu padła każda liczba z puli).
* **Składnia:**
```python
gaps = appapi.call(
    "Analysis.Gaps",
    draws=draws,
    totalNumbers=pool,
    drawnPerDraw=drawn,
    offset=0,
    count=len(draws)
)

```




* **`Analysis.SpecNumbers`**
* **Cel:** Klasyfikuje liczby z puli na kategorie specjalne (Gorące, Zimne, Spodziewane, Pewne, Ostatnie).
* **Składnia:**
```python
spec = appapi.call(
    "Analysis.SpecNumbers",
    draws=draws,
    totalNumbers=pool,
    drawnPerDraw=drawn,
    offset=0,
    count=len(draws),
    percentile=50
)

```




* **`Analysis.ExpGen`**
* **Cel:** Uruchamia generator wykładniczy zakładów. Obsługuje tryby `"formatted"` (gotowy tekst, domyślny) oraz `"tickets"` (lista tablic liczb).
* **Składnia:**
```python
options = {
    "draws": draws,
    "numALL": pool,
    "numLWZ": 6,
    "paramOffset": 0,
    "paramBack": 50,
    "paramTickets": 10,
    "paramEXP": 1.0
}
tickets = appapi.call("Analysis.ExpGen", options=options, mode="tickets")

```




* **`Analysis.AmsPredict`**
* **Cel:** Wykonuje wielopoziomową predykcję algorytmem AMS dla zadanego zakresu wielkości paczek.
* **Składnia:**
```python
ams = appapi.call(
    "Analysis.AmsPredict",
    draws=draws,
    options={"PoolSize": 80, "Level": 3, "LevelStop": 3, "Offset": 0, "percentHotCold": 30.0, "LastColdMode": True, "ForceCold": True},
    packStart=1,
    packStop=8
)

```




* **`Analysis.PredictPackReport`**
* **Cel:** Generuje gotową strukturę raportu dla predykcji paczek AMS.
* **Składnia:**
```python
report = appapi.call(
    "Analysis.PredictPackReport",
    draws=draws,
    analysis={"poolSize": 80, "level": 3, "levelStop": 3, "offset": 5, "LastColdMode": True},
    packStart=3,
    packStop=8,
    reportOptions={"userHeader": "Raport AMS", "userFooter": "-"}
)

```




* **`Analysis.ParseTickets`**
* **Cel:** Parsuje surowy tekst zawierający zakłady na ustrukturyzowaną postać.
* **Składnia:**
```python
parsed = appapi.call("Analysis.ParseTickets", text=raw_text)

```




* **`Analysis.GetFolders`**
* **Cel:** Zwraca słownik ze ścieżkami roboczymi aplikacji (m.in. `root`).
* **Składnia:**
```python
folders = appapi.call("Analysis.GetFolders")

```




* **`Analysis.ShowGaussFilter`**
* **Cel:** Otwiera okno Filtra Gaussa. Wszystkie parametry opcjonalne – bez nich użyta zostanie aktywna gra i aktywny edytor. Parametry przekazuj płasko (bez obiektu `request`).
* **Składnia:**
```python
res = appapi.call("Analysis.ShowGaussFilter", draws=draw_rows, matrix=matrix_rows, pool=49, modal=False)
# res: {"opened": ..., "source": ..., "drawsCount": ..., "matrixRows": ..., "pool": ..., "modal": ...}

```




* **`Analysis.MultiFilter`**
* **Cel:** Otwiera okno Filtra Gaussa dla własnych statystyk (także zmiennoprzecinkowych) obliczonych w skrypcie.
* **Składnia:**
```python
stats = [{
    "id": "parzyste", "name": "Parzyste", "isBinary": False,
    "drawValues": [...],      # po jednej wartości na losowanie
    "matrixValues": [...],    # po jednej wartości na wiersz matrixRows
    "defaultMin": 0, "defaultMax": 6, "enabled": False,
}]
appapi.call("Analysis.MultiFilter", matrixRows=matrix_rows, stats=stats, pool=49, modal=False)

```




* **`Analysis.ShortSystem`**
* **Cel:** Pobiera system pokryć La Jolla; opcjonalnie podstawia liczby i dopisuje wynik do dokumentu.
* **Składnia:**
```python
res = appapi.call("Analysis.ShortSystem", n=12, k=6, q=3, nums=[...12 liczb...], docId=None)
# res: system, text, numbersValid, validationMessage, docId

```





---

### 3. `Documents` — Zarządzanie kartami edytorów (Master / Slave)

* **`Documents.Create`**
* **Cel:** Tworzy nową kartę dokumentu w panelu `"master"` lub `"slave"` i zwraca jej metadane (w tym `id`).
* **Składnia:**
```python
doc = appapi.call("Documents.Create", title="Wyniki", target="slave", text="")

```




* **`Documents.Resolve`**
* **Cel:** Rozwiązuje identyfikator lub rolę (`"master"`, `"slave"`, konkretne ID) do pełnych metadanych karty (`id`, `title`, `role`).
* **Składnia:**
```python
doc = appapi.call("Documents.Resolve", target="slave")

```




* **`Documents.List`**
* **Cel:** Zwraca listę wszystkich aktualnie otwartych kart dokumentów.
* **Składnia:**
```python
docs = appapi.call("Documents.List")

```




* **`Documents.Close`**
* **Cel:** Zamyka wskazaną kartę dokumentu (opcjonalnie bez pytania o zapis).
* **Składnia:**
```python
appapi.call("Documents.Close", target=doc["id"], discardChanges=True)

```





---

### 4. `Editor` — Operacje na treści i formatowaniu ScintillaNET

* **`Editor.GetText`**
* **Cel:** Odczytuje całą zawartość tekstową ze wskazanego dokumentu.
* **Składnia:**
```python
text = appapi.call("Editor.GetText", target=doc_id)

```




* **`Editor.SetText`**
* **Cel:** Nadpisuje całą zawartość wskazanego dokumentu nowym tekstem. Dokument musi pochodzić z `Documents.Create` – zapis do dokumentu Master lub skryptu (`.py`/`.php`) kończy się błędem `DOCUMENT_WRITE_PROTECTED` (dotyczy też `AppendLine` i `AppendText`).
* **Składnia:**
```python
appapi.call("Editor.SetText", text="Nowa treść", target=doc["id"])

```




* **`Editor.AppendLine`**
* **Cel:** Dopisuje pojedynczą linię na końcu dokumentu (idealne do raportów strumieniowych).
* **Składnia:**
```python
appapi.call("Editor.AppendLine", text="Wiersz raportu", target=doc["id"])

```




* **`Editor.AppendText`**
* **Cel:** Dopisuje dowolny blok tekstu na końcu dokumentu bez wymuszania znaku nowej linii.
* **Składnia:**
```python
appapi.call("Editor.AppendText", text=block_text, target=doc_id)

```




* **`Editor.BackgroundLine`**
* **Cel:** Koloruje tło konkretnego wiersza (indeksowanego od 0) w edytorze Scintilla.
* **Składnia:**
```python
appapi.call("Editor.BackgroundLine", line=0, bkcolor="#FF0000", target=doc_id)

```




* **`Editor.ClearLineBackgrounds`**
* **Cel:** Usuwa wszystkie niestandardowe kolory tła wierszy w edytorze.
* **Składnia:**
```python
appapi.call("Editor.ClearLineBackgrounds", target="slave")

```




* **`Editor.SetPredictPackReport`**
* **Cel:** Wstawia i formatuje w edytorze obiekt raportu wygenerowany przez `Analysis.PredictPackReport`.
* **Składnia:**
```python
appapi.call("Editor.SetPredictPackReport", report=report, target="d1")

```





---

### 5. `UI` — Okna dialogowe i wizualizacje WebView2

* **`UI.ShowTable`**
* **Cel:** Wyświetla interaktywną tabelę HTML/WebView2 z listy słowników (`format="objects"`).
* **Składnia:**
```python
appapi.call(
    "UI.ShowTable",
    data=[{"Pair": "1-2", "Count": 42}],
    title="Najczęstsze pary",
    format="objects"
)

```




* **`UI.ShowGapsTable`**
* **Cel:** Otwiera dedykowane okno WebView2 z wizualizacją macierzy odstępów i zapamiętywaniem stanu widoku (`stateKey`).
* **Składnia:**
```python
appapi.call(
    "UI.ShowGapsTable",
    matrix=view_matrix,
    title="Macierz odstępów",
    cellChars=3,
    zerosOnly=False,
    stateKey="gaps_8"
)

```




* **`UI.SelectDocument`**
* **Cel:** Wyświetla okno wyboru jednej z otwartych kart edytora i zwraca jej `id`.
* **Składnia:**
```python
doc_id = appapi.call("UI.SelectDocument", message="Wybierz dane:", title="Dokument")

```




* **`UI.Select`**
* **Cel:** Wyświetla okno dialogowe z listą opcji do wyboru przez użytkownika.
* **Składnia:**
```python
choice = appapi.call(
    "UI.Select",
    message="Wybierz algorytm:",
    options=["Markov", "AMS Predict", "ExpGen"],
    defaultValue="Markov"
)

```




* **`UI.Confirm`**
* **Cel:** Wyświetla okno potwierdzenia Tak/Nie i zwraca wartość logiczną (`bool`).
* **Składnia:**
```python
ok = appapi.call("UI.Confirm", message="Czy kontynuować obliczenia?")

```





---

### 6. `Sql` — Odczyt z bazy danych SQLite

* **`Sql.Query`**
* **Cel:** Wykonuje zapytanie `SELECT` i zwraca wynik w postaci słownika z kluczem `"rows"` (lista słowników kolumna→wartość).
* **Składnia:**
```python
res = appapi.call("Sql.Query", sql="SELECT ID, Game_Name FROM GAMES ORDER BY ID")
rows = res.get("rows", [])

```




* **`Sql.Scalar`**
* **Cel:** Wykonuje zapytanie zwracające pojedynczą wartość skalarną (`value`, `type`).
* **Składnia:**
```python
res = appapi.call("Sql.Scalar", sql="SELECT COUNT(*) FROM DRAWS_LOTTO")
count = res.get("value")

```





---

### 7. `Systems` — Systemy i numery kombinacji

* **`Systems.FullSystemCount`**
* **Cel:** Liczba zakładów systemu pełnego. Wynik jest tekstem, bo może być bardzo duży.
* **Składnia:**
```python
ile = appapi.call("Systems.FullSystemCount", n=49, k=6)   # "13983816"

```




* **`Systems.ZoneSystemCount`**
* **Cel:** Liczba zakładów systemu strefowego (iloczyn stref).
* **Składnia:**
```python
zones = [{"pool": [1, 2, 3, 4], "pickCount": 2}, {"pool": [10, 11, 12], "pickCount": 1}]
ile = appapi.call("Systems.ZoneSystemCount", zones=zones)   # "18"

```




* **`Systems.CompoundSystemBreakdown`**
* **Cel:** Liczba zakładów dla kilku wariantów skreśleń (Keno / Multi Multi).
* **Składnia:**
```python
warianty = appapi.call("Systems.CompoundSystemBreakdown", poolSize=12, playSizes=[8, 9, 10])

```




* **`Systems.ExactHitsInFullSystem`**
* **Cel:** Ile zakładów systemu pełnego ma dokładnie podaną liczbę trafień.
* **Składnia:**
```python
ile = appapi.call("Systems.ExactHitsInFullSystem", poolSize=10, ticketSize=6, hitsInPool=6, hitTarget=4)   # "90"

```




* **`Systems.GenerateFull`**
* **Cel:** Rozpisuje system pełny; `truncated` mówi, czy wynik obcięto do `maxResults`. System strefowy rozpisuje `Systems.GenerateZones` z parametrem `zones`.
* **Składnia:**
```python
wynik = appapi.call("Systems.GenerateFull", pool=[3, 7, 12, 18, 25], k=3, maxResults=100000)
zaklady = wynik["tickets"]

```




* **`Systems.Substitute`**
* **Cel:** Podstawia własne liczby w miejsce indeksów szablonu, np. systemu La Jolla.
* **Składnia:**
```python
wynik = appapi.call("Systems.Substitute", template=[[1, 2, 3], [1, 2, 4]], userNumbers=[5, 11, 23, 40])

```




* **`Systems.Rank`**
* **Cel:** Zamienia kombinację na jej numer (od 0). Odwrotnie działa `Systems.Unrank`.
* **Składnia:**
```python
rank = appapi.call("Systems.Rank", ticket=[1, 2, 5], n=5, order="colex")        # 4
liczby = appapi.call("Systems.Unrank", rank=rank, n=5, k=3, order="colex")   # [1, 2, 5]

```




* **`Systems.MhdFilter`**
* **Cel:** Przepuszcza zakłady przez aktywne reguły filtrów MultiTwardych gry.
* **Składnia:**
```python
wynik = appapi.call("Systems.MhdFilter", tickets=zaklady)
print(len(wynik["accepted"]), wynik["rejected"])

```




* **`Systems.RankHistogram`**
* **Cel:** Rozkład numerów Rank podanych losowań z testem równomierności.
* **Składnia:**
```python
h = appapi.call("Systems.RankHistogram", draws=draws, n=pool, k=drawn, bucketCount=20)
print(h["verdict"], h["pValue"])

```

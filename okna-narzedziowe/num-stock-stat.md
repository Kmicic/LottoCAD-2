# Statystyka Stock (wskaźniki giełdowe liczb)

[← Okna narzędziowe](README.md)

## Przeznaczenie

Modalne okno analizy historycznej pojedynczych liczb puli aktywnej gry z użyciem wskaźników znanych z analizy giełdowej (SMA, EMA, MACD, RSI, odchylenie standardowe, Bollinger %B, ROC) liczonych z sygnałów typu częstość krocząca, odstęp, odstęp/średnia i impuls. Strona zaznacza w nagłówku, że to analiza historyczna, a nie prognoza prawdopodobieństwa. Wybrany zestaw liczb można wysłać do LottoCAD2, gdzie trafia do dokumentu `select.txt`.

## Jak otworzyć

Menu **Raporty → Statystyka Stock** (`MainForm.ShowNumStockStatWindow`). Tytuł okna w kodzie: „Statystyka tock” (dosłownie, prawdopodobnie literówka). Wymagania sprawdzane przed otwarciem:
- wybrana aktywna gra („Najpierw wybierz aktywną grę.”),
- niepusty bufor losowań aktywnej gry,
- pula 1…1000 i poprawna liczba losowanych liczb,
- każde losowanie ma komplet liczb i poprawne, niepowtarzające się liczby głównej puli.

Przekazywana jest cała historia z bufora (od najnowszego losowania): tylko liczby głównej puli i identyfikator losowania. Okno jest modalne (`ShowDialog`) i nie podąża za zakresem offset/back okna głównego.

Strona `%APPDATA%\LottoCAD2\html\num_stock_stat\index.html` jest kopiowana przez instalator (źródło: `WebAssets\html\num_stock_stat`; testy: `Tests\NumStockStatTests.js`). Brak pliku → komunikat błędu i zamknięcie okna. Strona jest serwowana pod `https://app.local/num_stock_stat/index.html`.

## Funkcje i opcje

Opis na podstawie lokalnej strony `index.html`:

- **Dane wejściowe JSON** (sekcja zwijana): pole tekstowe JSON (tablica losowań albo obiekt `{"draws":[…],"poolSize":49,"isNewestFirst":true}`), **Pula dla tablicy** (domyślnie 49), **Porządek dla tablicy** (najnowsze→najstarsze / najstarsze→najnowsze), **Wczytaj JSON**, **Plik JSON**. Służy do ręcznego wczytania danych; w LottoCAD2 historię przekazuje program.
- **Parametry analizy**: Ostatnie K (20), Okno częstości W (6), Sygnał (*Częstość krocząca*, *Odstęp*, *Odstęp / średnia*, *Impuls: Δ częstości*), Wskaźnik (*SMA*, *EMA*, *MACD*, *RSI*, *StdDev*, *Bollinger %B*, *ROC %*, *Sam sygnał*), Okres (5), MACD szybki (12), MACD wolny (26), MACD sygnał (9), Bollinger mnożnik (2), przycisk **Przelicz**.
- **Sortowanie i filtry**: Sortuj według (*Numer*, *Zmienność*, *Bieżący wskaźnik*, *Bieżący sygnał*, *Ostatnia zmiana*, *Trafienia w K*, *Odstęp*), Kierunek (rosnąco/malejąco), Min./Maks. zmienność, Min./Maks. wskaźnik, Wyróżnij zmienność (*Brak*/*Najwyższa*/*Najniższa*), Ile wyróżnić (5), **Zastosuj**.
- **Wybrany zestaw**: podgląd wybranych liczb, Docelowa liczba (6), **Losuj brakujące** (dolosowuje liczby do wskazanej liczby docelowej (generator kryptograficzny strony)), **Wyczyść**, **Wyślij do LottoCAD2**, **Kopiuj zestaw** (do schowka, liczby rozdzielone spacją).
- **Macierz ostatnich losowań i stan przed kolejnym**: tabela liczb × losowań (kolumny od najnowszego do najstarszego), trafienia oznaczone obramowaniem, podpowiedź pokazuje stan przed trafieniem.
- Sekcja **Definicje i komunikacja** z opisem sposobu liczenia wskaźników.

Stan formularza (wszystkie pola parametrów, sortowania i filtrów oraz zaznaczone liczby) i rozmiar/pozycja/maksymalizacja okna są zapisywane przy zamknięciu osobno dla każdej gry (`AppSettings.NumStockStatStateJson`, klucz = ID gry).

Po wysłaniu zestawu liczby (każda 1…pula, bez powtórzeń, co najmniej jedna) są dopisywane jako wiersz do dokumentu `select.txt` (liczby sformatowane do dwóch znaków, rozdzielone spacją); zapis dokumentu trzeba wykonać ręcznie. Gdy otwartych jest kilka dokumentów o tej nazwie, zgłaszany jest błąd. Zamknięcie okna jest blokowane do czasu załadowania historii.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm opisuje [strona zbiorcza](README.md). Pliki: C# – `Forms\NumStockStatWindow.cs` (`HandleMessageAsync`, `OnClosing`), HTML – `WebAssets\html\num_stock_stat\index.html`. Strona nie korzysta ze wspólnego `webview-bridge.js`; ma własną implementację kopert (timeout 30 s po stronie JS).

| Kierunek | action | Payload | Odpowiedź |
|---|---|---|---|
| JS→C# | `form_ready` | `schemaVersion` = 1 | `{}`; po niej C# wysyła `load_configuration`. Błąd przy innej wersji lub ponownej inicjalizacji |
| C#→JS | `load_configuration` | `state` (zapisany stan lub `{}`), `data`: `draws` (`[{id, numbers[]}]`), `poolSize`, `isNewestFirst` (= true) | `{}` |
| JS→C# | `select_numbers` | `numbers` (int[]), opcjonalnie `state` | `{}`; błąd, gdy formularz nie jest gotowy, lista pusta, liczby spoza puli lub powtórzone |
| C#→JS | `get_state` | `{}` – wysyłane przy zamykaniu okna | `{ "state": { "fields": {…}, "selectedNumbers": [..] } }` |
| C#→JS | `set_data`, `restore_state` | – | obsługiwane przez stronę, ale w `NumStockStatWindow.cs` nie są wysyłane |

Przykład – inicjalizacja (C#, `NumStockStatWindow.cs`):

```csharp
await _dispatcher!.SendAsync("load_configuration", new {
    state = _saved["state"] ?? new JsonObject(),
    data = new { draws = _draws, poolSize = _poolSize, isNewestFirst = true } });
```

Przykład – wysyłka zestawu (JS):

```js
await send('select_numbers', { numbers: [...selected].sort((a,b)=>a-b), state: state() });
```

Kształt `draws` w żądaniu: `{"id": 123, "numbers": [5, 12, 23, 31, 40, 47]}`.

## Zrzuty ekranu

![📷 Co pokazać: całe okno po otwarciu dla wybranej gry – sekcje parametrów analizy, sortowania i filtrów oraz macierz ...](../website/assets/screens/num-stock-stat-l66.png)

![📷 Co pokazać: macierz z oznaczonymi trafieniami, wyróżnioną zmiennością (np. „Najwyższa”, top 5) i podpowiedzią po n...](../website/assets/screens/num-stock-stat-l68.png)

![📷 Co pokazać: sekcja „Wybrany zestaw” z kilkoma zaznaczonymi liczbami i komunikatem „Host przyjął zestaw.”, a obok e...](../website/assets/screens/num-stock-stat-l70.png)

![Statystyka Stock: parametry analizy, wybrany zestaw i macierz ostatnich losowań](../website/assets/screens/num-stock-stat-1.png)

## Uwagi / czego nie ustalono

- Strony `index.html` nie ma w repozytorium; opis UI pochodzi z lokalnej kopii w `%APPDATA%\num_stock_stat` i może różnić się na innych instalacjach.
- Nazwa w menu to „Statystyka Stock”, a w tytule okna „Statystyka tock” – nie wiadomo, która jest docelowa.
- Dokładne wzory wskaźników opisuje sekcja „Definicje i komunikacja” strony; tu ich nie powielano.

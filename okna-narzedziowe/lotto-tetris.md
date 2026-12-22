# LottoTetris – generator liczb

[← Okna narzędziowe](README.md)

## Przeznaczenie

Modalne okno z grą w stylu Tetrisa, w której klocki zawierają losowe liczby z puli aktywnej gry. Pełny wiersz planszy bez powtórzeń liczb staje się zakładem trafiającym do „koszyka”. Zawartość koszyka jest wstawiana do aktywnego edytora LottoCAD2 jako wiersze liczb.

## Jak otworzyć

Menu **Generatory → Generator liczb Tetris...** (`MainForm.ShowTetrisGenerator`). Warunki (z kodu):
- wybrana aktywna gra – inaczej komunikat „Najpierw wybierz grę z selektora!”,
- otwarty aktywny edytor – inaczej „Otwórz lub utwórz dokument w edytorze, do którego mają trafić zakłady.”.

Okno otrzymuje nazwę gry, wielkość puli (`NbrsPool1`) i liczbę losowanych liczb (`NbrsDrawn1`). Tytuł okna: „LottoTetris - Wybór liczb dla: <nazwa gry>”. Po zamknięciu z wynikiem OK niepusty tekst zakładów jest wstawiany do aktywnego dokumentu (`InsertTextIntoEditor`).

Strona musi istnieć w `%APPDATA%\LottoCAD2\html\lotto_tetris\index.html` (źródło w repozytorium: `Api\WebViewPages\lotto_tetris.html`, kopiowane ręcznie według `Api\WebViewPages\README.md`); jeśli brak pliku, wyświetlany jest błąd i okno się zamyka. W odróżnieniu od innych okien strona jest ładowana bezpośrednio z adresu `file:///`, a zaufanym URI dispatchera jest ten adres. Mostek `webview-bridge.js` jest dołączany ze ścieżki względnej `../webview-bridge.js`.

## Funkcje i opcje

- **Gra** (lista): *Lotto (6 z 49)*, *Mini Lotto (5 z 42)*, *Eurojackpot (5 z 50)*, *Multi-Multi (10 z 80)*, *Własne parametry...* (w kodzie 6 z 49). Zmiana wybiera ustawienia i restartuje grę. Po otwarciu z LottoCAD2 parametry (nazwa, liczba kolumn, pula) są jednak nadpisywane wartościami aktywnej gry, a lista nie zmienia wyświetlanej pozycji.
- **Plansza** 18 wierszy; szerokość = liczba losowanych liczb gry. Każda komórka klocka ma losową liczbę z zakresu 1…pula.
- **Następny** – podgląd kolejnego klocka.
- Liczniki: **Wyczyszczone linie**, **Poprawne zestawy**, **Odrzucone (duplikaty)**.
- Pełny wiersz: bez powtórzeń → liczby sortowane rosnąco i dodawane do koszyka jako „Zakład #n”; z powtórzeniami → wiersz odrzucony z komunikatem o duplikatach.
- Przyciski pod planszą: **Start / Pauza (P)** (etykieta zmienia się na „Pauza (P)”/„Wznów (P)”), **Nowa gra**. Nakładka „PAUZA” / „GAME OVER” z przyciskiem „Kontynuuj” / „Zagraj ponownie”.
- Klawisze: ← / → ruch, ↑ lub W obrót, ↓ miękki opad, Spacja twardy zrzut, P pauza (zgodnie z panelem pomocy w oknie).
- **Koszyk zakładów**: lista zakładów, przycisk **Wyczyść**, komunikat bieżący.
- **Cel wysyłki zakładów** – lista: Nowy w Slave (`new_slave`), Nowy w Master (`new_master`), Dopisz w aktywnym w Slave (`append_slave`, domyślnie w kodzie C#), Dopisz w aktywnym w Master (`append_master`). Wybrany cel wraca do programu razem z koszykiem; zakłady są zapisywane kolumnowo w formacie `%2d` (wg podsumowania z 2026-12-14).
- **Zakończ i wstaw do edytora** – wysyła koszyk do LottoCAD2 (pusty koszyk: „Koszyk jest pusty! Ułóż poprawny wiersz.”). Po przyjęciu przez program okno zamyka się samo. W zwykłej przeglądarce (bez WebView2) zakłady są kopiowane do schowka.

Okno ma menu kontekstowe wyłączone, pasek statusu ukryty i włączone powiększanie (zoom).

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm opisuje [strona zbiorcza](README.md). Pliki: C# – `Forms\LottoTetrisModalForm.cs`, HTML – `Api\WebViewPages\lotto_tetris.html`.

| Kierunek | action | Payload | Odpowiedź |
|---|---|---|---|
| C#→JS | `set_game_parameters` | `gameName`, `cols` (liczba losowanych), `maxPool` (pula) | `{}` – wysyłane po `DOMContentLoaded`; strona restartuje grę z tymi parametrami |
| JS→C# | `insertLottoBets` | `game`, `count`, `text` (wiersze liczb rozdzielone spacjami i `\n`), `bets` (tablica tablic) | `{}`; zapisuje `text` jako `ResultBetsText`, ustawia `DialogResult.OK` i zamyka okno |
| JS→C# | `insertBets` | `text` lub `betsFormatted` | j.w. (C# akceptuje obie nazwy akcji; strona używa `insertLottoBets`) |

Inna akcja → błąd „Nieznana akcja”. Brak pola `text`/`betsFormatted` → „Brak zakładów w wiadomości.”.

Przykład – wysłanie koszyka (JS, `lotto_tetris.html`):

```js
sendMessageToHost("insertLottoBets", {
  game: currentConfig.name,
  count: collectedBets.length,
  text: formattedLines,
  bets: collectedBets
});
```

Przykład – parametry gry (C#, `LottoTetrisModalForm.cs`):

```csharp
await _dispatcher.SendAsync("set_game_parameters", new { gameName = _gameName, cols = _nbrsDrawn, maxPool = _nbrsPool });
```

## Zrzuty ekranu

![📷 Co pokazać: całe okno w trakcie gry – plansza z klockami z liczbami, panel „Następny”, liczniki i pusty koszyk.](../website/assets/screens/lotto-tetris-l64.png)

![📷 Co pokazać: koszyk z kilkoma zdobytymi zakładami oraz komunikat o odrzuconym wierszu z duplikatami.](../website/assets/screens/lotto-tetris-l66.png)

![📷 Co pokazać: aktywny edytor z wierszami wstawionymi po kliknięciu „Zakończ i wstaw do edytora”.](../website/assets/screens/lotto-tetris-l68.png)

## Uwagi / czego nie ustalono

- Lista „Gra” nie odzwierciedla parametrów przekazanych przez `set_game_parameters`; wyświetlana pozycja może się różnić od faktycznej gry.
- Sposób działania `InsertTextIntoEditor` (np. miejsce wstawienia w dokumencie) nie był analizowany.

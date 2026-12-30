# Wybór gry LottoCAD2 (Menedżer gier)

[← Okna narzędziowe](README.md)

## Przeznaczenie

Okno modalne, w którym użytkownik wybiera aktywną grę (system liczbowy) dla programu oraz decyduje, które gry są „aktywne” (uwzględniane m.in. przy poleceniu *Uaktualnij losowania*). Lista gier pochodzi z bazy danych (`GameManagerService.LoadGames()`).

## Jak otworzyć

Menu **Plik → Menedżer gier → Wybierz grę LottoCAD#...** (`MainForm.ShowGameSelectorWindow()`). Okno otwiera się jako `ShowDialog`; po wyborze gry (wynik `DialogResult.OK`) program ustawia ją jako aktywną (`TryLoadActiveGame` + `SetActiveGame`). Jeśli nie uda się pobrać szczegółów gry z bazy, wyświetlany jest komunikat „Nie udało się pobrać szczegółów wybranej gry z bazy danych.”.

Dodatkowo menu **Menedżer gier → Przeładuj dane bieżącej gry** (`MainForm.ReloadActiveGameData()`) odświeża bez okna wyboru dane aktywnej gry: bufor losowań, zakresy analizy, układ kuponu; pozycja losowania zostaje zachowana.

Okno ma tytuł „Wybór gry LottoCAD2”, rozmiar 85% okna głównego, bez przycisków minimalizacji i maksymalizacji, nie pojawia się na pasku zadań.

## Funkcje i opcje

Nagłówek strony: **Wybierz Grę** z podpisem „Zaznacz gry do aktualizacji, a następnie aktywuj wybraną grę.”

Siatka kafelków – jeden kafelek na grę. Każdy kafelek zawiera:

- **awatar** – dwuznakowy kod i kolor zależne od nazwy gry (np. `LO` dla LOTTO, `L+` dla Lotto Plus, `EJ` dla EuroJackpot, `MM`/`M2`/`M4` dla Multi Multi, `KN` dla Keno; dla pozostałych – dwie pierwsze litery nazwy, kolor domyślny);
- **nazwę gry** oraz linię opisu w formacie `ID: <id> · <wylosowane>/<pula>[ + <wyl2>/<pula2>][ + BB] · kraj: brak danych` (przy braku danych o puli: „brak danych”);
- pole wyboru **Aktywna** – domyślnie zaznaczone, jeśli gra jest na liście włączonych (`AppSettings.EnabledGameIds`; gdy lista ma wartość `null`, aktywne są wszystkie gry). Zmiana jest zapisywana od razu w ustawieniach aplikacji. Wyłączona gra jest wyszarzona;
- przycisk **Aktywuj** – wybiera grę i zamyka okno. Jest nieaktywny, gdy gra jest wyłączona lub trwa operacja.

Zapis ustawień nie powiódł się → stan pola wyboru jest cofany, a użytkownik widzi komunikat błędu (`alert`).

Gdy strona zostanie otwarta bez WebView2 (np. w zwykłej przeglądarce), pokazuje wbudowaną listę zapasową gier (`fallbackGames`) i wypisuje wybór do konsoli.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Ogólny mechanizm (koperta JSON, `messageId`, sufiks `_RESPONSE`, zaufany URI) opisuje [README.md](README.md). Strona jest ładowana z wirtualnego hosta `https://app.local/select_page/Index.html` (mapowanie na folder `%APPDATA%\LottoCAD2\html`).

| Kierunek | `action` | `payload` | Odpowiedź |
|---|---|---|---|
| C#→JS | `load_games` | `{ games: [ { Id, Game_Name, Pool1, Drawn1, Pool2, Drawn2, Bonus, Enabled } ] }` – wysyłane po załadowaniu strony (`NavigationCompleted`) | JS nie zwraca danych (pusty obiekt); przy niepoprawnym payloadzie zwraca błąd „Nieprawidłowa wiadomość selektora gier.” |
| JS→C# | `setGameEnabled` | `{ id: number, enabled: boolean }` | `{}`; błąd np. „Nieznana gra.” lub błąd zapisu ustawień |
| JS→C# | `selectGame` | `{ id: number }` (stary `index.html` wysyła dodatkowo `name`, C# go ignoruje) | `{}`, a następnie okno zamyka się z wynikiem OK. Błąd: „Gra jest wyłączona w menedżerze gier.” lub „Nieznana gra.” |

Przykład – ładowanie listy gier (C# → JS, `GameSelectorWindow.OnNavigationCompleted`):

```json
{
  "messageId": "…",
  "action": "load_games",
  "payload": {
    "games": [
      { "Id": 2, "Game_Name": "LOTTO", "Pool1": 49, "Drawn1": 6, "Pool2": 0, "Drawn2": 0, "Bonus": 0, "Enabled": true }
    ]
  },
  "status": "SUCCESS"
}
```

Przykład – aktywacja gry (JS → C#, `WebAssets\html\select_page\game-manager.js`):

```js
await sendMessageToHost('setGameEnabled', { id: game.Id, enabled: next });
await sendMessageToHost('selectGame', { id: game.Id });
```

Pliki źródłowe: `Forms\GameSelectorWindow.cs`, `WebAssets\html\select_page\index.html` (siatka, `onTileClick`) oraz `WebAssets\html\select_page\game-manager.js` (nadpisuje `renderGames`; dodaje pole „Aktywna” i przycisk „Aktywuj”), `WebAssets\html\webview-bridge.js`.

## Zrzuty ekranu

![📷 Co pokazać: całe okno „Wybór gry LottoCAD2” z siatką kafelków – awatary, nazwy, linia `ID · format · kraj`, pole „...](../website/assets/screens/game-selector-l66.png)

![📷 Co pokazać: kafelek wyłączonej gry (odznaczone „Aktywna”, kafelek wyszarzony, przycisk „Aktywuj” nieaktywny) obok ...](../website/assets/screens/game-selector-l68.png)

![📷 Co pokazać: menu **Plik → Menedżer gier** z rozwiniętą pozycją „Wybierz grę LottoCAD#...”.](../website/assets/screens/game-selector-l70.png)

## Uwagi / czego nie ustalono

- Klasa `GameSelectorBridge` (`Forms\GameSelectorBridge.cs`, obiekt COM z metodą `SelectGame(int id, string name)`) istnieje, ale w kodzie nie znaleziono jej rejestracji w WebView2 (brak `AddHostObjectToScript`) ani użycia w HTML – jest to pozostałość starszego mechanizmu; obecnie działa wyłącznie komunikacja przez `selectGame`.
- W linii opisu kafelka zawsze pojawia się „kraj: brak danych” – strona nie dostaje informacji o kraju.
- W katalogu `select_page` leżą też `index1.html` (kopie robocze); okno ładuje `Index.html`.

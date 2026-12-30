# Okna narzędziowe HTML/JavaScript w LottoCAD2

Część okien LottoCAD2 to formularze WinForms, w których wnętrze jest stroną HTML/JavaScript osadzoną w kontrolce WebView2. Strona (JavaScript) i program (C#) wymieniają komunikaty JSON. Poniżej opisano wspólny mechanizm oraz każde okno osobno.

## Lista okien

| Okno | Strona | Krótko |
|---|---|---|
| Wybór gry | [game-selector.md](game-selector.md) | kafelki gier, aktywacja gry |
| Generator kombinacji | [combination-generator.md](combination-generator.md) | generowanie zakładów z paczki liczb i historii |
| Filtry MultiTwarde (MHD) | [filter-mhd.md](filter-mhd.md) | edytor reguł filtrów z podglądem |
| Filtr Gaussa | [gaussian-filter.md](gaussian-filter.md) | stos filtrów statystycznych, histogram |
| Prognozy | [forecast.md](forecast.md) | parametry raportów gorące/zimne |
| Macierz odstępów | [gaps-table.md](gaps-table.md) | macierz odstępów, wysyłanie zaznaczeń |
| Uniwersalna tabela JSON | [json-table.md](json-table.md) | tabela z `UI.ShowTable` |
| Spectrum liczb | [spectrum.md](spectrum.md) | analiza G/Z liczb puli |
| Statystyka Stock | [num-stock-stat.md](num-stock-stat.md) | wskaźniki giełdowe dla liczb |
| Baza pokryć La Jolla | [layolla.md](layolla.md) | wyszukiwanie pokryć C(n,k,q) |
| Generator pokryć | [cover-generator.md](cover-generator.md) | własne systemy skrócone i sprawdzanie gwarancji |
| Kalkulator systemów | [system-calculator.md](system-calculator.md) | liczba zakładów, koszt, rozpisanie systemu, zakres Rank |
| Histogram Rank | [rank-histogram.md](rank-histogram.md) | rozkład numerów kombinacji w historii losowań |
| Wyszukiwanie i zamiana | [search.md](search.md) | Znajdź/Zamień i RegEx w edytorze |
| Eksplorator plików | [explorer.md](explorer.md) | panel katalogów i plików |
| LottoTetris | [lotto-tetris.md](lotto-tetris.md) | gra generująca zakłady |
| Projektant kuponów (BetSlip) | [bet-slip.md](bet-slip.md) | układ kuponu, druk, PDF |
| Drukowanie kuponów | [print-config.md](print-config.md) | panel ustawień wydruku |
| Snippet Hub | [snippet-hub.md](snippet-hub.md) | zasobnik fragmentów kodu |
| Asystent AI | [llm-assistant.md](llm-assistant.md) | generowanie i poprawianie skryptów |
| Bet Poligon | [bet-poligon.md](bet-poligon.md) | wirtualna kolektura i rozliczanie kuponów |
| Kalkulator Gry Progresywnej | [progression-calc.md](progression-calc.md) | mnożniki stawki w progresji |

## Wspólne cechy okien

- **Położenie, rozmiar i powiększenie** (Ctrl + kółko myszy, 50–250%) są zapamiętywane osobno dla każdej gry. Gdy zapisane miejsce leży poza ekranem, np. po odłączeniu drugiego monitora, okno otwiera się w domyślnym położeniu.
- **Język**: okna są dostępne po polsku i po angielsku. Zmienisz go w **Widok → Opcje programu... → Język interfejsu**; działa po ponownym uruchomieniu programu. Liczby, daty i dane w skryptach nie zmieniają formatu, a stany liczb w danych pozostają oznaczone G/Z.

## Jak działa komunikacja HTML/JavaScript ↔ LottoCAD2

Źródła: `Api/WebViewDispatcher.cs`, `Api/AppApiMessage.cs`, `Api/WebViewPages/webview-bridge.js`.

1. Program tworzy WebView2, mapuje folder `%APPDATA%\LottoCAD2\html` na wirtualny host (np. `https://app.local/...`) i ładuje stronę okna.
2. `WebViewDispatcher` przyjmuje wiadomości tylko z zaufanego adresu strony; wiadomości z innego źródła są odrzucane, a nawigacja do innego adresu jest blokowana.
3. Strona korzysta z mostka `webview-bridge.js`, który udostępnia `window.sendMessageToHost(action, payload)` (zwraca `Promise`) oraz `window.setWebViewMessageRouter(handler)` do obsługi żądań wysyłanych przez program.

### Format wiadomości

```json
{
  "messageId": "b1d6a3c0-…",
  "action": "form_ready",
  "payload": { "schemaVersion": 1 },
  "status": "SUCCESS",
  "errorMessage": null
}
```

- `payload` musi być obiektem JSON, `status` to `SUCCESS` lub `ERROR`.
- Odpowiedź ma ten sam `messageId` i `action` z dopiskiem `_RESPONSE` (np. `form_ready_RESPONSE`). Błąd zwraca się ze `status: "ERROR"` i `errorMessage`.
- Komunikaty mogą iść w obu kierunkach: JS → C# (`window.sendMessageToHost`) oraz C# → JS (`WebViewDispatcher.SendAsync`, obsługa w routerze strony).
- Limity oczekiwania na odpowiedź: 30 s po stronie C#, 600 s po stronie JS.

### Przykład z JavaScript

```js
const odp = await window.sendMessageToHost("select_numbers", { numbers: [3, 7, 21] });
```

```js
window.setWebViewMessageRouter(async message => {
  if (message.action === "load_configuration") { /* zastosuj message.payload */ return {}; }
  if (message.action === "get_state") return { state: zbierzStan() };
  throw new Error("Nieznana akcja: " + message.action);
});
```

### Typowy przebieg (wzorzec spotykany w wielu oknach)

1. Strona po załadowaniu wysyła `form_ready` (często z `schemaVersion`).
2. Program odpowiada przez żądanie `load_configuration` z danymi i zapisanym stanem.
3. Użytkownik pracuje; strona wysyła akcje okna (np. `select_numbers`).
4. Przy zamknięciu program prosi o `get_state` i zapisuje stan okna w ustawieniach.

Nazwy akcji różnią się między oknami – szczegóły są na stronach poszczególnych okien.

![📷 Co pokazać: dowolne okno narzędziowe (np. Macierz odstępów) otwarte w programie, z podpisem, że wnętrze to strona ...](../website/assets/screens/readme-l74.png)

## Uwagi

- Strony HTML są wczytywane z `%APPDATA%\LottoCAD2\html`. Instalator kopiuje je tam i aktualizuje razem z programem. Źródła są w repozytorium programu w `WebAssets\html`; zmiany robione bezpośrednio w `%APPDATA%` zostaną nadpisane.
- Opisy powstały na podstawie kodu LottoCAD2; informacje, których nie dało się potwierdzić, są zebrane w sekcjach „Uwagi” poszczególnych stron.

# Filtr Gaussa

[← Okna narzędziowe](README.md)

## Przeznaczenie

Stos filtrów statystycznych matrycy zakładów. Dla wybranej cechy (np. suma liczb) okno pokazuje histogram rozkładu z ostatnich losowań i krzywą Gaussa, a użytkownik wyznacza dopuszczalny zakres [Od..Do]. Włączone filtry tworzą stos; **Wykonaj filtrację stosu** wstawia zakłady spełniające wszystkie filtry do edytora.

## Jak otworzyć

Menu **Filtry → Filtr Gaussa** (`MainForm.ShowGaussianFilter()`). Okno jest modalne (`ShowDialog`), tytuł „Filtr Gaussa”, rozmiar 1100 × 850 (min. 700 × 550).
Wymagane są: aktywna gra oraz aktywny edytor z matrycą zakładów (wiersze liczb rozdzielane spacją, tabulatorem, przecinkiem lub średnikiem). Dane wejściowe: do 1001 najnowszych losowań z bufora (tylko liczby główne) oraz matryca z edytora; pula = `NbrsPool1` gry. Braki są zgłaszane jako błąd w oknie.

## Funkcje i opcje

- **Filtr** – lista cech. Dostępne (`StatFilterRegistry`): Liczba parzystych (`even_count`, domyślnie wybrana), Liczba wysokich (`high_count`), Liczba pierwszych (`prime_count`), Suma liczb (`sum`), Rozstęp (`span`), Liczba kolejnych par (`consecutive_pairs`), Powtórzone z ostatniego losowania (`repeated_prev`).
- **Włącz ten filtr w stosie** – checkbox; domyślnie wyłączony.
- **μ ± 1σ**, **μ ± 2σ** – ustawiają zakres wokół średniej.
- **Aktywne filtry** – „pigułki” `Nazwa [min..max]`; klik nazwy edytuje filtr, **×** wyłącza go.
- **Wykres** (canvas): słupki histogramu (zakres w kolorze niebieskim), krzywa Gaussa, zielone pole zakresu. Uchwyty lewej/prawej krawędzi można przeciągać, przeciągnięcie wnętrza przesuwa cały zakres, kółko myszy rozszerza/zwęża zakres.
- Karty: zakres i parametry (μ, σ), losowania w zakresie (dla projekcji: „Ważona projekcja w zakresie”, tryb Direct / próbkowanie / hipergeometryczna), pole pod krzywą Gaussa (teoria), redukcja matrycy „wejście → po wcześniejszych → po bieżącym” (⏳ gdy podgląd nieaktualny).
- **Od / Do** – pola liczbowe zakresu.
- **Cel** – `new_slave` (Nowy Slave, domyślnie), `active_slave`, `new_master`, `active_master`.
- **Wykonaj filtrację stosu** – wstawia wynik; komunikat „Wstawiono N zakładów. Zapisz dokument ręcznie.” lub informacja, że żaden zakład nie spełnia stosu (edytor bez zmian). Dla celów „new_*” powstaje dokument „Filtr Gaussa”; wiersze są zapisywane z liczbami dopełnionymi do 2 znaków.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm wiadomości: patrz [README.md](README.md). Pliki: `Forms\GaussianFilterWindow.cs`, `helpers\GaussianFilterSession.cs`, `helpers\StatFilterRegistry.cs`; HTML `AppData\html\gaussian_filter\index.html` i `gaussian_filter.js` (zasoby osadzone `LottoCAD.GaussianFilter.html/.js` kopiowane do `%APPDATA%\LottoCAD2\html\gaussian_filter\`, jeśli brak plików). Wszystkie akcje to JS → C#; C# nie wysyła własnych żądań. Obsługa jest szeregowana (semafor).

| `action` | `payload` | Odpowiedź |
|---|---|---|
| `gfilter:init` | `{}` – tworzy sesję z danych wejściowych | Obiekt „stanu” (niżej) dla filtru `even_count` |
| `gfilter:selectFilter` | `{ "id": "sum" }` | Obiekt „stanu” dla wskazanego filtru |
| `gfilter:updateFilterState` | `{ "id", "enabled": bool, "min": int, "max": int }` | Obiekt „stanu” dla `id` |
| `gfilter:applyStack` | `{ "target": "new_master"\|"active_master"\|"new_slave"\|"active_slave" }` | `{ "count": N }` |

Obiekt „stanu”: `filters` (`[{id,name,isBinary}]`), `rules` (słownik `id → {enabled,min,max}`), `id` (bieżący filtr), `distribution` (rozkład: m.in. `bins`, `totalDraws`, `projectionMode`, `ticketSizeK`, `drawnCountM`), `preview` (`{totalMatrix, afterStackCount, finalSurvivingCount}`).

Przykład – zmiana zakresu (`gaussian_filter.js`):

```js
queue('gfilter:updateFilterState',{id,enabled:rule.enabled,min:rule.min,max:rule.max},r=>receive(r,version));
```

Przykład – zastosowanie stosu:

```json
{ "messageId": "…", "action": "gfilter:applyStack", "payload": { "target": "new_slave" }, "status": "SUCCESS", "errorMessage": null }
```

Odpowiedź: `{ "action": "gfilter:applyStack_RESPONSE", "payload": { "count": 120 }, "status": "SUCCESS" }`. Zmiany zakresu są wysyłane z opóźnieniem ok. 70 ms (debounce). Błędy (np. „Nieprawidłowy edytor docelowy.”, „Najpierw wczytaj dane filtra.”) wracają ze `status: ERROR` i są pokazywane w oknie.

## Zrzuty ekranu

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: całe okno z wybranym filtrem (np. Suma liczb): histogram z krzywą Gaussa i zielonym zakresem, pola Od/Do, przyciski μ ± 1σ / 2σ.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: panel „Aktywne filtry” z kilkoma pigułkami `Nazwa [min..max]` oraz karta redukcji matrycy „wejście → po wcześniejszych → po bieżącym”.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: dolny pasek (lista „Cel”, przycisk Wykonaj filtrację stosu) z komunikatem „Wstawiono N zakładów…” oraz edytor z wynikiem.

## Uwagi / czego nie ustalono

- Wzory rozkładów projekcyjnych (`DrawProjectionHelper`) nie są opisywane – wykraczają poza okno.
- Filtr `repeated_prev` wymaga co najmniej dwóch losowań.

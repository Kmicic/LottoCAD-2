# Bet Poligon (wirtualna kolektura)

[← Okna narzędziowe](README.md)

## Przeznaczenie

Wirtualna kolektura: zakłady są zawierane **tylko wirtualnie** (bez prawdziwych kuponów i bez połączenia z kolekturą) i rozliczane z rzeczywistymi losowaniami z bazy LottoCAD2. Okno służy do bezpiecznego sprawdzania strategii i obserwowania, jak zachowuje się budżet w dłuższym okresie. Kupony trafiają do osobnej bazy SQLite.

## Jak otworzyć

Menu **Baza danych → Bet Poligon…** (`MainForm.ShowBetPoligonWindow()`). Wymagana jest aktywna gra – bez niej okno zgłasza „Wybierz aktywną grę przed otwarciem Bet Poligon.”. Okno „Bet Poligon” (1250 × 900, min. 900 × 600) ma ciemny motyw, jest jednokrotne; jego pozycja, rozmiar i powiększenie są zapamiętywane. Po zmianie aktywnej gry program wysyła do otwartego okna akcję `poligon:gameChanged`.

## Funkcje i opcje

Na podstawie podsumowania z 2026-12-22 i kodu `Forms\BetPoligonWindow.cs`:

- Okno dostosowuje liczbę skreśleń, pule i cenę do aktywnej gry. Tryby gier: standardowy (np. Lotto, Lotto Plus, Mini Lotto, Szybkie 600; opcjonalny Plus), zmienny/stawkowy (Multi Multi, Keno – wybór liczby skreśleń i mnożnik stawki), dwupulowy (np. EuroJackpot, Ekstra Pensja, Ekstra Premia – zapis `main + extra`).
- Wpisywanie zakładów: wklejenie tekstu, losowanie (Chybił-Trafił) lub import z aktywnego edytora (`poligon:importFromEditor`).
- Parametry kuponu: liczba losowań, mnożnik stawki, Plus, cena zakładu, notatka, data zawarcia.
- **Sprawdź losowania** – ręczne rozliczenie; rozliczenie odbywa się też przy starcie programu (komunikat na pasku statusu) i przy `poligon:init`.
- **Piaskownica** – edycja zawartych kuponów (liczby, stawka, liczba losowań, data wsteczna) z natychmiastowym przeliczeniem; takie kupony są oznaczane „EDYCJA PIASKOWNICY”.
- **Liczba losowań**: w zwykłym trybie obowiązuje limit gry (np. 1–8). W Piaskownicy górnego limitu nie ma, można wpisać np. kilka tysięcy. Kupon rozlicza się tylko na istniejących losowaniach, lista „Rozliczone losowania” pokazuje ostatnie 200 pozycji, a statystyki obejmują wszystkie.
- Usuwanie kuponu oraz czyszczenie (tylko zakończone albo wszystkie).
- Pasek „Rachunek Prawdy”: wydano wirtualnie, wygrano łącznie, bilans netto (ROI), realnie zaoszczędzone pieniądze.
- Odesłanie zakładów do edytora: Nowy Slave / Nowy Master / Dopisz Slave / Dopisz Master.

**Zasady rozliczania:** kupon jest sprawdzany tylko z losowaniami ściśle późniejszymi niż moment zawarcia (czas zapisywany w UTC, porównywany lokalnie); losowanie bez godziny dostaje pierwszą godzinę z reguł gry pomniejszoną o czas zamknięcia kolektury; wypłata = wypłata bazowa z reguł × mnożnik stawki; to samo losowanie nie rozlicza się dwa razy dla jednego kuponu.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm wiadomości: patrz [README.md](README.md). Okno dziedziczy po `Forms\AppWebWindow.cs` (wspólna baza: ciemny motyw, mostek `webview-bridge.js`, blokada nawigacji i nowych okien); logika – `Forms\BetPoligonWindow.cs`, `Services\BetPoligonService.cs`, reguły gier – `helpers\BetPoligonRulesLoader.cs`. Strona: `%APPDATA%\LottoCAD2\html\bet_poligon\index.html` (serwowana jako `https://app.local/bet_poligon/index.html`); jeśli pliku brak, okno zgłasza błąd „Nie znaleziono strony okna”.

| Kierunek | `action` | Payload (główne pola) | Odpowiedź |
|---|---|---|---|
| JS → C# | `poligon:init` | – | `game` (z `rules`), `lastDraw`, `slips`, `checkedNewDrawsCount` |
| JS → C# | `poligon:importFromEditor` | `pickCount` | `lines` (`main`, `extra`), `sourceLabel` |
| JS → C# | `poligon:placeSlip` | `gameId`, `gameCode`, `createdAt`, `pickCount`, `pickCountExtra`, `drawsCount`, `stakeMultiplier`, `withPlus`, `betPrice`, `note`, `lines`, `sandbox` | `slip`, `slips`, `checkedNewDrawsCount` |
| JS → C# | `poligon:updateSlip` | `slipId`, `createdAt`, `drawsCount`, `betPrice`, `note`, `lines` | `slips`, `checkedNewDrawsCount` |
| JS → C# | `poligon:checkNow` | – | `slips`, `checkedNewDrawsCount`, `lastDraw` |
| JS → C# | `poligon:deleteSlip` | `slipId` | `slips` |
| JS → C# | `poligon:clearFinished` | `mode`: `finished` / `all` | `slips` |
| JS → C# | `poligon:exportToEditor` | `targetEditor`: `new_slave`, `new_master`, `append_slave`, `append_master`; `formattedLines` | `success`, `linesCount`, `targetEditor` |
| C# → JS | `poligon:gameChanged` | `game`, `lastDraw` | – |

Przykład:

```json
{ "messageId": "…", "action": "poligon:exportToEditor",
  "payload": { "targetEditor": "new_slave", "formattedLines": ["05 12 24 38 49 + 03 11"] },
  "status": "SUCCESS", "errorMessage": null }
```

Odpowiedź: `{ "success": true, "linesCount": 1, "targetEditor": "new_slave" }`. Nieznana akcja lub błędne dane wracają ze `status: ERROR`.

## Zrzuty ekranu

![Bet Poligon: rozliczony wirtualny kupon Multi Multi i pasek „Rachunek Prawdy”](../website/assets/images/bet-poligon.webp)

![Formularz kuponu Lotto: 6 zakładów z Plusem na 4 losowania, koszt 96 zł](../website/assets/screens/bet-poligon-1.png)

![Kupon EuroJackpot oczekujący na losowania i przyciski wysyłania do edytora](../website/assets/screens/bet-poligon-2.png)

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: kupon w trybie Piaskownicy z etykietą „EDYCJA PIASKOWNICY”.

## Uwagi / czego nie ustalono

- Baza kuponów: wg podsumowania `%APPDATA%\LottoCAD2\databases\bet_poligon.sqlite` (plik bezpośrednio w `%APPDATA%\LottoCAD2\` ma pierwszeństwo) – nie weryfikowano w `BetPoligonService`.
- Źródło strony jest w repozytorium programu w `WebAssets\html\bet_poligon`. Reguły gier (`bet_poligon_rules.json`) nie były analizowane.

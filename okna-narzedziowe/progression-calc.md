# Kalkulator Gry Progresywnej

[← Okna narzędziowe](README.md)

## Przeznaczenie

Analiza opłacalności progresji w grach ze stawką (Multi Multi, Keno): kalkulator pokazuje, jaki mnożnik stawki trzeba zagrać w kolejnym kroku *k*, aby pokryć dotychczasowe koszty i osiągnąć zakładany zysk netto *Z*, zanim zagrasz jakikolwiek (nawet wirtualny) kupon. Według podsumowania z 2026-12-22 wzór to `m_k = ceil((Koszt_dotychczasowy + Z) / (Wygrana_bazowa − Cena_zakładu))`; obliczenia wykonuje strona HTML, więc kod C# nie potwierdza go bezpośrednio.

## Jak otworzyć

Menu **Baza danych → Kalkulator Gry Progresywnej…** (`MainForm.ShowProgressionWindow()`). Okno „Kalkulator Gry Progresywnej” (1250 × 900, min. 900 × 600), ciemny motyw, pozycja i rozmiar zapamiętywane.

## Funkcje i opcje

- Lista gier: tylko takie, w których liczba skreśleń jest zmienna (`TicketPickMax > TicketPickMin`) lub mnożnik stawki jest większy niż 1, i które mają tabelę wypłat w regułach.
- Dla każdej gry okno dostaje: kod i nazwę, pulę i liczbę losowanych liczb, zakres skreśleń, cenę bazową i cenę Plus, informację o obsłudze Plus, maksymalny mnożnik oraz wypłaty zależne od liczby skreśleń (`payoutsByPick`).
- Eksport wyniku do nowej karty Slave.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm wiadomości: patrz [README.md](README.md). Okno dziedziczy po `Forms\AppWebWindow.cs`; logika – `Forms\ProgressionCalcWindow.cs`, dane gier i reguły – `Services\BetPoligonService.cs`. Strona: `%APPDATA%\LottoCAD2\html\progression_calc\index.html`.

| Kierunek | `action` | Payload | Odpowiedź |
|---|---|---|---|
| JS → C# | `progression:init` | – | `{ games: [{ gameCode, gameName, pool, drawn, pickMin, pickMax, basePrice, plusPrice, supportsPlus, maxMultiplier, payoutsByPick }] }` |
| JS → C# | `progression:exportToEditor` | `{ text }` (niepusty) | `{ success: true }`; program otwiera nową kartę Slave z tekstem |

Przykład:

```js
const r = await window.sendMessageToHost("progression:exportToEditor", { text: "Krok 1: x1\nKrok 2: x3" });
```

Pusty tekst kończy się błędem „Brak tekstu do wysłania do edytora.”.

## Zrzuty ekranu

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: okno kalkulatora z wybraną grą (np. Multi Multi), zadanym zyskiem netto i tabelą kroków z wyliczonymi mnożnikami stawki.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: nowa karta Slave z wynikiem wyeksportowanym z kalkulatora.

## Uwagi / czego nie ustalono

- Układ ekranu i szczegóły obliczeń są w pliku `index.html` w AppData (poza repozytorium kodu) i nie były analizowane.

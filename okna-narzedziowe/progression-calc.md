# Kalkulator Gry Progresywnej

[← Okna narzędziowe](README.md)

## Przeznaczenie

Analiza opłacalności progresji w grach ze stawką (Multi Multi, Keno): kalkulator pokazuje, jaki mnożnik stawki trzeba zagrać w kolejnym kroku *k*, aby pokryć dotychczasowe koszty i osiągnąć zakładany zysk netto *Z*, zanim zagrasz jakikolwiek (nawet wirtualny) kupon. Wzór to `m_k = ceil((Koszt_dotychczasowy + Z) / (Wygrana_bazowa − Cena_zakładu))`, nie mniej niż 1. Gdy wygrana nie przekracza ceny zakładu, progresja jest niemożliwa i okno to zgłasza. Obliczenia wykonuje strona HTML.

## Jak otworzyć

Menu **Baza danych → Kalkulator Gry Progresywnej…** (`MainForm.ShowProgressionWindow()`). Okno „Kalkulator Gry Progresywnej” (1250 × 900, min. 900 × 600), ciemny motyw, pozycja i rozmiar zapamiętywane.

## Funkcje i opcje

- Lista gier: tylko takie, w których liczba skreśleń jest zmienna (`TicketPickMax > TicketPickMin`) lub mnożnik stawki jest większy niż 1, i które mają tabelę wypłat w regułach.
- Dla każdej gry okno dostaje: kod i nazwę, pulę i liczbę losowanych liczb, zakres skreśleń, cenę bazową i cenę Plus, informację o obsłudze Plus, maksymalny mnożnik oraz wypłaty zależne od liczby skreśleń (`payoutsByPick`).
- **Parametry**: gra, liczba skreśleń, cel trafienia, oczekiwany zysk netto Z, **Stop-Loss** (maksymalna strata), maksymalna liczba kroków i gra z Plusem.
- **Wskaźniki**: szansa trafienia celu, liczba bezpiecznych kroków do limitu strat, ryzyko uderzenia w Stop-Loss i stosunek wygranej do stawki.
- **Krzywa kosztu** na tle linii Stop-Loss oraz słowna diagnoza progresji.
- **Symulacja Monte Carlo**: 1000 niezależnych serii; wynik podaje serie wygrane, zakończone na Stop-Lossie, bilans łączny, średni wynik i średnią długość serii.
- **Harmonogram kroków**: stawka, podział na kupony po przekroczeniu limitu stawki, koszt kroku i łączny, wygrana, zysk netto i szansa porażki.
- **Wyślij tabelę do Nowego Slave**: eksport harmonogramu do edytora.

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

![Kalkulator Gry Progresywnej: krzywa kosztów, symulacja 1000 serii i tabela kroków](../website/assets/images/kalkulator-progresji.webp)

![Komunikat po wysłaniu tabeli progresji do nowego edytora Slave](../website/assets/screens/progression-calc-1.png)

![Symulacja 1000 serii: rozkład trafień i strat oraz harmonogram kroków](../website/assets/screens/progression-calc-3-monte-carlo.png)

![Okno przed uruchomieniem symulacji](../website/assets/screens/progression-calc-2.png)

## Uwagi / czego nie ustalono

- Źródło strony: `WebAssets\html\progression_calc\index.html` w repozytorium programu.
- Wynik symulacji jest losowy i przy każdym uruchomieniu może się nieco różnić.

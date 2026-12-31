# Kalkulator systemów

[← Okna narzędziowe](README.md)

## Przeznaczenie

„Kalkulator kombinacji i systemów” liczy, ile zakładów ma system i ile kosztuje, rozpisuje go na gotowe zakłady i zamienia kombinacje na ich numery (Rank). Wyniki są dokładne także dla bardzo dużych liczb.

## Jak otworzyć

Menu **Baza danych → Kalkulator systemów...** (`MainForm.ShowSystemCalculatorWindow`). Okno ma domyślnie 1000 × 780, minimalnie 760 × 560. Zakładkę „Zakres Rank” otwiera też przycisk wysyłania w [Histogramie Rank](rank-histogram.md).

## Funkcje i opcje

### 1. System pełny i trafienia

Podajesz **n** (pulę) i **k** (skreślenia), opcjonalnie cenę zakładu i liczbę trafień w puli. Wynik to liczba zakładów C(n, k), koszt systemu i tabela, ile zakładów ma dokładnie 0, 1, 2… trafień. Przykład: 10 liczb po 6 to 210 zakładów.

### 2. System strefowy

Dzielisz liczby na strefy i dla każdej podajesz n oraz k. Liczba zakładów to iloczyn wszystkich stref. Strefa z k = 0 jest dozwolona. Powyżej 500 000 zakładów pojawia się ostrzeżenie, które nie blokuje obliczenia.

### 3. System składany (Keno / Multi Multi)

Podajesz rozmiar puli i zaznaczasz warianty skreśleń od 2 do 10. Tabela pokazuje liczbę zakładów każdego wariantu i sumę.

### 4. Rank ↔ Kombinacja

Zamiana liczb na numer kombinacji (od 0) i numeru na liczby, w porządku leksykalnym albo koleksykalnym. Działa dla n ≤ 100 i k ≤ 20, o ile liczba kombinacji mieści się w zakresie programu; C(100, 20) jest już za duże.

### 5. Zakres Rank

Generuje wszystkie kombinacje k z n o numerach od X do Y.
1. Podaj n, k, porządek oraz **Rank od** i **Rank do**.
2. **Podgląd zakresu** pokazuje liczbę kombinacji oraz pierwszą i ostatnią z nich.
3. Wybierz cel i kliknij **Generuj i wyślij**.

### Podstawianie liczb i wysyłanie do edytora

Zakładki „System pełny” i „System strefowy” mają sekcję **Podstaw liczby i wyślij do edytora**.
- Wpisujesz własne liczby albo pobierasz je z głównego pola losowań. W systemie strefowym są rozdzielane kolejno po strefach, a strefy nie mogą mieć wspólnych liczb.
- Cel: Nowy Slave, Nowy Master, Dopisz Slave lub Dopisz Master.
- **Filtruj w locie przez aktywne FilterMHD** odrzuca zakłady niezgodne z włączonymi regułami [filtrów MultiTwardych](filter-mhd.md) i podaje, ile ich odrzucono.
- Jedna operacja wstawia najwyżej 200 000 wierszy. Z filtrem liczą się tylko zakłady zaakceptowane.
- Liczby są wyrównane do dwóch znaków bez zer wiodących, np. ` 1  5 12 24 37 49`. Dla puli od 100 wzwyż szerokość wynosi 3. Okno La Jolla zapisuje liczby z zerami (`01 05 12`).

Podstawianie wymaga aktywnej gry: liczby muszą mieścić się w jej puli i nie mogą się powtarzać.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm wiadomości: patrz [README.md](README.md). Pliki: `Forms\SystemCalculatorWindow.cs`, `Systems\CalculatorService.cs`, `Systems\SystemGenerator.cs`, strona `WebAssets\html\system_calculator\index.html`. Bardzo duże liczby są przesyłane jako tekst.

| Kierunek | `action` | Opis |
|---|---|---|
| JS → C# | `calc:init` | dane gry i limit wstawiania |
| JS → C# | `calc:full`, `calc:zones`, `calc:compound` | obliczenia zakładek 1–3 |
| JS → C# | `calc:rank`, `calc:unrank` | zamiana kombinacji na numer i odwrotnie |
| JS → C# | `calc:rankRange`, `calc:applyRankRange` | podgląd i wygenerowanie zakresu Rank |
| JS → C# | `calc:getEditorNumbers` | liczby z głównego pola losowań |
| JS → C# | `calc:applyFull`, `calc:applyZones` | podstawienie i wysłanie do edytora; `target`: `new_slave`, `new_master`, `append_slave`, `append_master`; `useMhd` włącza filtr |
| C# → JS | `calc:prefillRankRange` | wypełnienie zakładki „Zakres Rank” |
| C# → JS | `calc:error` | `tab`, `message` |

Te same obliczenia są dostępne w skryptach jako moduł `Systems` (patrz [AppApi](../wiedza/AppApi.md)).

## Zrzuty ekranu

![Kalkulator systemów: 10 liczb po 6, 210 zakładów](../website/assets/images/kalkulator-systemow.webp)

![Zakres Rank przesłany z Histogramu Rank: 699 191 kombinacji](../website/assets/images/zakres-rank.webp)

Ten zakres przekracza limit 200 000 wierszy na jedną operację, więc trzeba go zawęzić albo podzielić.

![Zakres Rank: trzy kombinacje o numerach 9997–9999 wstawione do nowego edytora Slave](../website/assets/screens/system-calculator-2-rank-range.png)

![System strefowy: trzy strefy, 3 × 2 × 2 = 12 zakładów](../website/assets/screens/system-calculator-zone2.png)

![System składany: 80 liczb, skreślenia od 2 do 10](../website/assets/screens/system-calculator-2-skladany-multi.png)

![Rank ↔ Kombinacja: zamiana w obie strony w porządku koleksykalnym](../website/assets/screens/system-calculator-2-rank-comb.png)

![System pełny z liczbami przygotowanymi do podstawienia](../website/assets/screens/system-calculator-2.png)

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: tabela trafień po wypełnieniu pola „Trafienia w puli”.

## Uwagi / czego nie ustalono

- W zakładkach 1–3 n może wynosić najwyżej 10 000.
- Koszt jest wyliczany z ceny wpisanej przez użytkownika.

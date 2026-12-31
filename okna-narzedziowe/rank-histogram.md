# Histogram Rank

[← Okna narzędziowe](README.md)

## Przeznaczenie

Rank to numer kombinacji na uporządkowanej liście wszystkich możliwych, liczony od 0. W Lotto zestaw 1, 2, 3, 4, 5, 6 ma w porządku leksykalnym numer 0, a ostatni, 44, 45, 46, 47, 48, 49, numer 13 983 815.

Okno pokazuje, jak numery dawnych losowań aktywnej gry rozkładają się w przedziałach („koszykach”) i czy rozkład odbiega od równomiernego. Rank opisuje położenie na liście, a nie szansę: każda kombinacja jest tak samo prawdopodobna.

## Jak otworzyć

Menu **Baza danych → Histogram Rank...** (`MainForm.ShowRankHistogramWindow`). Okno ma domyślnie 1100 × 760, minimalnie 720 × 520. Po zmianie aktywnej gry odświeża się samo.

## Funkcje i opcje

**Ustawienia wykresu**
- **Leksykalny / Koleksykalny**: porządek numerowania kombinacji.
- **Koszyki** (5–200): liczba przedziałów.
- **wg rangi / wg liczności**: kolejność słupków; druga opcja sortuje malejąco.
- **Wyróżnij ostatnie N losowań** (domyślnie 10, 0 wyłącza): koszyki, do których wpadły ostatnie losowania, są pomarańczowe.

**Wykres i wskaźniki**
- Słupek to liczba losowań w przedziale, a linia przerywana to wartość oczekiwana przy rozkładzie równomiernym.
- Kafelki: liczba losowań, wartość oczekiwana na koszyk, χ², p-value, średni znormalizowany rank i werdykt.
- Werdykt zielony oznacza brak podstaw do odrzucenia równomierności, żółty słabe odchylenie, czerwony istotne odchylenie.
- Po najechaniu na kolumnę widać zakres rang, liczbę losowań, wartość oczekiwaną i informację o ostatnich losowaniach.

**Zaznaczanie i lupa**
- **Klik** zaznacza koszyk, ponowny klik go odznacza. Reaguje cała kolumna, także pusta.
- **Podwójny klik** albo **Przybliż zaznaczony** zawęża analizę do zakresu koszyka i dzieli go ponownie. Można przybliżać wielokrotnie, aż do pojedynczych rang.
- **Cofnij poziom** wraca o jeden krok, a **Resetuj do pełnego zakresu** do całości. Zmiana gry lub porządku resetuje przybliżenie.
- Pasek nad wykresem podaje poziom, zakres rang, liczbę kombinacji i losowania spoza zakresu.

**Od wykresu do zakładów**: przycisk **Wyślij koszyk #X** (albo **Wyślij bieżący widok**, gdy nic nie zaznaczono) otwiera [Kalkulator systemów](system-calculator.md) na zakładce „Zakres Rank” z wypełnionymi polami.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm wiadomości: patrz [README.md](README.md). Pliki: `Forms\RankHistogramWindow.cs`, `Systems\RankSpectrumAnalyzer.cs`, strona `WebAssets\html\rank_histogram\index.html`. Rangi są przesyłane jako tekst, aby nie tracić precyzji.

| Kierunek | `action` | Payload | Skutek |
|---|---|---|---|
| JS → C# | `rank:init` | – | pierwsze dane histogramu |
| JS → C# | `rank:analyze` | `order`, `bucketCount`, `rankFrom`, `rankTo`, `highlightLast` | ponowne obliczenie, także dla zakresu lupy |
| JS → C# | `rank:openGenerator` | zakres `rankFrom`–`rankTo` | otwarcie Kalkulatora systemów |
| C# → JS | `rank:dataUpdated` | koszyki z `highlightCount` i `highlightAgo`, `rangeFrom`, `rangeTo`, `outOfRange`, wskaźniki | odświeżenie wykresu, także po zmianie gry |
| C# → JS | `rank:error` | `message` | komunikat zamiast wykresu |

Ze skryptu: `Systems.Rank`, `Systems.Unrank` i `Systems.RankHistogram` (patrz [AppApi](../wiedza/AppApi.md)).

## Zrzuty ekranu

![Histogram Rank dla Lotto: wykres, wskaźniki i werdykt](../website/assets/images/histogram-rank.webp)

![Histogram Rank po jednym przybliżeniu: pasek lupy, 432 losowania w 20 koszykach i dymek wskazanego koszyka](../website/assets/screens/rank-histogram-1.png)

Pierwszy zrzut pochodzi z wcześniejszej wersji okna, bez paska lupy.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: koszyki ostatnich losowań (pomarańczowe) i zaznaczony koszyk z przyciskiem „Wyślij koszyk #X”, najlepiej w pełnym zakresie.

## Uwagi / czego nie ustalono

- Analizowana jest tylko pierwsza pula liczb gry, bez liczb dodatkowych.
- Gdy liczba kombinacji nie mieści się w zakresie programu, np. C(100, 20), okno pokazuje komunikat zamiast wykresu.
- p-value jest liczone przybliżeniem Wilsona–Hilferty’ego. Werdykt opisuje przeszłe losowania i nie pozwala przewidzieć kolejnych.

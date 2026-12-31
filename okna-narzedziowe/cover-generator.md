# Generator pokryć (CoverEngine)

[← Okna narzędziowe](README.md)

## Przeznaczenie

Okno tworzy systemy skrócone C(v, k, m, t), czyli możliwie małe zestawy zakładów z określoną gwarancją trafienia, i sprawdza gwarancję systemów przygotowanych gdzie indziej. W odróżnieniu od [Bazy pokryć La Jolla](layolla.md), która wyszukuje gotowe systemy, Generator pokryć liczy je na komputerze użytkownika i potrafi ulepszać wcześniejsze wyniki.

| Symbol | Znaczenie |
|---|---|
| **v** | na ile liczb grasz (1–64) |
| **k** | ile liczb ma jeden zakład |
| **m** | ile z Twoich v liczb zostanie wylosowanych (warunek gwarancji) |
| **t** | ile trafień ma wtedy mieć co najmniej jeden zakład |
| **cover %** | jaka część możliwych losowań ma być pokryta; 100 oznacza pełną gwarancję |

Przykład: C(7, 5, 4, 4) to 7 liczb w zakładach po 5. Wystarcza 9 zakładów zamiast 21, a gdy wylosowane zostaną 4 z 7 liczb, przynajmniej jeden zakład zawiera wszystkie cztery.

## Jak otworzyć

Menu **Baza danych → Generator pokryć (CoverEngine)...** (`MainForm.ShowCoverGeneratorWindow`). Okno „Generator pokryć” ma domyślnie 1200 × 860, minimalnie 900 × 600. Okno nie jest wystawione przez AppApi.

## Funkcje i opcje

### Zakładka „Generator systemów skróconych”

**Presety** wypełniają formularz jednym kliknięciem:

| Preset | Ustawienia | Kiedy używać |
|---|---|---|
| Szybki start | Parallel, extIter = 0, percentDelete = 0 | pierwszy działający system i ocena jego wielkości |
| Ulepszanie LNS | Parallel, extIter = 20000, percentDelete = 15, extMode = random | wyraźne zmniejszanie systemu; można uruchamiać kilka razy |
| Bicie rekordu (Anneal) | Anneal, extIter = 300, annealMoves = 500000, T0 = 0.6, Tend = 0.1 | gdy LNS przestaje poprawiać wynik |

Zalecana kolejność to Szybki start, LNS, Anneal. Każdy tryb zaczyna od najlepszego zapisanego wyniku.

**Parametry podstawowe**: v, k, m, t, cover %, algorytm (Parallel / Anneal), **Dołącz raport gwarancji**, **Min. Hit** (domyślnie 3) i **Poziom kompaktowania** (domyślnie 0).

**Parametry zaawansowane** (sekcja zwijana):

| Pole | Znaczenie |
|---|---|
| maxIter | limit punktów startowych; 0 = wszystkie |
| extIter | iteracje LNS albo rundy Anneal na wątek (w Anneal 0 = 10) |
| percentDelete | procent zakładów usuwanych w jednej iteracji LNS |
| extMode | sposób wyboru usuwanych zakładów: `random`, `ext_desc`, `ext_asc` |
| seed | ziarno losowości; puste = losowe |
| annealMoves | liczba ruchów w jednej rundzie Anneal |
| T0, Tend | temperatura początkowa i końcowa; Tend nie może być większe niż T0 |

**Przebieg obliczeń**
- **Start** blokuje formularz i liczy w tle; reszta programu pozostaje dostępna.
- **Stop** przerywa obliczenia i zwraca najlepszy dotychczasowy układ.
- Napis **Obliczam...** pod przyciskami można kliknąć, aby zobaczyć „iteracja: N, rekord: M”. Rekord to najmniejsza znaleziona dotąd liczba zakładów.
- Zamknięcie okna w trakcie pracy przerywa obliczenia.

**Wyniki**: liczba zakładów, czas, pokrycie oraz karty **Lista zakładów** i **Raport gwarancji**.

**Dalsze kroki**: **Wyślij do edytora Master**, **Wyślij do edytora Slave**, **Kopiuj zakłady**, **Kopiuj raport**. Liczby są wyrównane do dwóch znaków, np. ` 1  2  5  7  8`.

**Podstaw do liczb z głównego pola losowań**: numery systemowe 1..v są zamieniane na liczby z głównego pola (zaznaczenie albo całe pole). Obok widać, ile liczb jest dostępnych i ilu wymaga system. Gdy liczb jest więcej niż v, używane jest pierwsze v. Gdy jest ich za mało, powtarzają się albo wykraczają poza pulę gry, zakłady są wysyłane **bez podstawienia**, a status podaje powód.

### Zakładka „Sprawdzanie gwarancji”

1. Podaj v, m i t.
2. Wklej system albo wybierz **Wczytaj z edytora Master / Slave** (zaznaczenie lub cały tekst aktywnej karty).
3. Kliknij **Sprawdź gwarancję**.

Format: jeden zakład w wierszu, liczby rozdzielone spacją, przecinkiem, średnikiem lub tabulatorem. Komentarze zaczynające się od `#` i `//` oraz numeracja `12)` lub `12.` są pomijane. Błędy (z numerem wiersza) mają kolor czerwony, ostrzeżenia o duplikatach i różnej długości zakładów żółty.

### Jak czytać tabelę gwarancji

- Tabela ma osobną sekcję dla każdego poziomu **Hit h**, czyli liczby trafień wśród v liczb. Sekcje biegną od większej z wartości k i m w dół do **Min. Hit**.
- Kolumny HIT-k … HIT-0 pokazują, ile zakładów ma dokładnie tyle trafień. Kolumna „chance for” podaje udział danej grupy.
- W nagłówku sekcji jest stosunek h/v, a przy wybranej grze także szansa, że wylosowanych zostanie dokładnie h z Twoich v liczb.
- **Poziom kompaktowania** 0 grupuje wiersze według najwyższej kolumny, a pozostałe pokazuje jako zakresy `max-min`. Wyższa wartość daje więcej szczegółów i dłuższą tabelę.
- Dla bardzo dużych systemów sekcja jest pomijana z komunikatem.

### Zakładka „Pomoc”

Opis trybów i parametrów, wyjaśnienie wyżarzania, gotowe zestawy ustawień i zalecana kolejność pracy. Pomoc jest po polsku i po angielsku, zgodnie z językiem interfejsu.

## Rekordy

Najlepsze systemy są zapisywane w `%APPDATA%\LottoCAD2\rekordy\Parallel\` jako `recC(v k m t cover)=N.json`, gdzie N to liczba zakładów. Rekord jest zastępowany tylko przez mniejszy system. Kopię zapasową zrobisz, kopiując katalog `rekordy`.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm wiadomości: patrz [README.md](README.md). Pliki: `Forms\CoverGeneratorWindow.cs`, `Systems\GuaranteeTableBuilder.cs`, strona `WebAssets\html\cover_generator\index.html`, Pomoc `WebAssets\html\i18n\{pl,en}\help\cover_generator.html`. Silnik obliczeń to osobna biblioteka CoverEngine.

| Kierunek | `action` | Payload | Odpowiedź / skutek |
|---|---|---|---|
| JS → C# | `cover:run` | `v`, `k`, `m`, `t`, `coverPct`, `algorithm`, `maxIter`, `extIter`, `percentDelete`, `extMode`, `seed`, `annealMoves`, `t0`, `tEnd`, `withReport`, `minHit`, `compaction` | `hasResult`, `cancelled`, `ticketsCount`, `timeMs`, `coveragePct`, `v`, `ticketsRaw`, `tickets`, `reportText` |
| JS → C# | `cover:stop` | – | `stopping` |
| JS → C# | `cover:check` | `v`, `m`, `t`, `text`, `minHit`, `compaction` | `ticketsCount`, `errors`, `warnings`, `reportText` |
| JS → C# | `cover:loadFromEditor` | `role`: `master` / `slave` | `text`, `label` |
| JS → C# | `cover:getMainNumbers` | – | `count`, `pool`, `error` |
| JS → C# | `cover:formatTickets` | `tickets`, `v`, `substitute` | `text`, `linesCount`, `substituted`, `warning` |
| JS → C# | `cover:sendToEditor` | `targetEditor`, `tickets`, `v`, `substitute` | `success`, `linesCount`, `targetEditor`, `warning` |
| C# → JS | `cover:log` | `lines` | wiersze konsoli, wysyłane paczkami |
| C# → JS | `cover:status` | `running` | blokada i odblokowanie formularza |
| C# → JS | `cover:progress` | `iteration`, `record` | widok postępu |

## Zrzuty ekranu

![Generator pokryć: C(7, 5, 4, 4), wynik 9 zakładów, pokrycie 100%](../website/assets/images/generator-pokryc.webp)

Pole losowań zawierało tu 6 liczb, a system wymaga 7, dlatego podstawianie jest wyłączone i zakłady mają numery systemowe 1–7.

![Karta „Raport gwarancji” dla tego samego systemu](../website/assets/images/generator-pokryc-raport.webp)

![Sprawdzanie gwarancji: wklejone 9 zakładów i tabela dla Hit 5 i Hit 4](../website/assets/images/sprawdzanie-gwarancji.webp)

Sekcja „Hit 4”: w 85,714% przypadków dokładnie jeden zakład ma 4 trafienia, a w 14,286% trzy zakłady. Nie ma wiersza bez trafionej czwórki, więc gwarancja jest pełna.

## Uwagi / czego nie ustalono

- Czas i pamięć rosną bardzo szybko wraz z v, m i liczbą kombinacji C(v, k). Gdy zabraknie pamięci, program pokazuje komunikat zamiast się zamknąć.
- Przy cover % mniejszym niż 100 system nie daje pełnej gwarancji.
- Gwarancja dotyczy liczby trafień po spełnieniu warunku m, a nie wygranej ani zysku.
- Wskazówki dotyczące parametrów Anneal pochodzą z Pomocy programu i są praktycznymi radami, nie gwarancją poprawy wyniku.

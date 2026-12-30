## Spis treści

- [Dla kogo jest LottoCAD2](#dla-kogo-jest-lottocad2)
- [Co daje użytkownikowi LottoCAD2](#co-daje-użytkownikowi-lottocad2)
- [Dwa panele robocze: master i slave](#dwa-panele-robocze-master-i-slave)
- [Nowoczesny edytor Scintilla](#nowoczesny-edytor-scintilla)
- [Praca z AppApi](#praca-z-appapi)
- [Jak rozpocząć pracę](#jak-rozpocząć-pracę)
- [Przykład: raport częstości liczbowych](#przykład-raport-częstości-liczbowych)
- [Asystent AI](#asystent-ai)
- [Analizy i prognozy](#analizy-i-prognozy)
- [Filtry, generatory i systemy skrócone](#filtry-generatory-i-systemy-skrócone)
- [Tabele i prezentacja wyników](#tabele-i-prezentacja-wyników)
- [Projektowanie i drukowanie kuponów](#projektowanie-i-drukowanie-kuponów)
- [Wirtualne kupony i progresja](#wirtualne-kupony-i-progresja)
- [Okna narzędziowe HTML/JavaScript](#okna-narzędziowe-htmljavascript)
- [Instalacja, dane i język](#instalacja-dane-i-język)
- [Bezpieczeństwo skryptów](#bezpieczeństwo-skryptów)
- [Obsługa błędów](#obsługa-błędów)
- [Ważne zasady pracy z danymi](#ważne-zasady-pracy-z-danymi)
- [Najczęstsze pytania](#najczęstsze-pytania)
- [Spróbuj LottoCAD2](#spróbuj-lottocad2)



# LottoCAD2

## Kreatywność bez barier: Twój pomysł + AppApi + AI

LottoCAD2 to środowisko do tworzenia własnych analiz, filtrów, prognoz, raportów i generatorów układów. Program rozwija koncepcję znanego wcześniej LottoCAD-a, zachowując charakter narzędzia dla osób, które lubią samodzielnie badać dane gier liczbowych i eksperymentować z własnymi pomysłami.

Najważniejsza zmiana polega na tym, że użytkownik nie musi ograniczać się do ekranów przygotowanych przez autora programu. LottoCAD2 pracuje jak niewielkie **IDE** — _Integrated Development Environment_, czyli zintegrowane środowisko do programowania — wyposażone w edytory, konsolę, mechanizmy obsługi języka oraz dostęp do danych i funkcji aplikacji.

W programie można uruchamiać skrypty:

- w języku **PHP**, znanym użytkownikom poprzedniej wersji,
- w języku **Python**, (zalecany) który oferuje nowoczesną składnię i bogaty zbiór bibliotek.

Wystarczy pomysł. Użytkownik opisuje, co chce otrzymać, przekazuje agentowi AI dokumentację **AppApi** i sprawdza przygotowany kod. AppApi wyjaśnia, jak skrypt może komunikować się z LottoCAD2: pobierać historię, uruchamiać analizy, korzystać z dokumentów, wyświetlać okna oraz zapisywać wyniki.

(#spis-treści)


> LottoCAD2 nie wymusza znajomości programowania. Praca z AI może ułatwić stworzenie pierwszego skryptu, ale użytkownik nadal powinien przeczytać wygenerowany kod i świadomie uruchomić rozwiązanie.

<!-- ZRZUT 01: główne okno programu, polski interfejs, oba panele i otwarta konsola -->

![LottoCAD2 — główne okno programu](website/assets/screens/01-glowne-okno.png)

[↑ Wróć na górę](#spis-treści)

## Dla kogo jest LottoCAD2

LottoCAD2 jest przeznaczony dla:

- użytkowników wcześniejszego LottoCAD-a, którzy chcą kontynuować pracę w nowocześniejszym środowisku,
- osób tworzących własne statystyki i raporty,
- użytkowników testujących filtry oraz generatory układów,
- programistów i hobbystów korzystających z Pythona lub PHP,
- osób chcących wykorzystać model AI jako pomoc w pisaniu i poprawianiu skryptów,
- użytkowników analizujących dane w własny sposób zamiast polegać wyłącznie na gotowych ekranach.

## Co daje użytkownikowi LottoCAD2

### Własne pomysły zamiast sztywnego zestawu funkcji

Jeżeli użytkownik ma pomysł na generator liczb, filtr, ranking, zestawienie, eksport danych albo nietypowy raport, może przedstawić go agentowi AI i na podstawie AppApi stworzyć własny skrypt. Gotowy kod uruchamia się bezpośrednio w środowisku LottoCAD2.

### PHP i Python w jednym środowisku

Oba języki mają dostęp do funkcji AppApi:

- Python korzysta z integracji **Python.NET**,
- PHP korzysta ze środowiska uruchomieniowego **PeachPie**.

Edytory kolorują składnię, podpowiadają symbole i pomagają uzupełniać wywołania AppApi.

### Gotowe narzędzia i własne rozszerzenia

LottoCAD2 łączy gotowe funkcje analityczne z możliwością samodzielnego rozszerzania programu. Użytkownik może korzystać z dostępnych prognoz, analiz, filtrów, generatorów kombinacji, systemów skróconych i narzędzi do kuponów, a jednocześnie dopisywać własne rozwiązania.

### Dane i analiza pod kontrolą

Skrypty mogą pobierać aktywną grę, zakres historyczny i wybrane losowania. Wyniki mogą trafić do nowego dokumentu, tabeli lub innego aktywnego edytora. Zapytania SQL wykonywane przez AppApi działają w trybie tylko do odczytu.

[↑ Wróć na górę](#spis-treści)
## Dwa panele robocze: master i slave

Główny układ LottoCAD2 składa się z dwóch obszarów pracy:

- **master** — lewy panel, zwykle miejsce pracy nad skryptem, danymi wejściowymi lub pomysłem,
- **slave** — prawy panel, często używany do wyników, raportów i dokumentów pomocniczych.

W każdym panelu można otworzyć wiele zadokowanych dokumentów. Układ przypomina popularne edytory programistyczne i Notepad++, dzięki czemu przełączanie między plikami jest szybkie, a kod i wynik mogą być widoczne jednocześnie.

<!-- ZRZUT 02: panel master z kodem po lewej i panel slave z raportem po prawej -->

![Panele master i slave w LottoCAD2](website/assets/screens/02-master-slave.png)

### Typowe użycie paneli

| Panel master          | Panel slave              |
| --------------------- | ------------------------ |
| skrypt Python lub PHP | raport tekstowy          |
| zapytanie SQL         | tabela wyników           |
| prompt dla AI         | wygenerowane rozwiązanie |
| dane wejściowe        | raport z analizy         |
| dokumentacja AppApi   | wynik działania skryptu  |

> Nazwa panelu jest celem organizacyjnym. Skrypt nie powinien zakładać, że wynik zawsze trafi do konkretnego panelu; przed zapisem warto wskazać docelowy dokument lub panel przez AppApi.

[↑ Wróć na górę](#spis-treści)


## Nowoczesny edytor Scintilla

Edytory LottoCAD2 wykorzystują komponent **Scintilla**, znany z zaawansowanych edytorów kodu. Użytkownik otrzymuje m.in.:

- kolorowanie składni Pythona i PHP,
- numerowanie linii,
- wyszukiwanie i zastępowanie,
- zaznaczenia i wygodne operacje na tekście,
- podpowiedzi symboli i wywołań AppApi,
- autouzupełnianie,
- własny motyw edytora,
- powiadomienie o zmianie pliku dokonanej poza programem.

Podpowiedzi AppApi mogą wyświetlać nazwę komendy, parametry, opis i sugerowane wartości. Dzięki temu użytkownik nie musi stale przełączać się do dokumentacji podczas pisania skryptu.

<!-- ZRZUT 03: edytor Python/PHP z kolorowaniem i podpowiedzią AppApi -->

![Edytor Scintilla i podpowiedzi AppApi](website/assets/screens/03-edytor-podpowiedzi.png)

## Praca z AppApi

**AppApi** to interfejs komunikacyjny między skryptem a programem LottoCAD2. Użytkownik nie musi znać wewnętrznej budowy aplikacji — skrypt wywołuje nazwane metody i otrzymuje dane w formacie czytelnym dla Pythona oraz PHP.

W AppApi dostępne są następujące obszary:

### Game

Informacje o aktualnie wybranej grze i jej strukturze.

### Analysis

Dane losowań i funkcje analityczne, w tym:

- pobieranie zakresów historii,
- pobieranie losowań według zakresu lub daty,
- analiza Markowa,
- analiza AMS,
- raport prognozy paczek,
- generator ExpGen,
- analiza odstępów,
- wskaźniki analityczne,
- parsowanie liczb z tekstu,
- systemy z bazy La Jolla (`Analysis.ShortSystem`).

### Systems

Obliczenia na systemach i numerach kombinacji, dostępne w Pythonie i PHP:

- liczba zakładów systemu pełnego, strefowego i składanego,
- rozpisywanie systemów i podstawianie własnych liczb do szablonu,
- zamiana kombinacji na jej numer (`Rank`) i z powrotem (`Unrank`),
- przepuszczanie zakładów przez aktywne filtry MultiTwarde,
- histogram numerów Rank dla podanych losowań.

Bardzo duże liczby wracają jako tekst, aby nie tracić precyzji. Szczegóły: [przewodnik AppApi](wiedza/AppApi.md).

### Documents i Editor

Operacje na dokumentach i ich treści:

- tworzenie i wyszukiwanie dokumentów,
- odczyt oraz zapis tekstu,
- dopisywanie linii,
- wybieranie edytora źródłowego lub wynikowego,
- operacje na zaznaczeniu,
- kolorowanie linii raportu.

### Sql

Parametryzowane zapytania do bazy programu w trybie tylko do odczytu. Dostępne są wyniki wielowierszowe oraz pojedyncza wartość skalarna.

### UI

Proste okna interakcji z użytkownikiem:

- potwierdzenie,
- wybór,
- wprowadzenie tekstu,
- wybór dokumentu,
- tabela danych.

### System

Informacje pomocnicze, m.in. katalog dostępnych metod.

<!-- ZRZUT 04: otwarty przewodnik AppApi lub widok System.Help -->

![Przewodnik AppApi w LottoCAD2](website/assets/screens/04-appapi.png)

[↑ Wróć na górę](#spis-treści)

## Jak rozpocząć pracę

### Krok 1. Określ cel

Najlepiej rozpocząć od jednego konkretnego pytania, np.:

- które liczby wystąpiły najczęściej w ostatnich 100 losowaniach,
- który generator spełnia wskazane warunki,
- jak wygląda raport przejść pomiędzy kolejnymi losowaniami,
- które liczby mają największe odstępy,
- jak zapisać wybrane układy do nowego dokumentu.

Jedno precyzyjne zadanie jest łatwiejsze do sprawdzenia niż duży skrypt wykonujący wiele niepowiązanych operacji.

### Krok 2. Przygotuj opis danych

Przed analizą wybierz:

- grę,
- zakres losowań,
- liczby główne lub dodatkowe,
- format wyniku,
- dokument docelowy.

Należy pamiętać, że dane losowania mogą zawierać liczby z kilku pul. Skrypt powinien wyraźnie wskazywać, które liczby podlegają analizie.

### Krok 3. Przygotuj skrypt

Skrypt może powstać ręcznie albo z pomocą asystenta AI. W promptach warto podać:

1. cel analizy,
2. język Python lub PHP,
3. zakres danych,
4. oczekiwany format wyniku,
5. fragment dokumentacji AppApi,
6. wymagania dotyczące obsługi błędów.

### Krok 4. Uruchom i sprawdź wynik

Po uruchomieniu skryptu sprawdź:

- czy użyto właściwej gry,
- czy liczba przetworzonych losowań jest prawidłowa,
- czy wynik nie miesza pul liczb,
- czy dokument został zapisany we wskazanym miejscu,
- czy raport jest czytelny i kompletny.

<!-- ZRZUT 05: wybór aktywnej gry i zakresu analizy -->

![Wybór danych do analizy](website/assets/screens/05-wybor-gry-i-zakresu.png)

[↑ Wróć na górę](#spis-treści)

## Przykład: raport częstości liczbowych

Przykładowy cel:

> Zlicz wystąpienia każdej liczby w ostatnich 100 losowaniach aktywnej gry. Posortuj wynik malejąco i zapisz raport w nowym dokumencie.

Przepływ pracy wygląda następująco:

1. Odczytaj aktywną grę.
2. Pobierz zakres ostatnich 100 losowań.
3. Odróżnij liczby główne od dodatkowych.
4. Policz wystąpienia.
5. Posortuj wynik według liczby wystąpień.
6. Utwórz dokument z raportem.
7. Zapisz podsumowanie i liczbę analizowanych rekordów.

Przykład ilustruje typowe połączenie:

- funkcji programu,
- własnej logiki użytkownika,
- biblioteki języka Python,
- zapisu wyniku do interfejsu LottoCAD2.

<!-- ZRZUT 06: gotowy raport częstości w edytorze -->

![Przykładowy raport częstości liczbowych](website/assets/screens/06-raport-czestosci.png)

## Asystent AI

Asystent AI LottoCAD2 pomaga przygotować, poprawić lub objaśnić skrypt. Użytkownik opisuje zadanie własnymi słowami, a model otrzymuje kontekst AppApi oraz wybrane przykłady.

Program może łączyć się z:

- lokalnym modelem uruchamianym przez **Ollama**,
- zewnętrznym API zgodnym z OpenAI Chat Completions.

### Przed wstawieniem kodu

Asystent może sprawdzić:

- poprawność składni,
- znane nazwy wywołań AppApi,
- ogólne problemy związane z użyciem interfejsu.

Wykonana walidacja nie uruchamia skryptu i nie zastępuje testu logicznego. Model może nadal zaproponować niewłaściwe parametry, niezrozumiałą regułę analizy lub błędny algorytm. Kod należy przeczytać, sprawdzić na małym zakresie danych i dopiero wtedy wykorzystać w dalszej pracy.

<!-- ZRZUT 07: asystent AI, pole promptu, dostawca modelu i przyciski działania -->

![Asystent AI w LottoCAD2](website/assets/screens/07-asystent-ai.png)

Asystent AI mnie zaskoczył — wybrał prezentację w uniwersalnej tabeli HTML w oknie wywoływanym przez skrypt, aby w sposób komunikatywny wyświetlić histogram par. Zaznaczając w oknie wybrane pary, można je pobrać...

![Asystent (wynik) AI w LottoCAD2](website/assets/screens/071-wynik-asystent-ai.png)

### Prywatność

Tryb lokalny komunikuje się z Ollama działającym na komputerze użytkownika. Przy korzystaniu z zewnętrznego dostawcy polecenie, kod i kontekst AppApi są wysyłane do wybranego serwera. Przed wysłaniem interfejs pokazuje ostrzeżenie dotyczące danych.

Klucz API nie jest zapisywany w ustawieniach aplikacji. Prompt, kod i odpowiedź mogą natomiast zostać zachowane w stanie roboczym asystenta, dlatego nie należy umieszczać w nich haseł, kluczy ani innych danych poufnych.

## Analizy i prognozy

LottoCAD2 udostępnia szereg metod i narzędzi wspierających eksperymenty z historią gier liczbowych.

### Częstotliwości

Obliczanie liczby wystąpień pojedynczych liczb, ich sortowanie oraz wyszukiwanie wartości najczęstszych i najrzadszych.

### Przejścia i Markov

Analiza kolejności i przejść może wskazywać, które wartości były częściej obserwowane po wcześniejszych wydarzeniach. Wynik jest rankingiem według wybranej metody — nie miarą pewności przyszłego losowania.

### AMS

Metoda AMS oraz raporty paczek pozwalają budować zestawienia dla zadanych parametrów i prezentować je w kolorowanym raporcie. Wyniki mogą być przekazywane do edytora i dalej analizowane. Nazwę metody (Analiza Mocno Słabych) wymyślił Pan Mieczysław — niestety ze starej gwardii, grającej już w lotto w niebie...

<!-- ZRZUT 08: raport AMS z kolorowaniem i podsumowaniem -->

![Raport analizy AMS](website/assets/screens/08-raport-ams.png)

[↑ Wróć na górę](#spis-treści)

### ExpGen, odstępy i wskaźniki

AppApi obejmuje również:

- generator ExpGen,
- analizę odstępów między wystąpieniami,
- wskaźniki i średnie ruchome,
- RSI,
- MACD,
- nachylenie i wybrane miary szeregu.

Zakres, interpretacja oraz przydatność metody zależą od danych i założeń użytkownika.

> Lotto i inne gry liczbowe pozostają grami losowymi. Analizy mogą porządkować dane i wspierać eksperymenty, ale nie gwarantują trafienia ani wygranej.

## Filtry, generatory i systemy skrócone

LottoCAD2 zachowuje obszary znane użytkownikom poprzedniej wersji:

- **filtry** — odrzucanie lub wybieranie układów według zadanych warunków,
- **generatory kombinacji** — tworzenie układów według wskazanego wzorca,
- **systemy skrócone** — praca z grupami zakładów zamiast pełnej kombinacji,
- **analizy wyników** — sprawdzanie, zestawianie i eksport danych.

Własny skrypt może łączyć dane programu z dodatkowymi regułami, bibliotekami Pythona lub PHP i własnym formatem wyniku.

<!-- ZRZUT 09: okno generatora kombinacji i ustawienia filtrów -->

![Generator kombinacji i filtry](website/assets/screens/09-generator-filtry.png)

Wybrany jest sposób generacji "wykładnicza" tzn szansa na wylosowanie liczby, jest wykładniczo proporcjonalna do wykładnika potęgi (tu: 5). Potęga równa zero daje generację w pełni losową, ponieważ każda liczba podniesiona do potęgi zerowej równa się jeden. Potęgi dodatnie faworyzują liczby gorące, a ujemne wybierają częściej liczby zimne. Widać to w oknie „Wyniki generacji” — przy potędze 5 podświetlenia stają się czerwone...

### Generator pokryć

**Baza danych → Generator pokryć (CoverEngine)...** tworzy na Twoim komputerze własne systemy skrócone. Podajesz, na ile liczb grasz, ile liczb ma zakład, ile z nich ma zostać wylosowanych i jakie trafienie ma być wtedy zagwarantowane.

Przykład: 7 liczb w zakładach po 5 to 9 zakładów zamiast 21. Gdy wylosowane zostaną 4 z Twoich 7 liczb, przynajmniej jeden zakład zawiera wszystkie cztery.

- **Trzy tryby pracy**: Szybki start, Ulepszanie LNS i Bicie rekordu (Anneal). Każdy kolejny zaczyna od najlepszego zapisanego wyniku.
- **Obliczenia w tle**: widać postęp, a **Stop** zwraca najlepszy dotychczasowy system.
- **Własne liczby**: program podstawia liczby z głównego pola losowań i wysyła zakłady do panelu Master lub Slave.
- **Sprawdzanie gwarancji**: tabela gwarancji powstaje także dla systemu wklejonego lub wczytanego z edytora.

Opis okna: [Generator pokryć](okna-narzedziowe/cover-generator.md). Gotowe systemy wyszukuje [Baza pokryć La Jolla](okna-narzedziowe/layolla.md).

### Kalkulator systemów

**Baza danych → Kalkulator systemów...** podaje liczbę zakładów i koszt systemu pełnego, strefowego i składanego (Keno, Multi Multi). System pełny i strefowy można od razu rozpisać z własnych liczb do edytora, najwyżej 200 000 wierszy naraz, z opcjonalnym filtrem MultiTwardym.

Zakładka **Zakres Rank** generuje kombinacje o numerach od X do Y. Opis okna: [Kalkulator systemów](okna-narzedziowe/system-calculator.md).

### Histogram Rank

**Baza danych → Histogram Rank...** pokazuje, jak numery dawnych losowań rozkładają się w przedziałach i czy rozkład odbiega od równomiernego. Podwójny klik przybliża wybrany przedział, a jego zakres można wysłać do Kalkulatora systemów. Opis okna: [Histogram Rank](okna-narzedziowe/rank-histogram.md).

[↑ Wróć na górę](#spis-treści)

## Tabele i prezentacja wyników

Jeżeli wynik najlepiej przedstawia tabela, skrypt może przekazać dane do osobnego okna `UI.ShowTable`. Możliwe jest także:

- zapisanie raportu tekstowego,
- pokolorowanie wybranych linii,
- utworzenie nowego dokumentu,
- wskazanie pliku wynikowego,
- przygotowanie danych do dalszego przetwarzania.

Tabele pozwalają szybko przejrzeć rekordy, a wynik zaznaczenia może zostać przekazany do pracy w edytorze.
Zauważyliscie jak wysłałem prompt do agenta AI z prośbą :
```plaintext
Stwórz skrypt w Pythonie korzystając z szablonu zawartego w przykładach plik: szablon_appapi.py.
Szablon wyjaśnia działanie specyficznych poleceń  appapi.
Skrypt ma wyświetlić histogram częstości  dla 500 najczęstszych par liczb ze 1000 losowań wstecz. 
Offset=0, Back=1000.
```
AI momentalnie odpowiedział skryptem i co zaskakujące sam AI wybrał najlepszy jego zdaniem sposób prezentacji wizualnej. Skorzystał z appapi i tabeli "UI.ShowTable".

```python
import json
from itertools import combinations
from collections import Counter

# Pobranie aktywnej gry (przydatne np. do określenia rozmiaru puli, ale nie jest wymagane)
game = appapi.call("Game.GetActive")

# Ustawienie zakresu: najnowsze 1000 losowań
rng = {"offset": 0, "back": 1000}

# Pobranie losowań
draws = appapi.call(
    "Analysis.GetSlice",
    offset=rng["offset"],
    back=rng["back"]
)

# Zliczanie wszystkich nieuporządkowanych par liczb w losowaniach
pair_counter = Counter()
for draw in draws:
    numbers = draw.get("numbers", [])
    # jeżeli w losowaniu jest mniej niż 2 liczby, pomijamy
    if len(numbers) < 2:
        continue
    for a, b in combinations(sorted(numbers), 2):
        pair_counter[(a, b)] += 1

# Najczęstsze 500 par
top_pairs = pair_counter.most_common(500)

# Przygotowanie danych do wyświetlenia w tabeli
table_data = [
    {"Pair": f"{a}-{b}", "Count": cnt}
    for (a, b), cnt in top_pairs
]

# Wyświetlenie tabeli
appapi.call(
    "UI.ShowTable",
    data=table_data,
    title="Top 500 najczęstszych par (ostatnie 1000 losowań)",
    format="objects"
)

```

<!-- ZRZUT 10: tabela JSON lub wyniki w niemodalnym oknie -->

![Tabela wyników w LottoCAD2](website/assets/images/tabela-wynikow.webp)

[↑ Wróć na górę](#spis-treści)

## Projektowanie i drukowanie kuponów

LottoCAD2 zawiera funkcje związane z przygotowaniem układów do druku. Dostępne materiały opisują:

- projektant i opcje kuponu,
- podgląd wydruku,
- wybór drukarki,
- pracę na formacie A4,
- obsługę Lottomatu,
- kalibrację układu,
- ustawienia znaczników,
- generowanie podglądu PDF.

Przed drukiem na rzeczywistym kuponie należy sprawdzić:

1. właściwy rodzaj blankietu,
2. format strony,
3. marginesy,
4. orientację,
5. położenie znaczników,
6. skalę wydruku,
7. wynik na wydruku próbnym.

<!-- ZRZUT 11: panel projektanta i ustawień druku kuponu -->

![Projektant i ustawienia druku kuponów](website/assets/screens/11-projektant-kuponu.png)

<!-- ZRZUT 12: próbny wydruk lub podgląd PDF z widoczną kalibracją -->

![Podgląd i kalibracja wydruku](website/assets/screens/12-podglad-druku.png)

Każda drukarka może pracować z innymi tolerancjami mechanicznymi. Pomyślny podgląd nie zastępuje próby na papierze ani sprawdzenia zgodności z kuponem.

## Wirtualne kupony i progresja

**[Bet Poligon](okna-narzedziowe/bet-poligon.md)** to wirtualna kolektura: kupony są zawierane na niby i rozliczane z prawdziwymi losowaniami, późniejszymi niż chwila zawarcia. „Rachunek Prawdy” podaje wirtualne wydatki, wygrane i bilans. W trybie Piaskownicy można zmieniać zawarte kupony i sprawdzać je na dowolnej liczbie losowań.

**[Kalkulator Gry Progresywnej](okna-narzedziowe/progression-calc.md)** pokazuje, jak rosną stawki i koszty progresji w Multi Multi i Keno. Symulacja 1000 serii podaje, ile z nich kończy się na limicie strat.

Oba okna otwierasz z menu **Baza danych**. Nie łączą się z kolekturą i nie przyjmują prawdziwych zakładów.

[↑ Wróć na górę](#spis-treści)

## Okna narzędziowe HTML/JavaScript

Wiele okien LottoCAD2 (filtry, prognozy, tabele, generator kombinacji, asystent AI, projektant kuponów, generator pokryć, Bet Poligon i inne) to strony HTML/JavaScript osadzone w WebView2, które wymieniają z programem komunikaty JSON. Mechanizm komunikacji i opis każdego okna znajdziesz w osobnych stronach: [Okna narzędziowe – przegląd](okna-narzedziowe/README.md).

Okna zapamiętują położenie, rozmiar i powiększenie (Ctrl + kółko myszy) osobno dla każdej gry.

## Instalacja, dane i język

Ta część opisuje instalator wersji testowej. Program nie jest jeszcze publicznie dostępny.

### Wymagania

| Składnik | Kiedy jest potrzebny |
|---|---|
| Windows 10/11 (64-bit) | zawsze |
| Microsoft Edge WebView2 Runtime | do okien narzędziowych; instalator ostrzega, gdy go brakuje |
| Python 3.12 (64-bit) | tylko do skryptów w Pythonie; PHP jest wbudowane |

Pythona można doinstalować później i wpisać ścieżkę do `python312.dll` w `%APPDATA%\LottoCAD2\config.json` (pole `PythonDllPath`; znak `\` zapisz jako `\\` albo `/`).

### Pierwsze uruchomienie

- Instalator działa dla bieżącego użytkownika Windows i przygotowuje ustawienia, definicje gier, strony okien oraz dwa przykładowe skrypty Pythona.
- Przyciętą bazę La Jolla (ok. 323 MB) można odznaczyć.
- **Baza startowa nie zawiera historii losowań.** Wybierz grę, a potem **Plik → Menedżer gier → Uaktualnij losowania** albo **Baza danych → Importuj losowania z aktywnego edytora...**.

### Aktualizacja i odinstalowanie

Ponowna instalacja nie nadpisuje ustawień ani baz. Odinstalowanie usuwa program, ale zostawia dane w `%APPDATA%\LottoCAD2`. Katalog ten można usunąć ręcznie, jeśli dane nie są już potrzebne.

### Język interfejsu

Program działa po polsku i po angielsku. Język zmienisz w **Widok → Opcje programu... → Język interfejsu**, a zmiana zadziała po ponownym uruchomieniu. Ustawienie automatyczne wybiera polski na polskim systemie, a angielski na pozostałych. Liczby, daty i pliki CSV nie zmieniają formatu.

[↑ Wróć na górę](#spis-treści)

## Bezpieczeństwo skryptów

LottoCAD2 nie działa jako piaskownica ani izolowane środowisko skryptowe. Kod uruchamiany w Pythonie lub PHP może wykonywać operacje dostępne procesowi programu.

Dlatego:

- uruchamiaj wyłącznie kod, któremu ufasz,
- czytaj skrypty wygenerowane przez AI,
- nie wklejaj haseł i kluczy do promptów,
- sprawdzaj, do jakich plików i usług kod uzyskuje dostęp,
- testuj skrypty na kopii danych,
- najpierw stosuj mały zakres analizy.

Program przechowuje skrót SHA-256 skryptu i może poprosić o potwierdzenie zaufania. Ochrona ta pomaga rozpoznawać zmieniony kod, ale nie ogranicza jego działania po uruchomieniu.

## Obsługa błędów

AppApi przekazuje błędy bezpośrednio do skryptu:

- w Pythonie jako `RuntimeError`,
- w PHP jako `RuntimeException`.

Komunikat może zawierać kod oraz opis przyczyny. W skryptach warto obsługiwać nieoczekiwane dane, pusty zakres, błędny parametr, brak dokumentu docelowego i problemy z dostępnymi bibliotekami.

## Ważne zasady pracy z danymi

### Odróżniaj pule liczb

Losowanie może zawierać liczby główne i dodatkowe. Przed rozpoczęciem analizy sprawdź strukturę aktywnej gry i wskaż właściwy zestaw wartości.

### Sprawdzaj zakres

Najpierw pobierz niewielki fragment historii i potwierdź, że dane mają oczekiwany format. Dopiero później uruchamiaj całą analizę.

### Nie traktuj wartości cache jak bazy

Operacje dopisujące i zastępujące dane cache pracują w pamięci. Nie są automatycznym zapisem losowania do bazy.

### Potwierdzaj parametry metody

Katalog AppApi może rozwijać się wraz z wersją programu. Aktualny zestaw metod i ich sygnatur należy sprawdzić w `System.Help` lub aktualnym przewodniku.

### Analiza nie jest gwarancją

Wyniki historyczne opisują przeszłość. Metoda statystyczna, wskaźnik, ranking lub prognoza nie zmienia losowego charakteru przyszłych zdarzeń.

## Najczęstsze pytania

### Czy muszę umieć programować?

Nie, aby korzystać z gotowych funkcji programu. Podstawy języka ułatwią jednak tworzenie i rozbudowę własnych narzędzi. Asystent AI może przygotować pierwszy kod, ale użytkownik powinien przejrzeć i zrozumieć kluczowe elementy rozwiązania.

### Dlaczego wybór między Pythonem a PHP?

Python oferuje bogaty ekosystem bibliotek analitycznych. PHP pozostaje dobrym wyborem dla użytkowników poprzedniego LottoCAD-a oraz osób mających istniejące skrypty i doświadczenie w tym języku.

### Czy skrypt AI jest automatycznie bezpieczny?

Nie. Walidacja LottoCAD2 może wykryć część błędów, ale nie uruchamia kodu ani nie potwierdza jego bezpieczeństwa.

### Czy mogę tworzyć własne raporty?

Tak. Wyniki mogą być zapisane jako tekst, tabela, raport z kolorowanymi liniami albo dane przekazane do kolejnego skryptu.

### Czy można pracować jednocześnie nad kodem i wynikiem?

Tak. Do tego służy układ paneli master i slave oraz możliwość dokowania wielu edytorów.

### Czy LottoCAD2 gwarantuje wygraną?

Nie. Program służy do eksperymentów, analiz i organizacji pracy. Żadna funkcja analityczna nie może zagwarantować wyniku przyszłego losowania.

## Spróbuj LottoCAD2

LottoCAD2 oddaje użytkownikowi przestrzeń, jakiej potrzebuje prawdziwy warsztat: nie tylko uruchomienie przygotowanej wcześniej funkcji, lecz możliwość sformułowania własnego pomysłu i przekształcenia go w działające rozwiązanie.

PHP, Python, AppApi, asystent AI oraz dwa panele edytorów tworzą warsztat, w którym można:

- analizować historię,
- budować filtry,
- generować układy,
- tworzyć raporty,
- pracować z systemami skróconymi,
- przygotowywać kupony,
- rozwijać własne pomysły bez czekania na dodanie kolejnego okna.

**Twój pomysł + AppApi + AI — LottoCAD2 daje Ci narzędzia do jego realizacji.**

## Źródła materiału

Dokument opracowano na podstawie chronologicznych podsumowań prac budowlanych programu oraz następujących materiałów referencyjnych:

- [`wiedza/AppApi.md`](wiedza/AppApi.md)
- [`wiedza/AppApi_compact.md`](wiedza/AppApi_compact.md)
- [`wiedza/szablon_appapi.md`](wiedza/szablon_appapi.md)
- [`okna-narzedziowe/README.md`](okna-narzedziowe/README.md)


Materiał odróżnia działające mechanizmy od prototypów i historycznych planów. Stan konkretnych funkcji powinien zostać porównany z wydaniem programu używanym przy nagrywaniu zrzutów ekranu.

[↑ Wróć na górę](#spis-treści)

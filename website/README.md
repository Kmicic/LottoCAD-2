# Strona lottocad.pl

Statyczna strona programu LottoCAD2: HTML, CSS i trochę JavaScriptu. Nie wymaga budowania ani instalacji. Otwórz `index.html` w przeglądarce.

Jedyny wyjątek to `kontakt.php`, który wysyła wiadomości z formularza i wymaga serwera z PHP 8.

## Pliki

- `index.html`, `funkcje.html`, `asystent-ai.html`, `zastosowania.html`, `galeria.html`, `pobieranie.html`, `pomoc.html`, `kontakt.html`
- `kontakt.php`: wysyłka formularza z `kontakt.html`
- `kontakt-config.php`: prywatne ustawienia formularza, **poza repozytorium**; wzór to `kontakt-config.example.php`
- `assets/css/style.css`: wygląd
- `assets/js/main.js`: menu na telefonie, galeria, kopiowanie poleceń, wysyłka formularza
- `assets/images/`: znak, obraz podglądu dla mediów społecznościowych (`og.png`) i zrzuty na stronę
- `assets/screens/`: **oryginalne zrzuty dla dokumentacji `.md`**; strona ich nie używa

## Wgrywanie na serwer

Skopiuj do katalogu strony pliki `*.html`, `kontakt.php`, własny `kontakt-config.php` oraz `assets/css`, `assets/js` i `assets/images`.
Nie wgrywaj `assets/screens/` ani `README.md`: oryginalne zrzuty zawierają m.in. ścieżki z nazwą użytkownika.

Nazwy nowych plików zapisuj małymi literami, bez polskich znaków i spacji.

## Formularz kontaktowy (`kontakt.php`)

**Konfiguracja.** Skopiuj `kontakt-config.example.php` jako `kontakt-config.php`, uzupełnij go i wgraj na serwer obok `kontakt.php`. Git ignoruje ten plik, więc po sklonowaniu repozytorium trzeba utworzyć go od nowa. `adres_docelowy` to skrzynka, na którą mają trafiać wiadomości, a `adres_nadawcy` musi być z domeny strony. Bez pliku lub z błędnym adresem formularz zgłasza błąd i niczego nie wysyła. Adres osoby piszącej trafia tylko do `Reply-To`, więc w Gmailu wystarczy kliknąć „Odpowiedz”.

**Wymagania.** PHP 8.0 lub nowszy z rozszerzeniem `mbstring` i działającą funkcją `mail()`. Załóż w panelu hostingu skrzynkę lub alias `noreply@lottocad.pl`, bo część hostingów odrzuca nieistniejących nadawców.

**Test na serwerze**

1. Wgraj pliki. Jeśli masz SSH, sprawdź składnię: `php -l kontakt.php`.
2. Otwórz `https://beta.lottocad.pl/kontakt.html` i wyślij wiadomość z polskimi znakami.
3. Sprawdź skrzynkę, także folder Spam. „Odpowiedz” powinno wskazać adres wpisany w formularzu.
4. Wyłącz JavaScript i wyślij ponownie. Po powrocie na stronę powinien pojawić się komunikat o wysłaniu.

**Gdy wiadomość nie dochodzi**

- Strona pokazuje błąd: zajrzyj do dziennika błędów PHP i poszukaj wpisu „kontakt.php”. Jeśli hosting nie pozwala ustawić nadawcy koperty, zmień `USTAW_KOPERTE` w `kontakt.php` na `false`.
- Strona pokazuje sukces, a poczty nie ma: serwer przyjął wiadomość, ale jej nie dostarczył. Sprawdź w DNS domeny rekordy SPF i DKIM; SPF musi obejmować serwer hostingu. W Gmailu wynik pokaże „Pokaż oryginał”.

**Spam.** Gdy bot wypełni ukryte pole `website_url`, skrypt udaje sukces i niczego nie wysyła. Skrypt nie ogranicza liczby wiadomości z jednego adresu IP. Jeśli spam się pojawi, włącz limit w panelu hostingu.

## Podmiana zrzutu

Każdy zrzut ma pełną wersję `nazwa.webp` i miniaturę `nazwa-640.webp` (640 px szerokości). Obrazy węższe niż 640 px nie mają miniatury. Podmień pliki pod tą samą nazwą. Jeśli zmieniły się wymiary, popraw `width`, `height` i szerokość w `srcset` na stronach, które używają obrazu.

Przed publikacją wykadruj ścieżki, pulpit oraz logotypy gier.

## Gdy program będzie gotowy

1. Wgraj instalator, np. do `download/`.
2. W `pobieranie.html` znajdź komentarz `PRZYCISK POBIERANIA` i podmień przycisk nad nim, np. `<a class="btn primary" href="download/lottocad2-setup.exe">Pobierz LottoCAD2</a>`.
3. Zmień „wkrótce dostępny” we wszystkich plikach HTML, także w stopce, w `og.png` i w odpowiedzi na pytanie w `pomoc.html`.

Menu i stopka są powtórzone w każdym pliku HTML. Zmianę trzeba wprowadzić we wszystkich.

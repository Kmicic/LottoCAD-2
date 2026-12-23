# LottoCAD2: zasady pracy w repozytorium

Repozytorium zawiera dokumentację programu LottoCAD2 oraz jego stronę promocyjną (`website/`, docelowo https://lottocad.pl). Dokumentację co tydzień aktualizuje osobny agent.

## Zakres zmian

- Pracuj wyłącznie w `website/`.
- Tylko do odczytu, bez edycji, przenoszenia i usuwania:
  - dokumentacja `.md` poza `website/` (m.in. `README.md`, `okna-narzedziowe/`, `wiedza/`),
  - `website/assets/screens/`: linkuje do niego dokumentacja.
- Zrzuty na stronę to wykadrowane kopie w `website/assets/images/`, bez ścieżek z nazwą użytkownika, pulpitu i logotypów gier.

## Technologia

- Czysty HTML5, CSS3 i vanilla JS. Bez frameworków, kroku budowania i zasobów z zewnętrznych serwerów.
- Hosting działa na Linuksie: nazwy plików małymi literami, bez polskich znaków i spacji (używaj myślników).
- Linki wewnętrzne są względne i nie wychodzą poza `website/`. Strona ma działać także po otwarciu z dysku. Pełny adres domeny tylko w `canonical` i Open Graph.
- Menu i stopka są powtórzone w każdym pliku HTML: zmieniaj je we wszystkich.

## Wygląd i język

- Ciemny motyw „stołu kreślarskiego”: granatowe tło z siatką CAD, złote akcje, błękitne linki i narożniki. Kolory są w zmiennych w `website/assets/css/style.css`.
- Czerwień i błękit w parze oznaczają tylko liczby gorące i zimne.
- Teksty po polsku, zrozumiałe dla osób nieprogramujących. Bez obietnic wygranej.

## Jedyny wyjątek od statycznego HTML

`website/kontakt.php` wysyła wiadomości z `kontakt.html`. Ustawienia czyta z `website/kontakt-config.php`, który jest ignorowany przez Git. Nie commituj go i nie wpisuj jego wartości do innych plików. Wzór: `website/kontakt-config.example.php`.

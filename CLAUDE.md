# LottoCAD2: zasady pracy w repozytorium

Repozytorium zawiera dokumentację programu LottoCAD2 oraz jego stronę promocyjną (`website/`, docelowo https://lottocad.pl). Dokumentację aktualizuj w miarę pojawiania się podsumowań w projekcie repozytorium katalogu prokektu C:\Users\wojte\source\repos\LottoCAD2\docs\Codex

## Zakres zmian
- Pracuj przy rozwoju dokumentacji
- Pracuj przy rozwoju strony internetowej w `website/`.
- Tylko do odczytu, bez edycji, przenoszenia i usuwania: `website/assets/screens/` (linkuje do niego dokumentacja).
- Zrzuty na stronę to wykadrowane kopie w `website/assets/images/`, bez ścieżek z nazwą użytkownika, pulpitu i logotypów gier.

## Źródło wiedzy o programie

Fakty o programie bierz z katalogu projektu `%USERPROFILE%\source\repos\LottoCAD2` i jego podkatalogów. To osobne repozytorium: tylko do odczytu.

- Najważniejszy jest `docs/` z podkatalogami, zwłaszcza `docs/Codex/`: podsumowania kolejnych wdrożeń. Nowsze mają część „Dla użytkownika”, dobrą jako podstawa tekstów na stronę.
- O kolejności wdrożeń decyduje data w nazwie pliku (np. `podsumowanie20261222-014000.md`, `2026-12-24_systems-podsumowanie.md`), a gdy jej brak, data utworzenia pliku. Nie kieruj się datą modyfikacji. Gdy opisy się różnią, obowiązuje nowszy.
- Specyfikacja, plan lub propozycja to jeszcze nie wdrożenie. Na stronie opisuj tylko funkcje, które podsumowania potwierdzają jako działające w programie. W razie wątpliwości sprawdź kod.
- Pomijaj `bin/`, `obj/`, `.vs/` i `publish/`. Nie zaglądaj do `AppData/`: to dowiązanie do prywatnych danych programu.
- Nie przenoś na stronę kodu źródłowego, lokalnych ścieżek ani nazw klas.

## Technologia
- W dokumentacji format *.md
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

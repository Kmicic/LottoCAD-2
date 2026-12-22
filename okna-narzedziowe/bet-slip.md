# Projektant kuponów (BetSlip)

[← Okna narzędziowe](README.md)

## Przeznaczenie

Graficzny edytor układu kuponu (płótno `fabric.js`): na tle skanu kuponu użytkownik rozmieszcza panele (siatki liczb, pola tekstowe, markery OMR itp.), zapisuje układ w bazie, a następnie nanosi na kupon zakłady z aktywnego edytora. Układ można zapisać w bazie gry albo w pliku JSON.

## Jak otworzyć

- Menu **Plik → Drukowanie → Projektant kuponów...** (`MainForm.ShowBetSlipDesigner()`). Wymaga aktywnej gry – inaczej komunikat „Najpierw wybierz grę LottoCAD# z menu głównego.”. Okno jest niemodalne i jednokrotne (przy ponownym wywołaniu jest tylko aktywowane).
- Po otwarciu okna staje się aktywna pozycja **Plik → Drukowanie → Testuj kupon (z aktywnego edytora)** (`PrintBetsFromActiveEditor`); po zamknięciu okna jest znowu wyszarzona. Pozycja czyta linie aktywnego edytora (liczby rozdzielone spacją, przecinkiem lub średnikiem; jedna linia = jeden zakład) i wysyła je do okna (`LoadBetsToPrint`). Przy braku liczb: „Nie znaleziono żadnych liczb w aktywnym edytorze.”.

Tytuł okna: „Projektant Kuponów (BetSlip)”, 1024×768. Konstruktor przyjmuje `gameId` aktywnej gry. Strona ładowana jest z pliku `%APPDATA%\LottoCAD2\html\BetSlip\index.html`.

## Funkcje i opcje

Po lewej płótno (`#ticketCanvas`), po prawej panel „inspektora” z sekcjami:

**💾 Projekt (plik / baza gry)** – pole **Nazwa projektu**, przyciski **Nowy**, **Odczytaj z pliku**, **Zapisz w pliku**, **Zapisz do bazy gry** (wymaga nazwy: „Wpisz nazwę projektu na górze!”). Plik wybiera się w oknie zapisu/odczytu zaczynającym w `%APPDATA%\LottoCAD2\bets_store` (zapis UTF-8 bez BOM, nazwa `<nazwa>_lottocad.json`; odczyt sprawdza, że plik jest obiektem JSON). Przy niezapisanych zmianach okno pyta: Do pliku / Do bazy gry / Nie zapisuj / Anuluj (wg podsumowań z 2026-12-18…20; szczegóły działania `Nowy` wymagają weryfikacji w `index.html`). Wersja okna ze zrzutów `projektant-kuponow-*.png` ma jeszcze starsze sekcje „Drukowanie Kuponów” i „Baza Kuponów (SQLite)”.

**Drukowanie z okna usunięto** – sekcji „Drukowanie Kuponów” (Drukuj kupony / Kupony do PDF) i akcji `Editor.Print` oraz `Editor.ExportPdf` już nie ma (podsumowanie z 2026-12-20). Wydruk kuponów odbywa się z menu **Plik → Drukowanie** (patrz [Drukowanie](print-config.md)). Zamiast nich między płótnem a inspektorem jest uchwyt zmiany szerokości inspektora (min. 300 px; płótno min. 250 px; dwuklik = 450 px; szerokość zapamiętana w `localStorage`).

**📄 Kupon (Papier / Skan)** – strefa przeciągania skanu (PNG/JPG lub JSON projektu), **Lub wybierz plik**, **Obetnij obraz (Crop)**, **Zresetuj Widok (1:1)**, pola **Szer. papieru** (domyślnie 83.0 mm) i **Wys. papieru** (174.0 mm), **Kalibruj wg. zaznaczenia (Marker)** (liczy skalę mm/px z zielonej ramki), przełącznik **Marker wydruku (Pokaż/Ukryj)** oraz pola **Szer. Pola** (3.0), **Wys. Pola** (8.0), **Skala Markera** (0.50).

**🎛️ Zaznaczony Panel** – po zaznaczeniu panelu: **Tag / Nazwa**, **Typ panelu** (Panel typowań, dodatkowy, systemu, stawki, losowań, skreśleń, Kod kreskowy, Znaczniki (OMR), Panel Markerów ID (OMR), Pole tekstowe), geometria (**X, Y, Szerokość, Wysokość**), właściwości siatki (**Ilość pól** domyślnie 49, **Wierszy** 10, **Kolumn** 5, **Kierunek** kolumnami/wierszami, **Maska (CellMap)** – np. `1,2,-,4,5`, ciągi `1..5`, puste `-`/`_`), a dla pola tekstowego: tekst, czcionka, kolor, justyfikacja, rozmiar i waga. Bez zaznaczenia widoczne są przyciski **+ Dodaj Panel** i **+ Dodaj Pole Tekstowe**. Błąd składni maski wyświetla komunikat z listą dozwolonych zapisów.

**🗂️ Lista Paneli i Wyrównanie** – przyciski: Do lewej, Do góry, Szerokość, Wysokość, Roz. Poz., Roz. Pion. (wzorzec: panel o najmniejszym tagu; wymagane zaznaczenie co najmniej 2 paneli – Drag lub SHIFT), lista obiektów z możliwością blokowania panelu (kłódka 🔒/🔓; zablokowany panel wymaga odblokowania przed edycją), przyciskiem klonowania 📑 (kopia przesunięta o 30 mm w prawo i w dół z unikalnym tagiem `_kopia`; źródło pozostaje zablokowane) i linkiem blokady wszystkich obiektów w nagłówku listy. Zaznaczenie zakresu z Shift pomija panele zablokowane. Tytuł okna pokazuje „powiększenie okna: NNN%”. (Zachowanie według podsumowań z 2026-12-18…20 oraz historii commitów.)

Naniesienie zakładów (`drawBetsOnPanels` w `AppData\html\appapi.js`): dla kolejnych zakładów używane są kolejne panele typu „Panel typowań”; każda liczba (nie większa niż „Ilość pól” panelu) jest rysowana jako czarny prostokąt (marker) w obliczonej komórce, z użyciem wymiarów i skali markera oraz skali mm/px.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Ogólny mechanizm opisuje [README.md](README.md). Strona korzysta z `../webview-bridge.js` i `../appapi.js`. Obsługa po stronie C#: `Forms\BetSlipForm.cs` (`HandleMessageAsync`).

| Kierunek | `action` | `payload` | Odpowiedź / efekt |
|---|---|---|---|
| JS→C# | `Editor.SaveCouponLayout` | `{ name: string, layout: obiekt }` | Zapis do `CouponLayouts` (UPSERT po `Name`, z `GameId` aktywnej gry; tabela tworzona w razie potrzeby). Odpowiedź `{ message: "Zapisano poprawnie" }`; host pokazuje też okno „Sukces”. Brak nazwy → błąd „Brak nazwy kuponu.” |
| JS→C# | `Editor.SaveProjectFile` | `{ name, layout }` | Okno „Zapisz projekt kuponu” (start w `bets_store`); odpowiedź `{ saved: false }` po anulowaniu, albo `{ saved: true, path, name }` |
| JS→C# | `Editor.OpenProjectFile` | `{}` | Okno „Odczytaj projekt kuponu”; odpowiedź `{ opened: false }` albo `{ opened: true, path, name, layout }`; plik niebędący obiektem JSON → błąd |
| C#→JS | `Editor.LoadCouponLayout` | `{ name: string, layout: obiekt }` – po załadowaniu strony, jeśli w `CouponLayouts` istnieje układ dla `GameId` (pierwszy rekord) | JS wczytuje układ i wpisuje nazwę w pole „Nazwa projektu” |
| C#→JS | `Editor.RenderBets` | `{ bets: number[][] }` – po załadowaniu strony lub po `LoadBetsToPrint`, o ile lista zakładów jest niepusta | JS nanosi markery na panele typowań |

Dowolna inna akcja → błąd „Nieznana akcja: …”. Po `Editor.SaveCouponLayout` okno zgłasza zdarzenie `LayoutSaved(gameId)`; program odświeża wtedy panel Drukowanie (`PrintConfigDockContent.Reload()`).

Przykład – zapis układu (JS → C#, `AppData\html\BetSlip\index.html`):

```js
const payloadData = { name: tplName, layout: buildProjectJson() };
let result = await sendMessageToHost("Editor.SaveCouponLayout", payloadData);
```

Struktura `layout` (z `buildProjectJson`): `paper` (`width`, `height`, `physicalWidth`, `physicalHeight`, `markerWidth`, `markerHeight`, `markerScale`, `mmPerPxX`, `mmPerPxY`), `panels` (obiekt `panel_0000…` z polami m.in. `tag`, `type`, `left`, `top`, `width`, `height`, `numbers`, `rows`, `cols`, `direction`, `cellMap`, `locked`), `backgroundImage` (data URL lub `null`), `backgroundTransform`.

Przykład – przekazanie zakładów (C# → JS, `BetSlipForm.SendBetsToHtml`):

```json
{ "action": "Editor.RenderBets", "payload": { "bets": [ [3, 11, 19, 25, 37, 44], [1, 8, 15, 22, 30, 41] ] } }
```

Pliki źródłowe: `Forms\BetSlipForm.cs`, `AppData\html\BetSlip\index.html` (identyczna kopia: `Api\WebViewPages\BetSlip.html`), `AppData\html\appapi.js`.

## Zrzuty ekranu

Okno po wczytaniu skanu kuponu Multi Multi (starszy układ inspektora, z sekcją drukowania):

![Projektant kuponów – okno ze skanem kuponu](../website/assets/screens/projektant-kuponow-1.png)

Kalibracja wg zaznaczenia (zielona ramka na całym kuponie):

![Projektant kuponów – kalibracja ramką](../website/assets/screens/projektant-kuponow-2.png)

Powiększony fragment z markerem pola „1”:

![Projektant kuponów – marker pola](../website/assets/screens/projektant-kuponow-3.png)

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: aktualny inspektor z sekcją „Projekt (plik / baza gry)”, listą obiektów z przyciskiem klonowania 📑 i uchwytem zmiany szerokości inspektora (bez sekcji drukowania).

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: całe okno „Projektant Kuponów (BetSlip)” z wczytanym skanem kuponu na płótnie, kilkoma panelami typowań i prawym panelem inspektora (sekcje Drukowanie, Baza, Kupon, Zaznaczony Panel, Lista Paneli).

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: zaznaczony panel typowań z widoczną sekcją „Zaznaczony Panel” (Typ, geometria, Ilość pól/Wierszy/Kolumn, Kierunek, Maska CellMap).

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: kupon z naniesionymi zakładami (czarne markery w polach) po użyciu „Testuj kupon (z aktywnego edytora)”.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: menu **Plik → Drukowanie** z pozycjami „Projektant kuponów...” i „Testuj kupon (z aktywnego edytora)”.

## Uwagi / czego nie ustalono

- Przycisk **Nowy** (`btn-new-db`) nie ma w `index.html` przypisanej obsługi – jego działania nie ustalono.
- Brak w kodzie akcji wczytania innego układu z bazy po nazwie; host ładuje tylko pierwszy układ dla aktywnej gry (`LIMIT 1`). Wczytanie z dysku odbywa się przez strefę przeciągania / „Lub wybierz plik” (JSON).
- Tabela `CouponLayouts` ma klucz główny `Name`, a przy odczycie filtrowana jest po `GameId`.
- W oknie włączone są menu kontekstowe i narzędzia deweloperskie WebView2.

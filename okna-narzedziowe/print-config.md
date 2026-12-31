# Drukowanie kuponów (panel konfiguracji wydruku)

[← Okna narzędziowe](README.md)

## Przeznaczenie

Panel dokowany „Drukowanie kuponów" służy do ustawienia parametrów wydruku zakładów na kuponie aktywnej gry: trybu wydruku, kalibracji (przesunięcia, skali i rodzaju znaczników) oraz wyboru paneli specjalnych kuponu. Ustawienia są zapisywane osobno dla każdej gry, a przycisk **Drukuj** uruchamia wydruk zakładów z aktywnego edytora.

Wspólny mechanizm komunikacji strony HTML z programem opisuje [README.md](README.md).

### Relacja klas

| Klasa (`Forms\`) | Rola |
|---|---|
| `PrintConfigDockContent` | Dokowana zakładka (`DockContent`, tytuł „Drukowanie kuponów", `PersistId = "PrintConfig"`, `HideOnClose = true`). Pokazuje etykietę „Wybierz grę, aby skonfigurować wydruk.", dopóki nie ustawiono gry. Po pokazaniu tworzy `PrintConfigWebPanel` dla aktualnej gry. Można ją dokować po lewej/prawej/na dole lub zostawić pływającą. |
| `PrintConfigWebPanel` | `UserControl` z kontrolką WebView2 – właściwy panel HTML. Ładuje `https://app.local/print_config/index.html`, obsługuje komunikaty JS i zapisuje stan. |
| `PrintConfigPanel` | Klasyczny panel WinForms pełniący rolę **modelu**: wczytuje układ kuponu (`LayoutJson`) z bazy, buduje listę opcji (`GetOptions`), waliduje i przechowuje stan (`GetState`/`ApplyState`). `PrintConfigWebPanel` trzyma własną, niewidoczną instancję. W `MainForm` istnieje też widoczna instancja (`_printConfigPanel`) – patrz „Uwagi". |
| `PrintConfigForm` | Starsze, samodzielne okno WinForms (przestrzeń nazw `LottoCAD2.Forms`); nie ma w nim WebView2 i nie jest opisywane na tej stronie. |

## Jak otworzyć

- Menu **Drukowanie → Drukuj na kuponach** (skrót **Ctrl+P**) – `MainForm.TogglePrintConfigDock()`. Ponowne wywołanie ukrywa panel. Bez wybranej gry pojawia się komunikat „Najpierw wybierz grę.".
- Panel odtwarza się też z układu dokowania (`PersistId = "PrintConfig"`).
- Zmiana aktywnej gry w programie wywołuje `PrintConfigDockContent.SetGame(...)`, co odtwarza panel dla nowej gry.

Źródło: `Forms\MainForm.cs`, `Forms\PrintConfigDockContent.cs`.

## Funkcje i opcje

Plik HTML: `Api\WebViewPages\PrintConfig.html` (zasób osadzony `LottoCAD.PrintConfig.html`, kopiowany do `%APPDATA%\LottoCAD2\html\print_config\index.html`, jeżeli plik nie istnieje).

**Tryb wydruku** (przełączniki radio)
- **Test / A4** – domyślnie zaznaczony,
- **Lottomat**.

**Kalibracja**
- **Offset X (mm)** i **Offset Y (mm)** – liczby, zakres −50…50, krok 0,1,
- **Skala X (%)** i **Skala Y (%)** – skalowanie położenia znaczników, zakres 80…120, krok 0,1, domyślnie 100 (tylko tryb Lottomat; rozmiar znacznika bez zmian); brak wartości w starym zapisie stanu oznacza 100,
- **Kąt obrotu (°)** – obrót wydruku w trybie Lottomat, domyślnie 0 (zakres sprawdzany w panelu),
- **Skala znacznika** – zakres 0,1…2, krok 0,01. Wartość początkowa pochodzi z `paper.markerScale` układu kuponu, a gdy jej brak – 0,5. Wartość spoza zakresu powoduje błąd wczytania kuponu,
- **Rodzaj skreślenia** – lista: *Krzyżyki* (0), *Wypełnione markery* (1), *Wypełnione kółka* (2),
- podpowiedź: „Znaczniki OMR mają zawsze pełny rozmiar i są drukowane tylko w trybie A4."

**Opcje kuponu** – lista generowana z układu kuponu zapisanego dla gry (tabela `CouponLayouts`). Dla każdego panelu (pomijane są panele typu `panel_typowań`) wyświetlany jest:
- opis typu (np. „Panel dodatkowy", „Panel systemu", „Panel stawki", „Panel losowań", „Panel skreśleń", „Kod kreskowy", „Znaczniki (OMR)", „Panel Markerów ID (OMR)", „Pole tekstowe"),
- pole wyboru z etykietą (tag panelu lub „Panel"),
- dla paneli nie-OMR z więcej niż jednym polem lub z maską `cellMap` – lista wartości do skreślenia (aktywna po zaznaczeniu pola wyboru).

Komunikaty: „Brak kuponu dla tej gry." (gra nie ma zapisanego projektu), „Brak paneli specjalnych w tym szablonie."

**Drukuj** – wysyła stan do programu i uruchamia wydruk; przycisk jest nieaktywny, gdy brak kuponu. Pasek stanu pod przyciskiem pokazuje m.in. „Zapisywanie…", „Opcje zapisane.", „Otwieranie okna drukowania…" oraz błędy.

**Zapis automatyczny** – każda zmiana w formularzu (zdarzenie `change`) wysyła `print_config_save`. Stan zapisywany jest w ustawieniach aplikacji (`PrintConfigStateJson`, słownik wg identyfikatora gry).

Zakres wydruku (zakłady z aktywnego edytora) ustala `MainForm.PrintCouponsCore`: wiersze z liczbami, bez powtórzeń w wierszu; wymagany otwarty edytor z zakładami.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Pliki: C# – `Forms\PrintConfigWebPanel.cs` (`HandleMessageAsync`); HTML – `Api\WebViewPages\PrintConfig.html`. Strona ładuje `../webview-bridge.js` (`sendMessageToHost`).

| Kierunek | action | payload | Odpowiedź |
|---|---|---|---|
| JS → C# | `print_config_ready` | `{}` | `{ gameId, available, options[], state, stateError }`; przy braku kuponu `{ gameId, available:false, options:[] }` |
| JS → C# | `print_config_save` | `{ gameId, state }` | `{}` (stan zapisany w ustawieniach) |
| JS → C# | `print_config_print` | `{ gameId, state }` | `{}` (stan zapisany, potem wywołany wydruk) |
| C# → JS | – | – | Strona nie obsługuje żądań z C# – router zwraca błąd „Nieznana akcja". |

`options[]`: `{ Key, Label, TypeLabel, IsOmr, Values[] }`. `state`: `{ isLottomatMode, offsetX, offsetY, scaleX, scaleY (wg podsumowania; nazwy pól w JSON nie weryfikowano w kodzie C#), angle, markerScale, markStyle, specialMarks{klucz:liczba}, omrPanels[], panelValues{klucz:liczba} }`. Każde żądanie jest odrzucane (`ERROR`), jeśli aktywna gra różni się od gry panelu („Aktywna gra została zmieniona. Otwórz ponownie panel drukowania.") lub `gameId` w payloadzie nie zgadza się z grą panelu. Walidacja stanu (zakresy, istnienie paneli, dozwolone wartości) – `PrintConfigPanel.ApplyState`.

Przykład – wysłanie zapisu (z `PrintConfig.html`):

```js
const payload = { gameId, state: state() };
host.sendMessageToHost('print_config_save', payload);
```

Przykład wiadomości JS → C#:

```json
{
  "messageId": "…",
  "action": "print_config_print",
  "payload": {
    "gameId": 1,
    "state": { "isLottomatMode": false, "offsetX": 0, "offsetY": 0, "markerScale": 0.5,
               "markStyle": 0, "specialMarks": {}, "omrPanels": [], "panelValues": {} }
  },
  "status": "SUCCESS",
  "errorMessage": null
}
```

(Wartości liczbowe w przykładzie są ilustracją formatu, nie domyślnymi z kodu poza `markerScale = 0.5` i `markStyle = 0`.)

## Zrzuty ekranu

![Co pokazać: panel „Drukowanie kuponów" zadokowany z boku okna głównego, z sekcjami Tryb wydruku, Kalibracja i Opcje kuponu oraz przyciskiem Drukuj.](../website/assets/screens/print-config-l97.png)

![📷 Co pokazać: menu Drukowanie → „Drukuj na kuponach (Ctrl+P)" oraz stan panelu przy grze bez kuponu („Brak kuponu dl...](../website/assets/screens/print-config-l99.png)

![Panel z kalibracją w nowszej wersji: skala X i Y oraz kąt obrotu](../website/assets/screens/kupon-wydruk.png)

## Uwagi / czego nie ustalono

- W `MainForm` istnieje także metoda `ShowPrintConfig()` pokazująca klasyczny, nie-HTML `PrintConfigPanel` (`_printConfigPanel`); w przeszukanych plikach `Forms\*.cs` nie znaleziono jej wywołania z menu – aktualne menu używa wyłącznie panelu dokowanego HTML.
- `PrintConfigForm` (starsze okno) nie zostało znalezione w żadnym wywołaniu; jego status nie jest ustalony.

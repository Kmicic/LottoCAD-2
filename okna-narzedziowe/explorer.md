# Eksplorator plików

[← Okna narzędziowe](README.md)

## Przeznaczenie

Boczny panel dokowany z listą katalogów i plików; zastąpił poprzedni panel WinForms. Pozwala przeglądać foldery, dodawać własne katalogi do listy oraz otwierać pliki w edytorze LottoCAD albo w programie domyślnym systemu.

## Jak otworzyć

Menu widoku: **Eksplorator plików** – pokazuje panel zadokowany po lewej stronie lub aktywuje go, jeśli już istnieje (`MainForm`, `DockState.DockLeft`). To panel w dokowanej zakładce, nie osobne okno.

## Funkcje i opcje

- **Lista katalogów** (`rootSelect`): systemowe **Pulpit**, **Dokumenty**, **%APPDATA%** oraz katalogi dodane przez użytkownika.
- **↑** – katalog nadrzędny; **Odśwież**; **Dodaj** – wybór folderu (okno dialogowe) i zapis do listy własnych folderów; **Usuń** – usuwa z listy własny folder; **Explorer** – otwiera bieżący katalog w Eksploratorze Windows.
- Lista wpisów: katalogi, potem pliki; sortowanie przyciskami **Typ + nazwa** / **Typ + data**; data w formacie `RRRR-MM_DD hh:mm:ss` (wg podsumowania z 2026-12-13).
- **Dwuklik na folderze** – wchodzi do folderu. **Dwuklik na pliku** – tryb automatyczny: plik uznany za tekstowy otwiera się w edytorze LottoCAD, inny w programie domyślnym; dla plików niejednoznacznych pojawia się okno wyboru **Wewnętrznie (edytor LottoCAD)** / **Zewnętrznie (program domyślny)** / **Anuluj**.
- **Menu kontekstowe** (prawy przycisk na pliku): **Otwórz**, **Otwórz w edytorze LottoCAD**, **Otwórz w programie domyślnym**. Prawy przycisk na folderze otwiera go od razu w Eksploratorze Windows (bez pytania).

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm wiadomości: patrz [README.md](README.md). Pliki: `Forms\FileExplorerWebPanel.cs`; HTML/JS/CSS `Api\WebViewPages\Explorer\index.html`, `explorer.js`, `explorer.css`; strona pod `https://app.local/explorer/index.html`. Wszystkie akcje to JS → C#; odpowiedź zawiera `roots`, `currentPath`, `parentPath`, `entries` (`name`, `path`, `isDirectory`, `size`, `lastWriteUtc`). Ścieżki muszą być absolutne i istniejące.

| `action` | `payload` | Odpowiedź |
|---|---|---|
| `explorer:init` | `{schemaVersion: 1}` | Listing katalogu początkowego |
| `explorer:navigate` | `{path}` | Listing wskazanego katalogu |
| `explorer:refresh` | `{}` | Listing bieżącego katalogu |
| `explorer:openFile` | `{path, mode: "auto"\|"internal"\|"external"}` | `{opened: true}` |
| `explorer:addFolder` | `{}` | Listing (po wyborze folderu) |
| `explorer:removeFolder` | `{path}` | Listing |
| `explorer:openInWindows` | `{path}` (folder) | `{opened: true}` |

W pliku `explorer.js` wywołania idą przez `window.sendMessageToHost(...)` z `webview-bridge.js` (jeśli mostka brak, panel zgłasza błąd „Brak zgodnego mostka WebView2”).

```js
await window.sendMessageToHost("explorer:openFile", { path: "C:\\Dane\\losowania.txt", mode: "internal" });
```

## Zrzuty ekranu

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: panel Eksploratora zadokowany po lewej, z listą katalogów (Pulpit/Dokumenty/%APPDATA%), przyciskami Dodaj/Usuń/Explorer i listą plików.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: okno wyboru „Wybierz sposób otwarcia pliku” z trzema przyciskami.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: menu kontekstowe na pliku (Otwórz / w edytorze LottoCAD / w programie domyślnym).

## Uwagi / czego nie ustalono

- Kryterium `IsLikelyTextFile` (które rozszerzenia uznawane są za tekstowe) nie było analizowane.
- Miejsce zapisu listy własnych folderów (`SaveCustomFolders`) nie było analizowane.

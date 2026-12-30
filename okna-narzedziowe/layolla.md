# Baza pokryć La Jolla

[← Okna narzędziowe](README.md)

## Przeznaczenie

Okno wyszukuje w lokalnej bazie La Jolla system pokryciowy C(n, k, q), pokazuje jego parametry (rozmiar, rekord, dolną granicę, historię rekordzistów) i podstawia liczby użytkownika do wyszukanego systemu. Gotowy system jest wstawiany jako tekst do edytora w panelu Master albo Slave.

## Jak otworzyć

Z AppApi: `Analysis.ShortSystem(n, k, q, nums?, docId?)` (patrz [AppApi](../wiedza/AppApi.md)) – zwraca `{system, text, numbersValid, validationMessage, docId}`; wymaga n ≥ k ≥ q ≥ 1, błędy: `LAYOLLA_BUSY`, `LAYOLLA_NOT_FOUND`, `DOCUMENT_READ_ONLY`.

Menu **Baza danych → Baza pokryć La Jolla...** (`MainForm.ShowLayollaWindow`). Okno jest niemodalne (`Show(this)`); ponowne wywołanie aktywuje już otwarte okno zamiast tworzyć drugie. Tytuł okna: „Baza pokryć La Jolla”.

Strona `%APPDATA%\LottoCAD2\html\layolla\index.html` oraz wspólny mostek `%APPDATA%\LottoCAD2\html\webview-bridge.js` muszą już istnieć – okno ich nie instaluje (brak któregoś pliku kończy się komunikatem o błędzie i zamknięciem okna). Instalator kopiuje je razem z programem. Źródłem strony w repozytorium jest `WebAssets\html\layolla\index.html`.

Instalator oferuje też opcjonalną, przyciętą bazę (pokrycia dla k = 2–10 i v ≤ 64, ok. 323 MB po instalacji) i od razu ją wskazuje. Pełną bazę można wskazać samodzielnie. Gdy w bazie nie ma potrzebnego systemu, można go policzyć w [Generatorze pokryć](cover-generator.md).

## Funkcje i opcje

**Pasek bazy**
- Kropka statusu (zielona – baza poprawna, czerwona – błąd) i ścieżka katalogu bazy; przy braku katalogu: „Nie wskazano katalogu bazy La Jolla”.
- **Zmień katalog bazy...** – systemowe okno wyboru folderu („Wybierz katalog bazy La Jolla”). Katalog ma zawierać pliki `covers.json` i `coverdata.json`; wybór jest zapamiętywany w konfiguracji helpera, a Inspektor opcji (kategoria La Jolla) odświeża wartości.
- **Indeksuj** – przebudowuje plik indeksu `covers.idx`; pasek postępu i procent w miejscu ścieżki („Indeksowanie covers.json: …%”).

**Parametry pokrycia C(n, k, q)** (podgląd wzoru po prawej stronie nagłówka)
- **n** – liczba liczb (domyślnie 49, 2–200),
- **k** – skreśleń w zakładzie (domyślnie 6, 1–50),
- **q** – gwarancja trafienia (domyślnie 3, 1–50),
- **Szukaj w bazie** – walidacja po stronie strony: n ≥ k ≥ q ≥ 1, inaczej komunikat „Niepoprawne parametry: musi zachodzić zależność n ≥ k ≥ q ≥ 1.”.

Po otwarciu okna, jeśli z edytora przekazano co najmniej 2 liczby, pole **n** jest automatycznie ustawiane na ich liczbę.

**Informacje o systemie i rekordzistach**
- Karty: *Rozmiar systemu (zakładów)* (z plakietką „OPTYMALNY (size = low_bd)” albo „+X ponad dolną granicę”), *Rekord absolutny* (minimum z `imps`), *Dolna granica (Lower Bound)* (`low_bd`), *Bloki w covers.json*.
- Tabela rekordzistów: Rozmiar, Rekordzista / Autor, Metoda / Komentarz, Data.
- Gdy w `coverdata.json` jest opis, ale w `covers.json` brak kombinacji, pojawia się ostrzeżenie i widoczne są tylko metadane.

**Podstawienie liczb z głównego pola edycji**
- Licznik liczb i „pigułki” z liczbami przekazanymi przez program. Liczby pochodzą z zaznaczenia w ostatnio używanym polu głównym lub aktywnym edytorze; bez zaznaczenia – z całej treści pola głównego (separatory: spacja, przecinek, średnik, tabulator, nowa linia; liczby dodatnie całkowite).
- **Pobierz ponownie liczby** – ponownie pobiera liczby z programu bez zamykania okna (parametry wyszukiwania nie zmieniają się).
- Wybór edytora docelowego (radio): **Nowy Slave** (domyślnie), **Aktywny Slave**, **Nowy Master**, **Aktywny Master**.
- **Podstaw do systemu** – aktywny dopiero, gdy: wyszukano system z blokami, parametry w formularzu zgadzają się z wynikiem, liczb jest dokładnie n i są różne. W innych przypadkach pod przyciskiem pojawia się odpowiednie ostrzeżenie. Po sukcesie: „Wstawiono X kombinacji do edytora (…)”.

Podczas operacji na bazie okno jest zajęte: równoległa operacja kończy się błędem „Poczekaj na zakończenie operacji na bazie La Jolla.”, a zamknięcie okna anuluje operację i zamyka okno po jej zakończeniu.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm wiadomości opisuje [strona zbiorcza](README.md). Pliki: C# – `Forms\LayollaWindow.cs` (`HandleMessageAsync`), HTML – `Api\WebViewPages\layolla.html`, mostek – `Api\WebViewPages\webview-bridge.js`. Strona jest serwowana spod adresu `https://app.local/layolla/index.html` (mapowanie hosta `app.local` → `%APPDATA%\LottoCAD2\html`).

| Kierunek | action | Payload (żądanie) | Odpowiedź (`<action>_RESPONSE`) |
|---|---|---|---|
| JS→C# | `layolla:init` | `{}` | `databaseDirectory`, `valid`, `message`, `userNumbers` (int[]) |
| JS→C# | `layolla:refreshNumbers` | `{}` | `{ userNumbers }` |
| JS→C# | `layolla:selectDirectory` | `{}` | `databaseDirectory`, `valid`, `message`, `userNumbers` (null) |
| JS→C# | `layolla:rebuildIndex` | `{}` | `{}` (postęp wysyłany osobno) |
| JS→C# | `layolla:search` | `n`, `k`, `q` | wynik wyszukiwania: `key`, `n`, `k`, `q`, `foundMetadata`, `foundBlocks`, `size`, `absoluteRecord`, `lowerBound`, `isOptimal`, `recordHolders[]` (`size`, `method`, `author`, `date`), `blocksCount`, `blocks` (int[][]), `error` |
| JS→C# | `layolla:apply` | `n`, `k`, `q`, `userNumbers`, `targetEditor` (`new_slave`/`active_slave`/`new_master`/`active_master`) | `{ success, linesCount, targetEditor }` |
| C#→JS | `layolla:indexProgress` | `percent` (0–100), `done` (bool) | `{}` (odpowiada strona) |
| C#→JS | `layolla:configUpdated` | jak odpowiedź `layolla:init` | `{}` (odpowiada strona) |

Uwagi: operacje inne niż `init` i `refreshNumbers` wymagają wyłącznego dostępu do bazy (`TryEnter`). `layolla:apply` sprawdza edytor docelowy, że liczb jest dokładnie n, są dodatnie i różne, ponownie wyszukuje system i wstawia go przez `LayollaHelper.ApplyNumbers`/`FormatSystemForEditor`. `layolla:configUpdated` jest wysyłane po zmianie katalogu bazy w ustawieniach (`RefreshConfigurationAsync`). Wiadomości `layolla:*` poza dwiema powyższymi, wysłane do strony, kończą się błędem „Nieznana akcja La Jolla”.

Przykład – wyszukiwanie (JS, `layolla.html`):

```js
sendEnvelope("layolla:search", { n: 49, k: 6, q: 3 });
// -> sendMessageToHost("layolla:search", { n, k, q })
```

Przykład – podstawienie systemu:

```json
{
  "messageId": "3f6c…",
  "action": "layolla:apply",
  "payload": { "n": 10, "k": 6, "q": 3, "userNumbers": [3,7,11,14,19,23,28,31,40,45], "targetEditor": "new_slave" },
  "status": "SUCCESS",
  "errorMessage": null
}
```

Odpowiedź: `{"action":"layolla:apply_RESPONSE","payload":{"success":true,"linesCount":…,"targetEditor":"new_slave"},"status":"SUCCESS",…}`.

Przykład – postęp indeksowania (C#→JS): `{ "action": "layolla:indexProgress", "payload": { "percent": 42.5, "done": false } }`.

## Zrzuty ekranu

![📷 Co pokazać: całe okno „Baza pokryć La Jolla” zaraz po otwarciu – pasek bazy ze ścieżką i zieloną kropką, domyślne ...](../website/assets/screens/layolla-l85.png)

![📷 Co pokazać: wynik wyszukiwania dla wybranego C(n, k, q) – cztery karty statystyk (z plakietką optymalności) i tabe...](../website/assets/screens/layolla-l87.png)

![📷 Co pokazać: sekcja „Podstawienie liczb…” z pigułkami liczb, wybranym edytorem docelowym i aktywnym przyciskiem „Po...](../website/assets/screens/layolla-l89.png)

![📷 Co pokazać: pasek postępu podczas indeksowania („Indeksowanie covers.json: …%”).](../website/assets/screens/layolla-l91.png)

## Uwagi / czego nie ustalono

- Pliki bazy (`covers.json`, `coverdata.json`) są danymi użytkownika spoza repozytorium; ich dokładny format nie jest tu opisywany.
- Szczegóły wstawiania wyniku do paneli Master/Slave (`MainForm.InsertLayollaResult`) nie były przedmiotem tego opisu; według `Api\WebViewPages\README.md` brak panelu lub nieprawidłowe liczby są zgłaszane użytkownikowi.
- Wiadomość `layolla:rebuildIndex` nie jest w JS mapowana na akcję odpowiedzi – strona opiera się na wiadomościach `layolla:indexProgress`.

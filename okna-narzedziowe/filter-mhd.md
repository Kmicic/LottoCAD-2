# Filtry MultiTwarde (MHD)

[← Okna narzędziowe](README.md)

## Przeznaczenie

Edytor reguł „filtrów MultiTwardych” (MHD) przypisanych do aktywnej gry. Każda reguła ma nazwę, tryb warunku (dokładnie / nie więcej / nie mniej), ilość oraz zbiór liczb. Reguły są zapisywane w tabeli `FilterMHD` bazy SQLite aplikacji (`Services\FilterMhdStore.cs`).

## Jak otworzyć

Menu **Filtry → Filtr MHD** (`MainForm.ShowMhdFilter()`). Wymaga aktywnej gry:

- brak aktywnej gry → komunikat „Wybierz aktywną grę przed otwarciem filtra MHD.”;
- pula liczb gry < 1 → „Aktywna gra nie ma prawidłowej puli liczb.”.

Okno jest modalne (`ShowDialog`), tytuł „Filtry MultiTwarde (MHD)”, domyślnie 1100×760 (min. 700×500). Konstruktor dostaje `gameId` i `maxNumber` (pula 1 aktywnej gry); zakres liczb to 1..`maxNumber`.

## Funkcje i opcje

Nagłówek: tytuł, pole **idGry** (tylko do odczytu, domyślnie 1; ustawiane z hosta) i przycisk **×** (zamknięcie).

**Formularz reguły** (dodawanie / edycja):

- **Nazwa reguły** (wymagana) – wraz z idGry i trybem tworzy klucz rekordu (w bazie `PRIMARY KEY (gameId, name, mode)`; stara baza z kluczem `(gameId, name)` jest migrowana automatycznie), więc ta sama nazwa może istnieć w różnych trybach. Nazwa nie jest blokowana przy edycji; po zmianie nazwy stary klucz trafia do listy usuwanych (`deletedKeys`), więc po zapisie poprzedni rekord znika. Duplikat nazwy (z pominięciem edytowanego wiersza) jest odrzucany.
- **Tryb warunku** – `dokładnie` (domyślnie), `nie więcej`, `nie mniej`.
- **Ilość (value)** (wymagana, liczba całkowita ≥ 0, domyślnie 2).
- **Stan reguły** – pole „Aktywny (enabled = 1)”, domyślnie zaznaczone.
- **Zbiór liczb (filterset)** (wymagany) – liczby i zakresy, np. `2 7..9 12, 27-29` (zakres `a..b` lub `a-b`; separatory: spacja, przecinek, średnik).
- **Opis** (opcjonalny).
- **Podgląd rozwiniętego zbioru** – liczba liczb po rozwinięciu zakresów, same liczby oraz lista błędów (np. liczba poza zakresem gry, niepoprawny zapis).
- Przyciski **Dodaj regułę** (podczas edycji: „Zapisz zmiany reguły”; nieaktywny, dopóki formularz jest niepoprawny) i **Anuluj edycję** (widoczny tylko w trakcie edycji/kopiowania).

**Lista reguł** – podsumowanie (Rekordy / Aktywne / Zaznaczone do usunięcia), przyciski **Zaznacz wszystkie**, **Odznacz**, **Usuń (n)**, tabela z kolumnami: pole zaznaczenia do usunięcia, **Akt.** (przełącznik enabled), **Nazwa**, **Tryb**, **Val**, **Filterset (rozwinięcie)**, **Opis**, **Akcje** → **Operacje** (**Edycja**, **Klonuj**). **Klonuj** nadaje kopii unikalną nazwę `Nazwa #1`, `Nazwa #2`… (sprawdzana unikalność klucza gra + nazwa). Okno przy każdym otwarciu nadpisuje `FilterMHD.html` w `%APPDATA%` wersją z zasobów, więc użytkownik zawsze ma aktualny interfejs. Przed rozpoczęciem edycji/kopiowania przy niezapisanym szkicu pojawia się pytanie „Odrzucić bieżącą edycję reguły?”.

Usunięcie wierszy działa lokalnie – klucze trafiają do listy `deletedKeys`, a w bazie zmiany pojawiają się dopiero po **Zapisz**.

**Dolny panel** – pasek statusu oraz przyciski **Kopiuj JSON** (rekordy do schowka), **Anuluj** (zamyka okno) i **Zapisz** (zapisuje wszystkie zmiany; wcześniej trzeba zapisać lub anulować edytowaną regułę).

**Zamykanie z niezapisanymi zmianami** – zarówno strona (`confirm`), jak i host (po zamknięciu okna krzyżykiem pyta przez `get_state`) pytają „Odrzucić niezapisane zmiany filtrów?”.

**Walidacja po stronie C#** (`FilterMhdStore.Save`): zgodność gameId, nazwa niepusta i unikalna, tryb jedna z trzech wartości, `value` – liczba całkowita nieujemna nie większa niż liczność rozwiniętego zbioru, zbiór niepusty i w zakresie 1..pula gry.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Ogólny mechanizm opisuje [README.md](README.md). Strona ładowana z `https://app.local/Filtry/MHD/FilterMHD.html` (host `app.local` → `%APPDATA%\LottoCAD2\html`; jeśli pliku nie ma, jest kopiowany z zasobu osadzonego `LottoCAD.FilterMHD.html`; wymagany jest też `html\webview-bridge.js`).

| Kierunek | `action` | `payload` | Odpowiedź |
|---|---|---|---|
| JS→C# | `form_ready` | `{ schemaVersion: 1 }` | `{}`; C# przed odpowiedzią wysyła `load_configuration`. Inna wersja schematu → błąd „Nieobsługiwana wersja formularza filtra MHD.” |
| C#→JS | `load_configuration` | `{ idGry, minNumber: 1, maxNumber, records: [ { enabled, gameId, name, mode, value, description, filterset } ] }` | `{ idGry, recordsJson, widthWindow, highWindow }` |
| JS→C# | `save_filters_mhd` | `{ idGry, records: [...], deletedKeys: [ { gameId, name, mode } ], isDirty, widthWindow, highWindow }` | `{ saved: true }`; błąd, jeśli formularz nie jest jeszcze gotowy lub walidacja nie przejdzie |
| JS→C# | `cancel_filters_mhd` | `{}` | `{}`; okno zamyka się bez dalszych pytań |
| C#→JS | `get_state` | `{}` | `{ idGry, records, deletedKeys, isDirty, widthWindow, highWindow }`; C# wymaga pola `isDirty` typu bool |

Przykład – zapis (JS → C#, `FilterMHD.html`):

```json
{
  "action": "save_filters_mhd",
  "payload": {
    "idGry": 2,
    "records": [
      { "enabled": 1, "gameId": 2, "name": "Zakres dolny trafień", "mode": "nie więcej",
        "value": "2", "description": null, "filterset": "1..10" }
    ],
    "deletedKeys": [ { "gameId": 2, "name": "Stara reguła" } ]
  }
}
```

Przykład – sprawdzanie stanu przy zamykaniu okna (C# → JS), z odpowiedzią strony: `{"idGry":2,"records":[…],"deletedKeys":[],"isDirty":true,"widthWindow":…,"highWindow":…}`.

Pliki źródłowe: `Forms\FilterMhdWindow.cs`, `Services\FilterMhdStore.cs`, `WebAssets\html\Filtry\MHD\FilterMHD.html` (kopia identyczna: `Api\WebViewPages\FilterMHD.html`).

## Zrzuty ekranu

![📷 Co pokazać: całe okno „Filtry MultiTwarde (MHD)” z kilkoma regułami w tabeli, formularzem reguły u góry i dolnym p...](../website/assets/screens/filter-mhd-l77.png)

![📷 Co pokazać: formularz z wpisanym zbiorem (np. `2 7..9 12 27-29`) i widocznym podglądem rozwiniętego zbioru; osobno...](../website/assets/screens/filter-mhd-l79.png)

![📷 Co pokazać: tryb edycji reguły (zablokowana nazwa, podpowiedź o kluczu, przycisk „Zapisz zmiany reguły” i „Anuluj ...](../website/assets/screens/filter-mhd-l81.png)

![📷 Co pokazać: menu **Filtry → Filtr MHD** oraz okno pytania „Odrzucić niezapisane zmiany filtrów?”.](../website/assets/screens/filter-mhd-l83.png)

## Uwagi / czego nie ustalono

- W przeanalizowanym kodzie okna nie ustalono, jak zapisane reguły MHD są później stosowane do zakładów – okno tylko je edytuje i zapisuje.
- `minNumber` jest zawsze równe 1.
- Pole `idGry` ma atrybut `readonly`, choć strona obsługuje zdarzenie jego zmiany; C# i tak odrzuca `idGry` różne od gry aktywnej.
- Pola ukryte `widthWindow` / `highWindow` są przekazywane w stanie; ich zastosowania w C# nie stwierdzono.

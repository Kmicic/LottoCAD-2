# Prognozy

[← Okna narzędziowe](README.md)

## Przeznaczenie

Formularz parametrów generatora raportu prognoz („Generator statystyk”, wzorce gorące/zimne). Użytkownik ustawia parametry analizy, a po kliknięciu **Wykonaj** LottoCAD2 buduje raport (`AnalysisApi.PredictPackReport`) i wstawia go do wybranego edytora. Stan formularza jest zapamiętywany w ustawieniach programu (`ForecastStateJson`).

## Jak otworzyć

- Menu **Raporty → Prognozy** (`MainForm.cs`, `ShowForecastWindow()`).
- Okno jest niemodalne (`Show`), a program utrzymuje jedną instancję – ponowne wywołanie przywraca istniejące okno na wierzch.
- Tytuł okna: „Prognozy”. Rozmiar startowy = zapisane `widthWindow` / `highWindow` (domyślnie 306 × 470) × 1,4.

## Funkcje i opcje

Strona ma dwie zakładki: **Prognozy** i **Opcje**, oraz dolny panel z generatorem.

**Zakładka „Prognozy”** (pola liczbowe, wartości domyślne):

| Pole (`id`) | Etykieta | Domyślnie |
|---|---|---|
| `percentHotCold` | Procent wybierania Gorące-Zimne | 30 |
| `packStart` | Wielkość paczki, okna analizy – Start | 4 |
| `packStop` | Wielkość paczki, okna analizy – Stop | 4 |
| `LevelStart` | Analiza grup paczek Start | 4 |
| `LevelStop` | Analiza grup paczek Stop | 4 |
| `seOffset` | Offset losowań wstecz | 0 |
| `ExtendLevelBefore` | Grup paczek przed analizą | 2 |
| `ExtendLevelAfter` | Grup paczek po analizie | 2 |

**Zakładka „Opcje”:**

| Pole (`id`) | Etykieta | Domyślnie |
|---|---|---|
| `userHeader` | Nagłówek użytkownika (textarea) | `RaportAms` |
| `userFooter` | Stopka użytkownika (textarea) | `### ### ### ### ###` |
| `outputTarget` | Wynik w edytorze Slave (lista) | „Nowy w Slave” (`new_slave`) |
| `forceCold` | Wymuszaj nie trafione jako Zimne | zaznaczone |
| `highlightHotCold` | Podświetl linie Gorące i Zimne | zaznaczone |

Wartości `outputTarget`: `new_slave` (Nowy w Slave), `new_master` (Nowy w Master), `append_master` (Dopisz w Master), `append_slave` (Dopisz w Slave).

**Dolny panel „Generator statystyk”** – dwa przyciski **Wykonaj**:

- `bbColdHot` – wzorzec G Z-? G (gorące, zimne, ? , gorące); w C# ustawia `LastColdMode = true`.
- `bbHotCold` – wzorzec Z G-? Z; ustawia `LastColdMode = false`.

Ukryte pola `widthWindow` i `highWindow` przechowują wyliczony rozmiar panelu (w px CSS) i trafiają do zapisanego stanu – na ich podstawie okno dobiera rozmiar przy następnym otwarciu.

Mapowanie pól na parametry analizy (`ForecastReportRequest.Parse`): `LevelStart`→`Level`, `LevelStop`→`LevelStop`, `seOffset`→`Offset`, `percentHotCold`→`PercentHotCold`, `forceCold`→`ForceCold`, `packStart/packStop`→zakres paczek, `ExtendLevelBefore/After`, `userHeader/userFooter`→opcje raportu; pula liczb (`PoolSize`) pochodzi z aktywnej gry. Wymagana jest aktywna gra – inaczej raport kończy się błędem „Wybierz aktywną grę przed wykonaniem raportu.”.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm wiadomości: patrz [README.md](README.md). Pliki źródłowe: `Forms\ForecastWindow.cs`, `Forms\ForecastReportRequest.cs`, `Forms\MainForm.cs` (`GenerateForecastReport`, `Load/SaveForecastState`), HTML: `AppData\html\forecast\index.html` (kopiowany do `%APPDATA%\LottoCAD2\html\forecast\`; strona jest serwowana spod `https://app.local/forecast/index.html`).

| Kierunek | `action` | `payload` | Odpowiedź |
|---|---|---|---|
| JS → C# | `form_ready` | `{ "schemaVersion": 1 }` (stan jest wtedy wysyłany przez C#) | brak danych (pusta odpowiedź) |
| C# → JS | `load_configuration` | `{ "state": [ { "id", "value" }, … ] }` – zapisany stan (pusta tablica, gdy brak) | `{ "state": [...] }` – stan po wczytaniu, C# zapisuje go w ustawieniach |
| JS → C# | `bbColdHot` | `{ "state": [ { "id", "value" }, … ] }` | brak danych; C# zapisuje stan i generuje raport |
| JS → C# | `bbHotCold` | j.w. | j.w. |

Inne akcje JS → C# kończą się błędem „Nieznana akcja prognozy”. Po stronie JS `load_configuration` odrzuca zduplikowane `id` i błędne typy wartości (nieznane kontrolki są pomijane z ostrzeżeniem w konsoli). Stan zawiera także `widthWindow` i `highWindow`. Po stronie C# `ForecastReportRequest.Parse` zgłasza błąd przy brakującym/niepoprawnym polu lub nieprawidłowym `outputTarget`.

Przykład – klik **Wykonaj** (z `forecast\index.html`, `sendMessageToHost(button.id, { state })`):

```json
{
  "messageId": "…uuid…",
  "action": "bbColdHot",
  "payload": { "state": [
    { "id": "percentHotCold", "value": "30" },
    { "id": "packStart", "value": "4" },
    { "id": "forceCold", "value": true },
    { "id": "outputTarget", "value": "new_slave" }
  ] },
  "status": "SUCCESS",
  "errorMessage": null
}
```

(Powyżej skrócona lista – faktycznie wysyłane są wszystkie kontrolki z `id`.) Odpowiedź ma `action` = `bbColdHot_RESPONSE` i to samo `messageId`.

Przykład – obsługa `load_configuration` w JS:

```js
setWebViewMessageRouter((message) => {
  if (message.action !== "load_configuration")
    throw new Error("Nieznana akcja: " + message.action);
  return { state: loadFormState(message.payload.state) };
});
sendBridgeMessage("form_ready", { schemaVersion: 1 });
```

## Zrzuty ekranu

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: okno „Prognozy” z aktywną zakładką **Prognozy** (osiem pól liczbowych z wartościami domyślnymi) oraz dolny panel „Generator statystyk” z dwoma przyciskami **Wykonaj** (czerwony G Z-? G, niebieski Z G-? Z).

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: zakładka **Opcje** – nagłówek i stopka użytkownika, rozwinięta lista „Wynik w edytorze Slave” z czterema pozycjami oraz dwa zaznaczone checkboxy.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: edytor (Slave) z wstawionym raportem po kliknięciu **Wykonaj**, z podświetlonymi liniami gorącymi i zimnymi.

## Uwagi / czego nie ustalono

- Strona nie jest osadzona w programie: jeśli brak pliku `%APPDATA%\LottoCAD2\html\forecast\index.html`, okno pokazuje błąd „Nie znaleziono formularza prognoz” i zamyka się.
- Etykieta listy `outputTarget` brzmi „Wynik w edytorze Slave”, mimo że dostępne są także cele Master.
- Dokładny format treści raportu (`PredictPackReport`) nie jest opisywany – to logika analizy poza oknem.
- W `AppData\html\forecast` leży też `index1.html` (nieużywany przez kod okna); tytuł strony to „Prognozy - Mockup”.

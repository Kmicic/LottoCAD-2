# Asystent AI

[← Okna narzędziowe](README.md)

## Przeznaczenie

Asystent generuje, poprawia i objaśnia skrypty Python dla LottoCAD2 z użyciem lokalnej Ollamy albo zewnętrznego API zgodnego z OpenAI Chat Completions. Wynik jest walidowany (składnia, nazwy komend `appapi.call(...)`), ale **asystent nigdy sam nie uruchamia kodu** – użytkownik świadomie wstawia go do edytora. Szersze omówienie: `docs\codex\AsystentLLM.md` i `Services\LlmAssistant\README.md` w repozytorium programu.

## Jak otworzyć

Menu **Raporty → Asystent AI…** (`MainForm.ShowLlmAssistant`). Okno jest niemodalne, ma właściciela (okno główne); ponowne wywołanie przywraca istniejące okno. Tytuł: „Asystent AI — LottoCAD2”.

Przy pierwszym otwarciu okno samo instaluje (bez nadpisywania istniejących plików) do `%APPDATA%\LottoCAD2\html\llm_assistant\` pliki `index.html`, `assistant.js`, `assistant.css` (osadzone zasoby programu), do `html\` – `webview-bridge.js`, a do `%APPDATA%\LottoCAD2\docs\Codex\` – `AppApi_compact.md` (gdy go brak, a istnieje `AppApi.md`, używany jest `AppApi.md`). Tworzy też katalog przykładów `%APPDATA%\LottoCAD2\python_examples`. Źródła strony: `Api\WebViewPages\LlmAssistant\`.

## Funkcje i opcje

**Konfiguracja**
- **Dostawca**: *Lokalna Ollama* (domyślnie) / *Zewnętrzne API*.
- **Adres endpointu** – domyślnie `http://localhost:11434`. Ollama: tylko HTTP na `localhost`/adres loopback; zewnętrzne API: wymagany HTTPS.
- **Klucz API (tylko bieżąca sesja)** – pole hasła widoczne tylko dla zewnętrznego API; nie jest zapisywany w ustawieniach (może też pochodzić ze zmiennej `LOTTOCAD2_OLLAMALAB_API_KEY`). Po przełączeniu na Ollamę pole jest czyszczone.
- **Model** – pole z listą podpowiedzi (z „Sprawdź połączenie / modele”); początkowa wartość może pochodzić ze zmiennej `LOTTOCAD2_OLLAMALAB_MODEL`.
- **Tryb pracy**: *Generuj skrypt* (domyślnie), *Popraw kod / analizuj błąd*, *Wyjaśnij kod*.
- **Okno kontekstu (tokeny)** – 2048–131072, domyślnie 4096.
- **Limit odpowiedzi (tokeny)** – 256–32768, domyślnie 4096.
- **Limit czasu (sekundy)** – 10–1800, domyślnie 300.
- **Sprawdź połączenie / modele** + status połączenia (np. „N modeli dostępnych”, „Błąd połączenia”).
- Przy zewnętrznym API ostrzeżenie, że prompt, dokumentacja AppApi, przykłady i kod wejściowy zostaną wysłane do zewnętrznego dostawcy. Pod spodem ścieżki używanej dokumentacji AppApi i katalogu przykładów.

**Praca**
- **Polecenie** (wymagane) oraz **Kod wejściowy / komunikat błędu** (opcjonalnie).
- **Generuj / analizuj** i **Anuluj** (aktywny tylko w trakcie operacji).
- Zakładki wyniku: **Kod Python**, **Pełna odpowiedź**, **Walidacja i metryki** (czas HTTP, tokeny wejścia/wyjścia – brak danych: „n/d”, czasy Ollamy, status składni Python i lista uwag z numerem linii).
- Przyciski wyniku (aktywne, gdy jest kod): **Kopiuj kod** (do schowka), **Wstaw do aktywnego edytora**, **Utwórz nowy dokument** (nowy dokument „Asystent AI <data>”, preferowany panel Slave).
- Przycisk **Zamknij** w nagłówku.

Stan (ustawienia, polecenie, kod wejściowy, ostatnia odpowiedź, walidacja, metryki, wybrana zakładka oraz rozmiar/pozycja okna) jest zapisywany lokalnie w `appsettings.json` (`LlmAssistantStateJson`) i odtwarzany po ponownym otwarciu; nie zawiera klucza API. Okno może zawierać dane prywatne w zapisanym stanie. Zamknięcie okna w trakcie operacji anuluje ją i zapisuje stan.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Mechanizm opisuje [strona zbiorcza](README.md). Pliki: C# – `Forms\LlmAssistantWindow.cs` (`HandleMessageAsync`), serwisy `Services\LlmAssistant\*`; HTML/JS – `Api\WebViewPages\LlmAssistant\index.html`, `assistant.js`. Strona działa pod `https://app.local/llm_assistant/index.html`.

| Kierunek | action | Payload | Odpowiedź |
|---|---|---|---|
| JS→C# | `form_ready` | `schemaVersion` = 1 | pełny stan UI: `provider`, `endpoint`, `model`, `mode`, `contextTokens`, `maxOutputTokens`, `timeoutSeconds`, `selectedTab`, `prompt`, `input`, `fullResponse`, `validation`, `metrics`, `documentationPath`, `examplesDirectory` |
| JS→C# | `get_settings` | `{}` | jak wyżej |
| JS→C# | `save_settings` | bieżący stan UI (jak wyżej, bez ścieżek) | `{ saved: true }`; wysyłane z opóźnieniem 500 ms po zmianie pola |
| JS→C# | `check_connection` | stan UI + `apiKey` | `{ models[], provider, count }` |
| JS→C# | `generate` | stan UI + `apiKey` (wymagane `prompt`) | `{ fullResponse, validation {code, syntaxValid, issues[{severity,message,line}]}, metrics {httpSeconds, inputTokens, outputTokens, providerInfo, totalDurationNanoseconds, loadDurationNanoseconds, systemPromptCharacters, documentationPath} }` |
| JS→C# | `cancel_operation` | `{}` | `{ cancelling: true }`; błąd, gdy nic nie trwa |
| JS→C# | `copy_code` | `{}` | `{ copied: true }` |
| JS→C# | `insert_code` | `{}` | `{ inserted: true }` |
| JS→C# | `create_document` | `{}` | `{ created: true }` |
| JS→C# | `close_window` | stan UI | `{}`; zapisuje stan i zamyka okno |
| C#→JS | `get_settings` | `{}` (timeout 5 s, przy zamykaniu po anulowanej operacji) | bieżący stan UI |
| C#→JS | `load_settings` | stan UI | obsługiwane w JS, lecz `LlmAssistantWindow.cs` go nie wysyła |

Kod do skopiowania/wstawienia pochodzi z ostatniej walidacji w C# (`validation.code`); brak kodu → błąd „Brak kodu Python do przekazania…”. Równoległe `check_connection`/`generate` są odrzucane („Inna operacja asystenta jest już w toku.”). Wartości poza zakresami (np. kontekst, timeout) lub niepoprawny endpoint są odrzucane błędem.

Przykład – generowanie (JS, `assistant.js`):

```js
const result = await send('generate', { ...currentState(), apiKey: $('apiKey').value });
```

gdzie `currentState()` zwraca m.in.:

```json
{ "provider": "ollama", "endpoint": "http://localhost:11434", "model": "", "mode": "Generate",
  "contextTokens": 4096, "maxOutputTokens": 4096, "timeoutSeconds": 300,
  "prompt": "…", "input": "", "selectedTab": "code" }
```

Przykład – inicjalizacja: `{ "action": "form_ready", "payload": { "schemaVersion": 1 } }`.

## Zrzuty ekranu

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: całe okno „Asystent AI — LottoCAD2” z panelem konfiguracji (dostawca Lokalna Ollama, endpoint, model, tryb, limity) i polami „Polecenie” oraz „Kod wejściowy”.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: wybór „Zewnętrzne API” – widoczne pole klucza API i żółte ostrzeżenie o wysyłaniu danych do zewnętrznego dostawcy.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: wynik generowania – zakładka „Kod Python” z kodem oraz aktywne przyciski „Kopiuj kod”, „Wstaw do aktywnego edytora”, „Utwórz nowy dokument”.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: zakładka „Walidacja i metryki” z czasem HTTP, tokenami, statusem składni i przykładową listą uwag.

## Uwagi / czego nie ustalono

- Walidacja nie jest sandboxem i nie gwarantuje poprawności ani bezpieczeństwa skryptu (według dokumentacji w repozytorium); późniejsze uruchomienie podlega zwykłemu mechanizmowi zaufania skryptów.
- Szczegóły budowy promptu (`ContextBuilder`, limit 12 000 znaków) i protokołów dostawców nie są tu opisywane.

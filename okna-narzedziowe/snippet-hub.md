# Snippet Hub

[← Okna narzędziowe](README.md)

## Przeznaczenie

Snippet Hub („Python Snippet Hub") to lokalny zasobnik fragmentów kodu (Python/CLI) z opisem i parametrami, pogrupowanych w kategorie. Dane są przechowywane w bazie SQLite programu (tabele `AppSnippets` i `AppSnippetCategories`). Gotowy snippet można jednym przyciskiem wstawić do aktywnego edytora LottoCAD2.

Wspólny mechanizm komunikacji strony HTML z programem opisuje [README.md](README.md).

## Jak otworzyć

Menu **Widok → Snippet Hub** (`MainForm.ShowSnippetHub()`). Okno jest niemodalne (`Show(this)`, właściciel – okno główne); ponowne wywołanie przywraca już otwarte okno. Okno ma tytuł „Snippet Hub" i rozmiar startowy 1200×800.

Źródła: `Forms\MainForm.cs`, `Forms\SnippetHubForm.cs`.

## Funkcje i opcje

Plik HTML: `Api\WebViewPages\Snippet.html` (w czasie działania: `%APPDATA%\LottoCAD2\html\Snippet\index.html`). Jeśli pliku nie ma, okno pokazuje ostrzeżenie „Nie znaleziono pliku Snippet Hub" i nie ładuje strony.

**Nagłówek**
- Linia stanu: „Połączono z bazą SQLite LottoCAD2" (gdy działa WebView2) albo „Tryb offline (localStorage)" (gdy strona otwarta poza programem).
- **+ Dodaj Snippet** – otwiera formularz nowego snippetu.
- **🏷️ Kategorie** – okno zarządzania kategoriami.
- **💾 Eksport JSON** – pobiera plik `lottocad_snippets_backup_RRRR-MM-DD.json` (`app: "LottoCAD2 Snippet Hub"`, `version: "2.1"`, `categories`, `snippets`).
- **📂 Import JSON** – wczytuje plik `.json` (tablica snippetów albo obiekt z kluczami `snippets` / `categories`); w trybie z bazą każdy wpis jest zapisywany przez `SaveSnippetJson`.

**Wyszukiwanie i filtry** – pole „Szukaj w tytule, opisie, kodzie lub parametrach…" oraz „pigułki" kategorii (pierwsza: „Wszystkie", z licznikami).

**Karty snippetów** – tytuł, znacznik kategorii, opis (adresy URL są klikalne), ramka „⚙️ Parametry polecenia", kod oraz przyciski:
- **Kopiuj** – kopiuje kod do schowka,
- **▶ Do programu** – wstawia kod do aktywnego edytora (`InsertCodeToActiveEditor`),
- **✏️ Edytuj**, **🗑️** (z potwierdzeniem).
Brak wyników: „Brak pasujących snippetów w bazie."

**Formularz snippetu**: Tytuł / Zastosowanie\*, Kategoria\* (lista lub przycisk **+ Nowa** do wpisania nowej), Opis / Uwagi, Parametry polecenia (wielolinijkowe), Kod Pythona / CLI\*. Pola oznaczone \* (tytuł i kod) są wymagane. Przyciski: Anuluj, Zapisz.

**Zarządzanie kategoriami**: dodawanie, tabela z liczbą użyć oraz akcje **Zmień nazwę** i **Usuń**. Usunięcie kategorii przenosi jej snippety do „Ogólne". Domyślne kategorie tworzone w bazie: „AppApi & LottoCAD", „PythonNET", „Analiza & Statystyka", „Ogólne".

Klawisz **Esc** zamyka okna modalne strony.

**Wstawianie do edytora** (`SnippetBridge.InsertCodeToActiveEditor`): kod wstawiany jest w pozycji kursora aktywnego edytora; jeśli podano parametry, dopisywana jest po kodzie linia `# params: <parametry>`.

## Komunikacja HTML/JavaScript ↔ LottoCAD2

Pliki: C# – `Forms\SnippetHubForm.cs` (`HandleMessageAsync`) i `Services\SnippetBridge.cs` (operacje na SQLite); HTML – `Api\WebViewPages\Snippet.html`. Strona jest ładowana z adresu `file:///…/html/Snippet/index.html` (zaufany URI to ten adres, nawigacja gdzie indziej jest blokowana).

Wszystkie akcje mają kierunek JS → C#; strona nie obsługuje żądań C# → JS. Odpowiedź każdej akcji ma postać `{ "result": … }` (dla akcji odczytu `result` to **łańcuch JSON**, który strona parsuje przez `JSON.parse`; dla pozostałych – `null`). Błąd odczytu z bazy (`{"error": …}`) jest zamieniany na odpowiedź `ERROR`. Nieznana akcja → `ERROR` „Nieznana akcja: …".

| action | payload | Odpowiedź (`result`) |
|---|---|---|
| `GetAllSnippetsJson` | `{}` | tekst JSON: tablica `{Id, Title, Category, Description, Params, Code, UpdatedAt}` (najnowsze najpierw) |
| `GetCategoriesJson` | `{}` | tekst JSON: tablica nazw kategorii (alfabetycznie) |
| `SaveSnippetJson` | `{ json }` – tekst JSON snippetu (`id`, `title`, `category`, `desc`/`description`, `params`, `code`) | `null`; wstawia lub aktualizuje wpis (upsert wg `id`), dodaje kategorię jeśli nowa |
| `DeleteSnippet` | `{ id }` | `null` |
| `AddCategory` | `{ name }` | `null` |
| `RenameCategory` | `{ oldName, newName }` | `null`; snippety przechodzą do nowej nazwy |
| `DeleteCategory` | `{ name }` | `null`; snippety przechodzą do „Ogólne" |
| `InsertCodeToActiveEditor` | `{ code, parameters }` (oba wymagane jako łańcuchy) | `null` |

Przykład – opakowanie wywołań w JS (z `Snippet.html`):

```js
const call = (action, payload = {}) => sendMessageToHost(action, payload)
  .then(response => response.result);
bridge = {
  SaveSnippetJson: json => call("SaveSnippetJson", { json }),
  InsertCodeToActiveEditor: (code, parameters) => call("InsertCodeToActiveEditor", { code, parameters })
};
```

Przykład wiadomości JS → C# (wstawienie do edytora):

```json
{
  "messageId": "…",
  "action": "InsertCodeToActiveEditor",
  "payload": { "code": "import AppApi\ndraws = AppApi.GetLastDraws(50)", "parameters": "--limit 100" },
  "status": "SUCCESS",
  "errorMessage": null
}
```

Odpowiedź: `{ "action": "InsertCodeToActiveEditor_RESPONSE", "payload": { "result": null }, … }`.

## Zrzuty ekranu

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: główne okno Snippet Hub – nagłówek z przyciskami, pole wyszukiwania, pigułki kategorii z licznikami i siatka kart snippetów (karta z opisem, parametrami i kodem).

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: formularz „Dodaj Nowy Snippet" z wypełnionymi polami oraz przełącznik „+ Nowa" kategoria.

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: okno „Zarządzanie Kategoriami" z tabelą (nazwa, użycia, Zmień nazwę/Usuń).

> 📷 **[ZRZUT EKRANU – do uzupełnienia]** Co pokazać: edytor LottoCAD2 po kliknięciu „▶ Do programu" (wstawiony kod i linia `# params:`) oraz menu Widok → Snippet Hub.

## Uwagi / czego nie ustalono

- W `csproj` nie znaleziono osadzonego zasobu `Snippet.html` (w odróżnieniu od np. `PrintConfig.html`), a `SnippetHubForm` nie kopiuje go samodzielnie – plik musi istnieć w `%APPDATA%\LottoCAD2\html\Snippet\`. Skąd trafia tam w instalacji, nie ustalono (w repozytorium jest w `AppData\html\Snippet\index.html`).
- Strona ładowana jest z `file://`, a nie z hosta `app.local`, jak większość pozostałych okien.

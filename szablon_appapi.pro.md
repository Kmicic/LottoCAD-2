Gotowy, kompletny plik `szablon_appapi_pro.py` zaprojektowany jako baza wiedzy (kontekst wzorcowy) dla Asystenta AI w LottoCAD2.

Skrypt jest podzielony na **uruchamialną sekcję główną** (bezpieczny przepływ odczytu i prezentacji danych) oraz **udokumentowane funkcje referencyjne** obejmujące pełne spektrum modułów `Game`, `Analysis`, `Documents`, `Editor`, `UI` i `Sql`. Zapisz go w kodowaniu **UTF-8 (bez BOM)** w folderze `python_examples`.

```python
# -*- coding: utf-8 -*-
"""
================================================================================
SZABLON WZORCOWY APPAPI PRO (LottoCAD2 - Pythonnet Bridge)
================================================================================
Ten plik stanowi kompletną dokumentację i wzorzec wywołań `appapi.call(...)`
dla silnika skryptowego LottoCAD2 oraz Asystenta AI generującego skrypty.

ZASADY OGÓLNE:
1. Wszystkie wywołania API przechodzą przez funkcję:
   wynik = appapi.call("Moduł.Metoda", param1=wartość1, param2=wartość2)
2. Indeksowanie losowań z RAM (`Analysis.GetSlice`):
   - indeks 0 to NAJŚWIEŻSZE losowanie w wybranym oknie analizy,
   - `offset` przesuwa start od najnowszego losowania wstecz,
   - `back` określa liczbę pobieranych losowań.
3. Panele edytorów ScintillaNET:
   - `"master"` -> główny (lewy/górny) obszar roboczy,
   - `"slave"`  -> pomocniczy (prawy/dolny) obszar wyników.
================================================================================
"""

from collections import Counter
from itertools import combinations


# ==============================================================================
# 1. MODUŁ: Game (Parametry aktywnej gry)
# ==============================================================================
def get_game_info():
    """
    Pobiera definicję i parametry aktywnej gry z bazy aplikacji.
    Zwracany słownik zawiera m.in.:
      - ID (int): identyfikator gry w bazie
      - Game_Code (str): kod gry (np. 'LOTTO', 'KENO', 'MULTI')
      - Game_Name (str): pełna nazwa gry
      - Nbrs_Pool_1 (int): wielkość puli liczb (np. 49 dla Lotto, 80 dla Multi)
      - Nbrs_Drawn_1 (int): liczba losowanych kul (np. 6 dla Lotto, 20 dla Multi)
      - Ticket_Cols (int): liczba kolumn na blankiecie kuponu
      - Ticket_Rows (int): liczba wierszy na blankiecie kuponu
    """
    game = appapi.call("Game.GetActive")
    return game


# ==============================================================================
# 2. MODUŁ: Analysis (Dane losowań, silniki analityczne i generatory)
# ==============================================================================
def demo_analysis_engines(pool_size, drawn_count):
    """
    Prezentuje wszystkie metody obliczeniowe i analityczne modułu Analysis.
    """
    # 2.1. Odczyt zakresu ustawionego aktualnie na pasku narzędzi LottoCAD2
    active_range = appapi.call("Analysis.GetActiveRange")
    offset = active_range["offset"]  # np. 0
    back = active_range["back"]      # np. 100

    # 2.2. Pobranie losowań z pamięci RAM (szybki dostęp bez zapytań SQL)
    # Zwraca listę słowników: [{'id': int, 'timeMinutes': int, 'numbers': list[int]}, ...]
    records = appapi.call("Analysis.GetSlice", offset=offset, back=back)
    draws = [rec["numbers"] for rec in records]

    if not draws:
        return None

    # 2.3. Macierz odstępów (Gaps) - ile losowań temu wypadła każda liczba z puli
    # Zwraca tablicę 2D: wiersze = losowania, kolumny = liczby od 1 do pool_size
    gaps_matrix = appapi.call(
        "Analysis.Gaps",
        draws=draws,
        totalNumbers=pool_size,
        drawnPerDraw=drawn_count,
        offset=0,
        count=len(draws)
    )

    # 2.4. Klasyfikacja liczb specjalnych (Gorące, Zimne, Spodziewane, Pewne, Ostatnie)
    spec_numbers = appapi.call(
        "Analysis.SpecNumbers",
        draws=draws,
        totalNumbers=pool_size,
        drawnPerDraw=drawn_count,
        offset=0,
        count=len(draws),
        percentile=50
    )

    # 2.5. Generator wykładniczy zakładów (ExpGen)
    # Tryb mode="tickets" zwraca list[list[int]], mode="formatted" zwraca gotowy tekst
    exp_options = {
        "draws": draws,
        "numALL": pool_size,
        "numLWZ": drawn_count,
        "paramOffset": 0,
        "paramBack": min(50, len(draws)),
        "paramTickets": 5,
        "paramEXP": 1.0
    }
    generated_tickets = appapi.call("Analysis.ExpGen", options=exp_options, mode="tickets")

    # 2.6. Wielopoziomowy algorytm predykcji paczek (AmsPredict)
    ams_result = appapi.call(
        "Analysis.AmsPredict",
        draws=draws,
        options={
            "PoolSize": pool_size,
            "Level": 3,
            "LevelStop": 3,
            "Offset": 0,
            "percentHotCold": 30.0,
            "LastColdMode": True,
            "ForceCold": True
        },
        packStart=1,
        packStop=6
    )

    # 2.7. Gotowy obiekt raportu predykcji paczek (do wstawienia przez Editor.SetPredictPackReport)
    pack_report = appapi.call(
        "Analysis.PredictPackReport",
        draws=draws,
        analysis={
            "poolSize": pool_size,
            "level": 3,
            "levelStop": 3,
            "offset": 0,
            "LastColdMode": True
        },
        packStart=3,
        packStop=6,
        reportOptions={
            "userHeader": "Raport AMS wygenerowany z Pythona",
            "userFooter": "Koniec raportu"
        }
    )

    # 2.8. Parsowanie surowego tekstu z zakładami na ustrukturyzowane tablice liczb
    parsed_tickets = appapi.call("Analysis.ParseTickets", text="1 2 3 4 5 6\n7 8 9 10 11 12")

    # 2.9. Pobranie ścieżek roboczych aplikacji (katalog główny, skrypty, dane)
    folders = appapi.call("Analysis.GetFolders")

    # 2.10. Okno Filtra Gaussa (parametry płaskie; bez nich: aktywna gra i edytor)
    draw_rows = [r["numbers"] for r in records]
    gauss = appapi.call("Analysis.ShowGaussFilter", draws=draw_rows, matrix=parsed_tickets["tickets"], pool=49, modal=False)

    # 2.11. Filtr Gaussa dla własnych statystyk (double); drawValues = jedna wartość na losowanie,
    # matrixValues = jedna wartość na wiersz matrixRows
    even_draw = [sum(1 for n in d if n % 2 == 0) for d in draw_rows]
    even_matrix = [sum(1 for n in t if n % 2 == 0) for t in parsed_tickets["tickets"]]
    multi = appapi.call(
        "Analysis.MultiFilter",
        matrixRows=parsed_tickets["tickets"],
        stats=[{"id": "even", "name": "Parzyste", "isBinary": False,
                "drawValues": even_draw, "matrixValues": even_matrix,
                "defaultMin": 0, "defaultMax": 6, "enabled": False}],
        pool=49,
        modal=False
    )

    # 2.12. System La Jolla C(n,k,q); nums opcjonalne, docId opcjonalny (dopisanie do dokumentu)
    short_system = appapi.call("Analysis.ShortSystem", n=12, k=6, q=3)
        "records": records,
        "draws": draws,
        "gaps_matrix": gaps_matrix,
        "spec_numbers": spec_numbers,
        "generated_tickets": generated_tickets,
        "ams_result": ams_result,
        "pack_report": pack_report,
        "parsed_tickets": parsed_tickets,
        "folders": folders,
        "gauss": gauss,
        "multi": multi,
        "short_system": short_system
    }


# ==============================================================================
# 3. MODUŁ: Documents i Editor (Zakładki, ScintillaNET, kolorowanie składni)
# ==============================================================================
def demo_documents_and_editor(pack_report=None):
    """
    Prezentuje zarządzanie kartami dokumentów oraz manipulację tekstem i tłem linii.
    """
    # 3.1. Lista wszystkich aktualnie otwartych kart
    open_docs = appapi.call("Documents.List")

    # 3.2. Rozwiązanie roli ('master' lub 'slave') lub ID do pełnego obiektu dokumentu
    active_slave = appapi.call("Documents.Resolve", target="slave")

    # 3.3. Utworzenie nowej karty w panelu 'slave' (lub 'master')
    new_doc = appapi.call(
        "Documents.Create",
        title="Raport_Testowy",
        target="slave",
        text="Nagłówek początkowy\n"
    )
    doc_id = new_doc["id"]

    # 3.4. Zastąpienie całej treści dokumentu (tylko dokumenty z Documents.Create; inaczej DOCUMENT_WRITE_PROTECTED)
    appapi.call("Editor.SetText", text="Linia 0: Ważny wynik\nLinia 1: Szczegóły\n", target=doc_id)

    # 3.5. Dopisanie pojedynczej linii (z automatycznym znakiem nowej linii)
    appapi.call("Editor.AppendLine", text="Linia 2: Dopisana przez AppendLine", target=doc_id)

    # 3.6. Dopisanie dowolnego bloku tekstu (bez wymuszania nowej linii)
    appapi.call("Editor.AppendText", text="Linia 3: Blok tekstu\n", target=doc_id)

    # 3.7. Odczyt całej zawartości tekstowej z edytora
    current_text = appapi.call("Editor.GetText", target=doc_id)

    # 3.8. Kolorowanie tła konkretnych wierszy (indeksowanie od 0, kolor HEX)
    appapi.call("Editor.ClearLineBackgrounds", target=doc_id)
    appapi.call("Editor.BackgroundLine", line=0, bkcolor="#2E4A2E", target=doc_id)

    # 3.9. Osadzenie sformatowanego raportu paczek (jeśli przekazano obiekt z PredictPackReport)
    if pack_report is not None:
        appapi.call("Editor.SetPredictPackReport", report=pack_report, target=doc_id)

    # 3.10. Zamknięcie karty bez pytania o zapis (przykład użycia - tu zakomentowane,
    # aby użytkownik widział utworzony dokument):
    # appapi.call("Documents.Close", target=doc_id, discardChanges=True)

    return doc_id, len(current_text)


# ==============================================================================
# 4. MODUŁ: UI (Interaktywne tabele WebView2 i okna dialogowe)
# ==============================================================================
def demo_ui_components(table_rows, gaps_matrix=None, interactive_prompts=False):
    """
    Prezentuje metody wizualizacji danych w WebView2 oraz okna dialogowe UI.
    UWAGA: Dla prezentacji tabelarycznych wyników analitycznych preferuj `UI.ShowTable`.
    """
    # 4.1. Interaktywna tabela HTML/WebView2 z sortowaniem i filtrowaniem
    # Parametr `data` to lista słowników o identycznych kluczach (kolumnach)
    if table_rows:
        appapi.call(
            "UI.ShowTable",
            data=table_rows,
            title="Najczęstsze pary liczb (WebView2)",
            format="objects"
        )

    # 4.2. Dedykowana macierz odstępów w WebView2 z zapamiętywaniem stanu widoku
    if gaps_matrix:
        appapi.call(
            "UI.ShowGapsTable",
            matrix=gaps_matrix,
            title="Macierz odstępów (Gaps)",
            cellChars=3,
            zerosOnly=False,
            stateKey="template_gaps_view"
        )

    # 4.3. Interaktywne okna dialogowe (wywoływane tylko gdy potrzebna jest decyzja użytkownika)
    if interactive_prompts:
        # Okno potwierdzenia Tak / Nie -> zwraca bool
        confirmed = appapi.call("UI.Confirm", message="Czy chcesz wybrać dokument źródłowy?")
        if confirmed:
            # Okno wyboru jednej z otwartych kart edytora -> zwraca doc_id (str) lub None
            selected_doc_id = appapi.call(
                "UI.SelectDocument",
                message="Wskaż kartę z zakładami:",
                title="Wybór dokumentu"
            )

            # Okno wyboru opcji z listy -> zwraca wybrany element (str) lub None
            selected_mode = appapi.call(
                "UI.Select",
                message="Wybierz tryb analizy:",
                options=["Częstość par", "Odstępy (Gaps)", "Predykcja AMS"],
                defaultValue="Częstość par"
            )
            return selected_doc_id, selected_mode

    return None, None


# ==============================================================================
# 5. MODUŁ: Sql (Bezpośredni odczyt z bazy danych SQLite)
# ==============================================================================
def demo_sql_queries(game_code):
    """
    Prezentuje wykonywanie zapytań SQL (SELECT) do wbudowanej bazy SQLite.
    """
    # 5.1. Zapytanie wierszowe (Sql.Query) -> zwraca {'rows': [dict, ...]}
    games_res = appapi.call(
        "Sql.Query",
        sql="SELECT ID, Game_Code, Game_Name, Nbrs_Pool_1, Nbrs_Drawn_1 FROM GAMES ORDER BY ID"
    )
    games_list = games_res.get("rows", [])

    # 5.2. Zapytanie skalarne (Sql.Scalar) -> zwraca {'value': Any, 'type': str}
    table_name = f"DRAWS_{game_code.upper()}"
    count_res = appapi.call(
        "Sql.Scalar",
        sql=f"SELECT COUNT(*) FROM {table_name}"
    )
    total_draws_in_db = count_res.get("value", 0)

    return games_list, total_draws_in_db


# ==============================================================================
# GŁÓWNY PRZEPŁYW WYKONANIA (Domyślny przykład uruchomieniowy)
# ==============================================================================
def main():
    # 1. Pobierz parametry bieżącej gry i zakresu analizy
    game = get_game_info()
    game_name = game.get("Game_Name", "Nieznana gra")
    pool_size = game.get("Nbrs_Pool_1", 49)
    drawn_count = game.get("Nbrs_Drawn_1", 6)

    rng = appapi.call("Analysis.GetActiveRange")
    offset = rng.get("offset", 0)
    back = rng.get("back", 100)

    # 2. Pobierz losowania z pamięci RAM
    records = appapi.call("Analysis.GetSlice", offset=offset, back=back)
    draws = [r["numbers"] for r in records]

    if not draws:
        appapi.call(
            "Documents.Create",
            title="Brak_Danych",
            target="slave",
            text=f"Brak losowań w buforze dla gry {game_name} (offset={offset}, back={back})."
        )
        return

    # 3. Przykładowa analityka: 25 najczęstszych par liczb w wybranym oknie
    pair_counter = Counter()
    for draw in draws:
        for pair in combinations(sorted(draw), 2):
            pair_counter[pair] += 1

    total_draws = len(draws)
    top_pairs = pair_counter.most_common(25)

    # Przygotowanie danych dla tabeli WebView2 (`UI.ShowTable`)
    table_data = []
    for rank, ((n1, n2), freq) in enumerate(top_pairs, start=1):
        pct = round((freq / total_draws) * 100.0, 2)
        table_data.append({
            "Pozycja": rank,
            "Para": f"{n1:02d} - {n2:02d}",
            "Wystąpienia": freq,
            "Procent_losowań": pct
        })

    # 4. Prezentacja wyników w interaktywnej tabeli WebView2
    appapi.call(
        "UI.ShowTable",
        data=table_data,
        title=f"{game_name} — Top 25 par (offset={offset}, back={total_draws})",
        format="objects"
    )


if __name__ == "__main__":
    main()

```
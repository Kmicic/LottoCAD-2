Szablon wiedzy o appapi:

```python
import json

# ---------------------
# Parametry wejściowe
# ---------------------
# pobiera dane aktywnej gry : {'ID': 8, 'Game_Code': 'MULTI_MULTI', 'Game_Name': 'Multi Multi', 'Table_Name': 'DRAWS_MULTI_MULTI', 'Update_TableName': 'multi_multi', 'Icons': 'icon_0', 'Nbrs_Pool_1': 80, 'Nbrs_Drawn_1': 20, 'Nbrs_Pool_2': 0, 'Nbrs_Drawn_2': 0, 'Has_Bonus_Number': 0, 'TicketPickMin': 1, 'TicketPickMax': 10, 'TicketPlaysMin': 1, 'TicketPlaysMax': 3, 'Ticket_Cols': 10, 'Ticket_Rows': 8, 'File_Prefix': 'MM', 'File_Ext': 'TXT', 'Update_Json': None, 'Print_Json': None}
game = appapi.call("Game.GetActive")

# pobiera zakres zadanych przez użytkownika losowań do analizy
# {'offset': 0, 'back': 300} offset przesunięcie od ostatniego wstecz, back ilość losowań pobranych
rng = appapi.call("Analysis.GetActiveRange")

# pobiera zakres losowań pierwsze są najświeższe
# [{'id': 17165, 'timeMinutes': 14146440, 'numbers': [1, 8, 9, 10, 13, 20, 41, 42, 46, 47, 51, 53, 57, 61, 62, 65, 67, 68, 72, 75]},
draws = appapi.call(
    "Analysis.GetSlice",
    offset=rng["offset"],
    back=rng["back"]
)

pool_size = game["Nbrs_Pool_1"] # ilość wszystkich liczb gry
draw_size = game["Nbrs_Drawn_1"] # ilość liczb losowanych

# użytkownik wybiera dokument z danymi wejsciowymi np json text.
doc_id = appapi.call("UI.SelectDocument",
                     message = "Wybierz dokument jako tekst wejściowy:", 
                     title = "Wybierz dokument z listy")
source = appapi.call("Editor.GetText", target=doc_id)
result = json.loads(source)
# ---------------------
#  Ciało skryptu
# ---------------------

# ----------------------------------------------------------
# WWyjście : ZAPIS JSON
# ----------------------------------------------------------

# tworzy nowy dokument w panelu slave (wyniki)
doc = appapi.call(
    "Documents.Create",
    title="AnalysisJson",
    target="slave"
)


# w dokumencie zamieszcza tekst tu json.dumps
appapi.call(
    "Editor.SetText",
    text=json.dumps(
        result,
        indent=2,
        ensure_ascii=False
    ),
    target=doc["id"]
)

```



# Kafejnīca „Pupiņa”

Vienkārša kafejnīcas pasūtījumu tīmekļa lietotne. Klients var apskatīt ēdienkarti, izveidot pasūtījumu un pārbaudīt tā statusu. Saskarne veidota ar HTML, CSS un parastu JavaScript, serveris izmanto Python un Flask, bet dati tiek glabāti SQLite datu bāzē.

## Uzstādīšana un palaišana

Komandas izpildiet terminālī no projekta mapes:

```bash
python -m pip install -r requirements.txt
python app.py
```

Pēc palaišanas atveriet pārlūkā [http://127.0.0.1:5000](http://127.0.0.1:5000). Ja `kafejnica.db` vēl neeksistē, lietotne to izveido automātiski, vispirms izpildot `shema.sql` un pēc tam `sakuma_dati.sql`.

## Testu palaišana

No projekta mapes izpildiet:

```bash
python testi.py
```

Komanda palaiž visas testu grupas: datu bāzes, SQL vaicājumu, REST API un saskarnes testus.

## Projektā iekļautie faili

```text
.
├── app.py                 # Flask serveris un REST API
├── requirements.txt       # Python bibliotēku saraksts
├── testi.py               # Projekta testi
├── shema.sql              # SQLite tabulu struktūra
├── sakuma_dati.sql        # Sākotnējie ēdieni un pasūtījumi
├── palaist_sql.py         # SQL vaicājumu palaišanas palīgrīks
├── prasibas.md            # Projekta prasības
├── AGENTS.md              # Darba norādījumi
├── .gitignore             # Git ignorētie faili
├── static/
│   ├── index.html         # Tīmekļa lapas struktūra
│   ├── style.css          # Lapas izskats un pielāgošanās ekrānam
│   └── app.js             # Saskarnes darbība un API pieprasījumi
└── vaicajumi/
    ├── v1.sql             # Pieejamo ēdienu saraksts
    ├── v2.sql             # Pasūtījumu kopsummas
    └── v3.sql             # Trīs visvairāk pārdotie ēdieni
```

`kafejnica.db` tiek izveidota automātiski, un `.gitignore` to neiekļauj Git krātuvē.

## REST API

API pieprasījumi un atbildes izmanto JSON. Kļūdu atbildēs ir lauks `kluda` ar paskaidrojumu latviešu valodā.

| Metode | Adrese | Apraksts | Statusa kodi |
|---|---|---|---|
| `GET` | `/api/edieni` | Atgriež pieejamos ēdienus, sakārtotus pēc kategorijas un cenas. | `200` — veiksmīgi |
| `POST` | `/api/pasutijumi` | Pārbauda un izveido pasūtījumu. | `201` — izveidots; `400` — nederīgs pieprasījums |
| `GET` | `/api/pasutijumi/<id>` | Atgriež pasūtījumu, tā rindas un kopsummu. | `200` — atrasts; `404` — nav atrasts |
| `PATCH` | `/api/pasutijumi/<id>` | Maina pasūtījuma statusu atbilstoši atļautajai secībai. | `200` — veiksmīgi mainīts; `400` — nederīgi dati vai neatļauta maiņa; `404` — pasūtījums nav atrasts |

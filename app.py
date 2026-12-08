import sqlite3
from contextlib import contextmanager
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory


MAPE = Path(__file__).resolve().parent
app = Flask(__name__, static_folder=None)
app.config["KAFEJNICA_DB"] = "kafejnica.db"

STATUSI = ("jauns", "gatavo", "gatavs", "izsniegts")


def atvert_db():
    db_cels = app.config["KAFEJNICA_DB"]
    db_jau_ir = Path(db_cels).exists()
    db = sqlite3.connect(db_cels)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")

    if not db_jau_ir:
        shema = (MAPE / "shema.sql").read_text(encoding="utf-8")
        sakuma_dati = (MAPE / "sakuma_dati.sql").read_text(encoding="utf-8")
        db.executescript("BEGIN;\n" + shema + "\n" + sakuma_dati + "\nCOMMIT;")

    return db


@contextmanager
def db_savienojums():
    db = atvert_db()
    try:
        yield db
    finally:
        db.close()


def kludas_atbilde(teksts, statuss=400):
    return jsonify({"kluda": teksts}), statuss


def pasutijuma_dati(db, pasutijuma_id):
    pasutijums = db.execute(
        """
        SELECT id, klients, statuss, izveidots
        FROM pasutijumi
        WHERE id = ?
        """,
        (pasutijuma_id,),
    ).fetchone()
    if pasutijums is None:
        return None

    rindas = db.execute(
        """
        SELECT e.nosaukums, r.daudzums, r.cena_centi
        FROM pasutijuma_rindas AS r
        JOIN edieni AS e ON e.id = r.ediena_id
        WHERE r.pasutijuma_id = ?
        ORDER BY r.id
        """,
        (pasutijuma_id,),
    ).fetchall()
    rindas_json = [dict(rinda) for rinda in rindas]
    kopsumma = sum(rinda["daudzums"] * rinda["cena_centi"] for rinda in rindas)

    return {
        "id": pasutijums["id"],
        "klients": pasutijums["klients"],
        "statuss": pasutijums["statuss"],
        "izveidots": pasutijums["izveidots"],
        "rindas": rindas_json,
        "kopsumma_centi": kopsumma,
    }


@app.route("/", methods=["GET"])
def sakums():
    return send_from_directory(MAPE / "static", "index.html")


@app.route("/style.css", methods=["GET"])
def stils():
    return send_from_directory(MAPE / "static", "style.css")


@app.route("/app.js", methods=["GET"])
def javascript():
    return send_from_directory(MAPE / "static", "app.js")


@app.route("/api/edieni", methods=["GET"])
def dabut_edienus():
    with db_savienojums() as db:
        edieni = db.execute(
            """
            SELECT id, nosaukums, kategorija, cena_centi
            FROM edieni
            WHERE pieejams = 1
            ORDER BY kategorija ASC, cena_centi ASC
            """
        ).fetchall()
    return jsonify([dict(ediena) for ediena in edieni]), 200


@app.route("/api/pasutijumi", methods=["POST"])
def izveidot_pasutijumu():
    dati = request.get_json(silent=True)
    if not isinstance(dati, dict):
        return kludas_atbilde("Pieprasījumam jābūt derīgam JSON objektam.")

    klients = dati.get("klients")
    if not isinstance(klients, str) or not klients.strip():
        return kludas_atbilde("Klienta vārds nedrīkst būt tukšs.")
    if len(klients) > 40:
        return kludas_atbilde("Klienta vārds nedrīkst pārsniegt 40 rakstzīmes.")

    rindas = dati.get("rindas")
    if not isinstance(rindas, list) or not rindas:
        return kludas_atbilde("Pasūtījumā jābūt vismaz vienai ēdiena rindai.")

    apvienotas_rindas = {}
    with db_savienojums() as db:
        for rinda in rindas:
            if not isinstance(rinda, dict):
                return kludas_atbilde("Katrai pasūtījuma rindai jābūt JSON objektam.")

            ediena_id = rinda.get("ediena_id")
            if isinstance(ediena_id, bool) or not isinstance(ediena_id, int):
                return kludas_atbilde("Ēdiena ID jābūt veselam skaitlim.")

            daudzums = rinda.get("daudzums")
            if (
                isinstance(daudzums, bool)
                or not isinstance(daudzums, int)
                or not 1 <= daudzums <= 10
            ):
                return kludas_atbilde("Daudzumam jābūt veselam skaitlim no 1 līdz 10.")

            ediens = db.execute(
                """
                SELECT id, cena_centi
                FROM edieni
                WHERE id = ? AND pieejams = 1
                """,
                (ediena_id,),
            ).fetchone()
            if ediens is None:
                return kludas_atbilde("Ēdiens neeksistē vai nav pieejams.")

            if ediena_id not in apvienotas_rindas:
                apvienotas_rindas[ediena_id] = {
                    "daudzums": 0,
                    "cena_centi": ediens["cena_centi"],
                }
            apvienotas_rindas[ediena_id]["daudzums"] += daudzums
            if apvienotas_rindas[ediena_id]["daudzums"] > 10:
                return kludas_atbilde("Viena ēdiena kopējais daudzums nedrīkst pārsniegt 10.")

        with db:
            kursors = db.execute(
                "INSERT INTO pasutijumi (klients, statuss) VALUES (?, ?)",
                (klients, "jauns"),
            )
            pasutijuma_id = kursors.lastrowid
            for ediena_id, rinda in apvienotas_rindas.items():
                db.execute(
                    """
                    INSERT INTO pasutijuma_rindas
                        (pasutijuma_id, ediena_id, daudzums, cena_centi)
                    VALUES (?, ?, ?, ?)
                    """,
                    (
                        pasutijuma_id,
                        ediena_id,
                        rinda["daudzums"],
                        rinda["cena_centi"],
                    ),
                )

    kopsumma = sum(
        rinda["daudzums"] * rinda["cena_centi"]
        for rinda in apvienotas_rindas.values()
    )
    return jsonify(
        {
            "id": pasutijuma_id,
            "klients": klients,
            "statuss": "jauns",
            "kopsumma_centi": kopsumma,
        }
    ), 201


@app.route("/api/pasutijumi/<int:pasutijuma_id>", methods=["GET"])
def dabut_pasutijumu(pasutijuma_id):
    with db_savienojums() as db:
        pasutijums = pasutijuma_dati(db, pasutijuma_id)
    if pasutijums is None:
        return kludas_atbilde("Pasūtījums nav atrasts.", 404)
    return jsonify(pasutijums), 200


@app.route("/api/pasutijumi/<int:pasutijuma_id>", methods=["PATCH"])
def mainit_pasutijuma_statusu(pasutijuma_id):
    dati = request.get_json(silent=True)
    if not isinstance(dati, dict):
        return kludas_atbilde("Pieprasījumam jābūt derīgam JSON objektam.")

    jaunais_statuss = dati.get("statuss")
    if not isinstance(jaunais_statuss, str) or jaunais_statuss not in STATUSI:
        return kludas_atbilde("Norādīts neatļauts pasūtījuma statuss.")

    with db_savienojums() as db:
        pasutijums = db.execute(
            "SELECT statuss FROM pasutijumi WHERE id = ?",
            (pasutijuma_id,),
        ).fetchone()
        if pasutijums is None:
            return kludas_atbilde("Pasūtījums nav atrasts.", 404)

        pasreizeja_indekss = STATUSI.index(pasutijums["statuss"])
        if (
            pasreizeja_indekss == len(STATUSI) - 1
            or jaunais_statuss != STATUSI[pasreizeja_indekss + 1]
        ):
            return kludas_atbilde("Statusu drīkst mainīt tikai par vienu soli uz priekšu.")

        with db:
            db.execute(
                "UPDATE pasutijumi SET statuss = ? WHERE id = ?",
                (jaunais_statuss, pasutijuma_id),
            )
        pasutijums = pasutijuma_dati(db, pasutijuma_id)

    return jsonify(pasutijums), 200


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)

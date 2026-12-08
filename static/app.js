"use strict";

const edienkartesSadala = document.getElementById("edienkarte");
const pasutijumaForma = document.getElementById("pasutijuma-forma");
const klientaLauks = document.getElementById("klients");
const kopsummasLauks = document.getElementById("kopsumma");
const pasutijumaZinojums = document.getElementById("pasutijuma-zinojums");
const pasutitPoga = document.getElementById("pasutit-poga");
const statusaForma = document.getElementById("statusa-forma");
const pasutijumaNumuraLauks = document.getElementById("pasutijuma-numurs");
const parbauditPoga = document.getElementById("parbaudit-poga");
const statusaRezultats = document.getElementById("statusa-rezultats");

function formatetNaudu(cents) {
  const eiro = Math.floor(cents / 100);
  const atlikums = String(cents % 100).padStart(2, "0");
  return `${eiro},${atlikums} €`;
}

function paraditZinojumu(element, teksts, veids) {
  element.textContent = teksts;
  element.classList.toggle("message-error", veids === "error");
  element.classList.toggle("message-success", veids === "success");
  element.hidden = !teksts;
}

function paraditAtbildesKludu(atbilde, noklusejums) {
  if (atbilde && typeof atbilde.kluda === "string" && atbilde.kluda) {
    return atbilde.kluda;
  }
  return noklusejums;
}

function izveidotEdienaRindu(ediena) {
  const rinda = document.createElement("li");
  rinda.className = "menu-item";

  const apraksts = document.createElement("div");
  const nosaukums = document.createElement("span");
  nosaukums.className = "menu-item__name";
  nosaukums.textContent = ediena.nosaukums;

  const cena = document.createElement("span");
  cena.className = "menu-item__price";
  cena.textContent = formatetNaudu(ediena.cena_centi);
  apraksts.append(nosaukums, cena);

  const daudzumaVadiba = document.createElement("div");
  daudzumaVadiba.className = "quantity-control";

  const etikete = document.createElement("label");
  const ievadesId = `ediena-daudzums-${ediena.id}`;
  etikete.htmlFor = ievadesId;
  etikete.textContent = "Daudzums";

  const ievade = document.createElement("input");
  ievade.id = ievadesId;
  ievade.className = "quantity-input";
  ievade.type = "number";
  ievade.min = "0";
  ievade.max = "10";
  ievade.step = "1";
  ievade.value = "0";
  ievade.inputMode = "numeric";
  ievade.dataset.edienaId = String(ediena.id);
  ievade.dataset.cenaCenti = String(ediena.cena_centi);
  ievade.setAttribute("aria-label", `Daudzums: ${ediena.nosaukums}`);

  daudzumaVadiba.append(etikete, ievade);
  rinda.append(apraksts, daudzumaVadiba);
  return rinda;
}

function paraditEdienkarti(edieni) {
  edienkartesSadala.replaceChildren();
  if (edieni.length === 0) {
    const pazinojums = document.createElement("p");
    pazinojums.className = "notice";
    pazinojums.textContent = "Pašlaik ēdienkarte ir tukša.";
    edienkartesSadala.append(pazinojums);
    return;
  }

  const kategorijas = new Map();
  for (const ediens of edieni) {
    if (!kategorijas.has(ediens.kategorija)) {
      kategorijas.set(ediens.kategorija, []);
    }
    kategorijas.get(ediens.kategorija).push(ediens);
  }

  for (const [kategorija, grupasEdieni] of kategorijas) {
    const kategorijasSadala = document.createElement("section");
    kategorijasSadala.className = "menu-category";

    const virsraksts = document.createElement("h3");
    virsraksts.textContent = kategorija;

    const saraksts = document.createElement("ul");
    saraksts.className = "menu-list";
    for (const ediens of grupasEdieni) {
      saraksts.append(izveidotEdienaRindu(ediens));
    }

    kategorijasSadala.append(virsraksts, saraksts);
    edienkartesSadala.append(kategorijasSadala);
  }
}

function dabutDaudzumu(ievade) {
  const daudzums = ievade.valueAsNumber;
  if (!Number.isInteger(daudzums) || daudzums < 0 || daudzums > 10) {
    return null;
  }
  return daudzums;
}

function atjaunotKopsummu() {
  let kopsummaCenti = 0;
  const ievades = edienkartesSadala.querySelectorAll(".quantity-input");
  for (const ievade of ievades) {
    const daudzums = dabutDaudzumu(ievade);
    const cenaCenti = Number(ievade.dataset.cenaCenti);
    if (daudzums !== null) {
      kopsummaCenti += daudzums * cenaCenti;
    }
  }
  kopsummasLauks.textContent = formatetNaudu(kopsummaCenti);
}

async function ieladetEdienkarti() {
  let atbilde;
  try {
    atbilde = await fetch("/api/edieni");
  } catch {
    edienkartesSadala.textContent = "Neizdevās sazināties ar serveri. Mēģiniet vēlreiz.";
    return;
  }

  let dati;
  try {
    dati = await atbilde.json();
  } catch {
    edienkartesSadala.textContent = "Servera atbildi neizdevās nolasīt.";
    return;
  }

  if (!atbilde.ok) {
    edienkartesSadala.textContent = paraditAtbildesKludu(
      dati,
      "Neizdevās ielādēt ēdienkarti."
    );
    return;
  }
  if (!Array.isArray(dati)) {
    edienkartesSadala.textContent = "Servera atbildei par ēdienkarti jābūt sarakstam.";
    return;
  }

  paraditEdienkarti(dati);
  atjaunotKopsummu();
}

pasutijumaForma.addEventListener("input", (notikums) => {
  if (notikums.target.matches(".quantity-input")) {
    atjaunotKopsummu();
  }
  if (pasutijumaZinojums.textContent) {
    paraditZinojumu(pasutijumaZinojums, "", "");
  }
});

pasutijumaForma.addEventListener("submit", async (notikums) => {
  notikums.preventDefault();
  paraditZinojumu(pasutijumaZinojums, "", "");

  if (!klientaLauks.value.trim()) {
    paraditZinojumu(pasutijumaZinojums, "Ievadiet savu vārdu.", "error");
    klientaLauks.focus();
    return;
  }
  if (!pasutijumaForma.reportValidity()) {
    return;
  }

  const rindas = [];
  for (const ievade of edienkartesSadala.querySelectorAll(".quantity-input")) {
    const daudzums = dabutDaudzumu(ievade);
    if (daudzums === null) {
      ievade.reportValidity();
      return;
    }
    if (daudzums > 0) {
      rindas.push({
        ediena_id: Number(ievade.dataset.edienaId),
        daudzums,
      });
    }
  }

  if (rindas.length === 0) {
    paraditZinojumu(pasutijumaZinojums, "Izvēlieties vismaz vienu ēdienu.", "error");
    return;
  }

  pasutitPoga.disabled = true;
  try {
    let atbilde;
    try {
      atbilde = await fetch("/api/pasutijumi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          klients: klientaLauks.value,
          rindas,
        }),
      });
    } catch {
      paraditZinojumu(
        pasutijumaZinojums,
        "Neizdevās sazināties ar serveri. Mēģiniet vēlreiz.",
        "error"
      );
      return;
    }

    let dati;
    try {
      dati = await atbilde.json();
    } catch {
      paraditZinojumu(pasutijumaZinojums, "Servera atbildi neizdevās nolasīt.", "error");
      return;
    }

    if (!atbilde.ok) {
      paraditZinojumu(
        pasutijumaZinojums,
        paraditAtbildesKludu(dati, "Pasūtījumu neizdevās izveidot."),
        "error"
      );
      return;
    }
    if (
      !dati
      || !Number.isInteger(dati.id)
      || !Number.isInteger(dati.kopsumma_centi)
    ) {
      paraditZinojumu(pasutijumaZinojums, "Servera atbilde par pasūtījumu nav derīga.", "error");
      return;
    }

    paraditZinojumu(
      pasutijumaZinojums,
      `Pasūtījums Nr. ${dati.id} pieņemts. Kopā ${formatetNaudu(dati.kopsumma_centi)}.`,
      "success"
    );
    pasutijumaForma.reset();
    atjaunotKopsummu();
    klientaLauks.focus();
  } finally {
    pasutitPoga.disabled = false;
  }
});

function paraditPasutijumaStatusu(pasutijums) {
  statusaRezultats.replaceChildren();

  const virsraksts = document.createElement("h3");
  virsraksts.textContent = `Pasūtījums Nr. ${pasutijums.id}`;

  const klients = document.createElement("p");
  klients.textContent = `Klients: ${pasutijums.klients}`;

  const statuss = document.createElement("p");
  statuss.textContent = `Statuss: ${pasutijums.statuss}`;

  const rinduSaraksts = document.createElement("ul");
  rinduSaraksts.className = "status-order-lines";
  for (const rinda of pasutijums.rindas) {
    const sarakstaRinda = document.createElement("li");
    const rindasSumma = rinda.daudzums * rinda.cena_centi;
    sarakstaRinda.textContent =
      `${rinda.nosaukums} × ${rinda.daudzums} — ${formatetNaudu(rindasSumma)}`;
    rinduSaraksts.append(sarakstaRinda);
  }

  const kopsumma = document.createElement("p");
  kopsumma.className = "status-total";
  kopsumma.textContent = `Kopā: ${formatetNaudu(pasutijums.kopsumma_centi)}`;

  statusaRezultats.append(virsraksts, klients, statuss, rinduSaraksts, kopsumma);
}

statusaForma.addEventListener("submit", async (notikums) => {
  notikums.preventDefault();
  if (!statusaForma.reportValidity()) {
    return;
  }

  statusaRezultats.replaceChildren();
  parbauditPoga.disabled = true;
  try {
    let atbilde;
    try {
      atbilde = await fetch(
        `/api/pasutijumi/${encodeURIComponent(pasutijumaNumuraLauks.value)}`
      );
    } catch {
      statusaRezultats.textContent =
        "Neizdevās sazināties ar serveri. Mēģiniet vēlreiz.";
      statusaRezultats.classList.add("message-error");
      return;
    }

    let dati;
    try {
      dati = await atbilde.json();
    } catch {
      statusaRezultats.textContent = "Servera atbildi neizdevās nolasīt.";
      statusaRezultats.classList.add("message-error");
      return;
    }

    if (atbilde.status === 404) {
      statusaRezultats.textContent = "Pasūtījums nav atrasts";
      statusaRezultats.classList.add("message-error");
      return;
    }
    if (!atbilde.ok) {
      statusaRezultats.textContent = paraditAtbildesKludu(
        dati,
        "Neizdevās pārbaudīt pasūtījumu."
      );
      statusaRezultats.classList.add("message-error");
      return;
    }
    if (!dati || !Array.isArray(dati.rindas) || !Number.isInteger(dati.kopsumma_centi)) {
      statusaRezultats.textContent = "Servera atbilde par pasūtījumu nav derīga.";
      statusaRezultats.classList.add("message-error");
      return;
    }

    statusaRezultats.classList.remove("message-error");
    paraditPasutijumaStatusu(dati);
  } finally {
    parbauditPoga.disabled = false;
  }
});

ieladetEdienkarti();

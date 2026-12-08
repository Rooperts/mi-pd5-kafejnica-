SELECT e.nosaukums, SUM(r.daudzums) AS pardots -- Izvēlas ēdiena nosaukumu un saskaita pārdoto daudzumu.
FROM pasutijuma_rindas AS r -- Nolasa pārdoto ēdienu daudzumus no pasūtījumu rindām.
JOIN edieni AS e ON e.id = r.ediena_id -- Pievieno ēdiena nosaukumu katrai pasūtījuma rindai.
GROUP BY e.id, e.nosaukums -- Saskaita daudzumus atsevišķi katram ēdienam.
ORDER BY pardots DESC, e.nosaukums ASC -- Vispirms liek lielākos pārdošanas daudzumus, vienādus sakārto pēc nosaukuma.
LIMIT 3; -- Atgriež tikai trīs visvairāk pārdotos ēdienus.

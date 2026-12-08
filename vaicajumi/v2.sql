SELECT p.id, p.klients, COALESCE(SUM(r.daudzums * r.cena_centi), 0) AS kopsumma_centi -- Izvēlas pasūtījuma numuru, klientu un rindu cenu reizinājumu summu; pasūtījumam bez rindām summa ir 0.
FROM pasutijumi AS p -- Nolasa pasūtījumus.
LEFT JOIN pasutijuma_rindas AS r ON r.pasutijuma_id = p.id -- Pievieno pasūtījuma rindas, saglabājot arī pasūtījumus bez rindām.
GROUP BY p.id, p.klients -- Aprēķina atsevišķu kopsummu katram pasūtījumam un klientam.
ORDER BY p.id ASC; -- Kārto pasūtījumus pēc numura augošā secībā.

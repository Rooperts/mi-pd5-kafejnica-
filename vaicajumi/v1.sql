SELECT nosaukums, kategorija, cena_centi -- Izvēlas ēdiena nosaukumu, kategoriju un cenu centos.
FROM edieni -- Nolasa datus no ēdienu tabulas.
WHERE pieejams = 1 -- Atstāj tikai pieejamos ēdienus.
ORDER BY kategorija ASC, cena_centi ASC; -- Kārto pēc kategorijas un tad pēc cenas augošā secībā.

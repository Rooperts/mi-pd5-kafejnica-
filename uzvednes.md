# Uzvedņu veidnes darbam ar MI aģentu

Nokopē vajadzīgo veidni un aizstāj tekstu leņķiekavās ar sava uzdevuma informāciju.

## 1. Plāns pirms koda

```text
Izlasi <prasību fails> un, ja nepieciešams, apskati arī <citi konteksta faili>.

Uzdevums: <uzdevums>

Pagaidām neraksti kodu un nemaini failus. Sagatavo īsu plānu, kurā norādi:
- paredzēto pieeju un galvenos soļus;
- kurus failus būtu jāmaina un kāpēc;
- kā pārbaudīsi rezultātu: <testa komanda vai pārbaudes veids>;
- kas prasībās ir neskaidrs un par ko man jāizlemj.

Ja prasībās trūkst informācijas, uzdod jautājumus, nevis izdomā atbildes.
```

## 2. Jauna funkcionalitāte ar ierobežojumiem un testiem

```text
Izlasi <prasību fails> un izveido funkcionalitāti:
<funkcionalitātes apraksts>

Atļauts mainīt tikai šos failus: <faili>.
Nemainīt šos failus vai mapes: <aizliegtie faili un mapes>.

Pirms izmaiņām apskati esošo kodu un ievēro projekta tehnoloģijas un nosaukumu principus.
Ja prasības nav skaidras vai vajadzētu mainīt failu ārpus atļautā saraksta, vispirms jautā.

Pēc izmaiņām palaid: <testa komanda>.
Ja tests neizdodas, izlabo lietotnes kodu, nevis testus.
Beigās īsi uzskaiti mainītos failus, paskaidro, ko tie dara, un apkopo testa rezultātu.
```

## 3. Precīza izmaiņa vienā failā

```text
Maini tikai šo failu: <fails>.

Veic tikai šo izmaiņu:
<prasība>

Nemaini citus failus, tostarp: <aizliegtie faili>.
Ja prasību nav iespējams izpildīt, nemainot norādīto failu, vispirms paskaidro kāpēc un jautā.

Pēc izmaiņām palaid: <testa komanda>.
Beigās parādi, kuras faila sadaļas vai rindas mainīji, un norādi pārbaudes rezultātu.
```

# Parketvloer App — Parket Specialist Gouda

Interne web-app van Parket Specialist Gouda voor het opmeten van parketvloeren bij de klant, het plannen van het werk en het bijhouden van klanten, taken, offertes en Parketmeester-schades. De app is gemaakt voor gebruik op de telefoon of tablet op locatie, maar werkt ook op de computer.

De hele app staat in **één HTML-bestand** (`parketvloer_app_XXX.html`). Gegevens, inloggen en bestanden lopen via **Supabase**.

> Deze README beschrijft versie **153**.

---

## Inhoud

1. [Functies](#functies)
2. [Techniek](#techniek)
3. [Installeren en in gebruik nemen](#installeren-en-in-gebruik-nemen)
4. [Database (Supabase)](#database-supabase)
5. [Parketmeester en CUF-import](#parketmeester-en-cuf-import)
6. [E-mails automatisch bij de klant (mailsync)](#e-mails-automatisch-bij-de-klant-mailsync)
7. [Backup](#backup)
8. [Ritten (rittenregistratie)](#ritten-rittenregistratie)
9. [Zonder internet (offline)](#zonder-internet-offline)
10. [Wijzigingen doorvoeren](#wijzigingen-doorvoeren)
11. [Beveiliging](#beveiliging)
12. [Bekende beperkingen](#bekende-beperkingen)

---

## Functies

### Beginscherm
- **Vandaag**: de datum, de afspraken en agenda-items van vandaag, en de taken die vandaag (of eerder) moeten gebeuren.
- Tegels: **Winkelbezoek**, **Nieuwe opmeting**, **Klanten**, **Agenda**, **Taken** en **Overzicht**.
- **Tandwiel** rechts in de zwarte balk: gebruikersinstellingen (wie ben je, profiel, thema licht/donker, **schermbreedte**, meldingen).
- **Schermbreedte** (per apparaat, onthouden in de browser): *Automatisch* (op schermen vanaf 1100 px worden agenda, klantenlijst en overzicht beeldvullend; formulieren blijven 860 px), *Computer (breed)* (alles tot 1600 px breed) of *Telefoon (smal)* (480 px, zoals op een telefoon).
- **⟳** in de balk: pagina verversen. Het bolletje ernaast laat zien of er automatisch is opgeslagen (✓), of het opslaan bezig is (…) of is mislukt (!).

### Winkelbezoek
Voor het gesprek aan de toonbank (gemaakt voor een liggende tablet; op de telefoon onder elkaar). Vooral aantikken, weinig typen:
- **Klant:** bestaande klant zoeken en koppelen, of een nieuwe klant invullen (na straat + nr. wordt de **postcode en plaats automatisch opgezocht**; zijn er meerdere plaatsen met dat adres, dan kies je uit de dichtstbijzijnde; postcode + nr. vult straat en plaats aan); **volgende stap** (offerte maken, inmeten plannen, info mailen, klant denkt na).
- **Ruimtes & geschatte m²** (snelknoppen per ruimte, totaal wordt opgeteld), **plinten** (soort: MDF wit, MDF ongelakt, eiken massief, eiken fineer, kwartrond/deklat, bestaande of geen; aantal meter en hoogte/details), **praktisch** (vloerverwarming, huisdieren, kinderen, …), ondergrond, wanneer klaar, budget.
- **Vloer:** type (o.a. lamelparket, duoplank, vloerdelen, tapis, bourgogne, laminaat, pvc of **renovatie**), houtsoort, patroon, afwerking, monster/kleur en notities.
- **➜ Zet klant in Moneybird:** maakt met één tik een contact in Moneybird aan met naam, adres, postcode, plaats, telefoon en e-mail (via de Edge Function `moneybird-contact`). Staat de klant er al (zelfde e-mail, of zelfde naam en postcode), dan vraagt de app of dat bestaande contact gebruikt moet worden; er ontstaan geen dubbele contacten. Daarna staat er *✓ Staat in Moneybird* met een link, ook later in het klantdossier.
- **📋 Kopieer tekst:** zet klantgegevens en een offerte-indicatie als tekst op het klembord.
- **Opslaan** maakt (of werkt bij) het klantdossier met status *Winkel*. Opgeslagen in `klanten.winkelbezoek` (JSON).

In het klantdossier (Klantgegevens) staat bovenaan **Status van de klus**: *Winkel → Offerte → Ingemeten → Opdracht* (aantikken om te wijzigen), met daaronder wat er in de winkel besproken is. Zodra er in het tabblad Vloer een ruimte is ingemeten, gaat de status vanzelf naar *Ingemeten*, en zie je bij Vloer en in het dossier het verschil tussen de **gemeten** en de **in de winkel geschatte** m². De klantenlijst toont de status en kan erop filteren; *Vandaag* en *Overzicht* tonen klanten uit de winkel die nog ingemeten moeten worden.

### Overzicht
Alles wat aandacht nodig heeft op één scherm:
- **Vandaag**: agenda en taken van vandaag.
- **Agenda**: de komende 7 dagen, per dag gegroepeerd.
- **Taken**: alle openstaande taken, direct af te vinken.
- **Checklist niet compleet vóór legdatum**: klanten met een legdatum binnen 7 dagen (of al voorbij) waarvan de checklist nog niet af is.
- **Offerte nog te versturen**: met een X om een klant als "niet doorgegaan" weg te halen.
- **Openstaand bij Parketmeester**: dossiers die nog niet op "Afgerond" staan.

### Klanten
- Zoeken op naam, adres, plaats, dossiernummer of type opdracht.
- **Filteren op type opdracht**: Nieuwe vloer, Renovatie, Aanheling, Schade, Schoonmaken en oliën, Parketmeester of "Geen type ingevuld".
- Sorteren op naam of datum, route openen in Google Maps, klant verwijderen.
- Blokken met laatste wijzigingen, openstaande offertes en checklist-waarschuwingen.

### Opmeting (tabbladen bij een klant)
| Tabblad | Inhoud |
|---|---|
| **Klantgegevens** | Bezoekdatum en -tijd, bezoeker, naam/adres/contact, **contactpersonen** (partner, huurder, aannemer, … met naam, rol, telefoon en e-mail; bellen/mailen met één tik), type woning, lift/trappen, ruimtes, **type opdracht**, notities, en één regel **✉ e-mails** (aantal + laatste mail) die doorlinkt naar een aparte pagina met alle e-mails van de klant (automatisch opgehaald uit de mailbox, zie [mailsync](#e-mails-automatisch-bij-de-klant-mailsync)) |
| **Type vloer** | Type, houtsoort, sortering, leverancier, legwijze, patroon, afmetingen, bewerkingen, afwerking |
| **Controle** | Ondergrond, vochtmetingen, vloerverwarming, scheuren, krastest, vlakheid, enz. |
| **Vloer** | Ruimtes per verdieping (L × B), aftrek, afvalpercentage, netto en totaal inclusief afval |
| **Extra materiaal** | Alleen zichtbaar bij Renovatie/Aanheling/Schade als bij "Hout nodig?" **Ja** is gekozen. Zelfde opbouw als Vloer, plus een omschrijving van het materiaal |
| **Plinten / Afdeklatten / Profielen** | Lengtes per ruimte, specificaties, afvalpercentage |
| **Foto's** | Meerdere foto's tegelijk uploaden (worden automatisch verkleind), met omschrijving en ruimte |
| **Samenvatting** | Alles op één pagina, ook te exporteren als PDF (afdrukken) |
| **Checklist** | Bestellingen (vloer, plinten, ondervloer, lijm, afdeklatten, olie/lak) met leverancier en datum, **planning legger** (naam, legdatum, aantal dagen), bezorgschema, offerte-PDF |
| **Offerte** | Diensten kiezen en berekenen; concept-offerte aanmaken in **Moneybird** |
| **Tarieven** | Diensten en tarieven beheren (gedeeld voor alle klanten) |
| **Parketmeester** | Alleen zichtbaar bij type opdracht Parketmeester: dossiernummer, status en samenvatting van het CUF-bestand |

Alles wordt **automatisch opgeslagen**, ongeveer 2,5 seconde na een wijziging. Opslaan begint pas als er een naam of adres is ingevuld.

### Agenda
Dag-, week- en maandweergave. De weekweergave kan **naast elkaar** (rooster met tijden, dagen als kolommen, zoals Outlook; op de telefoon zijwaarts scrollen) of **onder elkaar** (lijst per dag). De keuze wordt per apparaat onthouden. In de agenda staan:
- bezoeken (kleur per bezoeker: Raoul blauw, Mireille rood);
- verwachte leveringen uit de checklist;
- **vloer leggen**: een klus van meerdere dagen staat op elke werkdag als "dag 1/3", "dag 2/3", enz. Zaterdag en zondag worden overgeslagen;
- bezorgingen;
- losse afspraken met **begin en eind** (datum + tijd), of **hele dag**; een afspraak over meerdere dagen staat op elke dag in de regel *hele dag* met "dag 1/2" enz. (met **wie gaat** — Raoul blauw, Mireille rood, anders groen — en adres, telefoon en e-mailadres; bij het kiezen van een klant worden deze automatisch ingevuld, en telefoon/e-mail zijn aantikbaar).

**Zoeken:** het zoekveld bovenin de agenda doorzoekt alle agenda-items (titel, klant, adres/plaats, legger, telefoon, e-mail, notitie), ook buiten de getoonde periode. Resultaten: eerst *Komend*, daaronder ingeklapt *Eerder*; een tik springt naar die datum en laat het item oplichten.

**Adres bij een afspraak:** losse velden *Straat en huisnummer*, *Postcode* en *Plaats*. Tijdens het typen in het straatveld verschijnen adressuggesties (vanaf 3 tekens); een tik vult straat, postcode en plaats in. Wie alleen straat + huisnummer (en eventueel plaats) typt, krijgt bij het verlaten van het veld de postcode erbij; wie postcode + huisnummer typt, krijgt de straat en plaats erbij. Adressen rond Gouda komen bovenaan. De adressen komen van de **PDOK Locatieserver** (gratis adresdienst van de overheid, geen sleutel nodig). Zonder internet werkt het formulier gewoon, alleen zonder suggesties. Opgeslagen wordt het als één tekst in `afspraken.adres` (bijv. *Kerkweg-West 3, 2742 BC Waddinxveen*); bij bewerken wordt die weer in de drie velden gesplitst.
**Bellen:** naast het telefoonnummer in het afspraakformulier staat de knop **📞 Bellen** (actief zodra er een nummer staat).

**Nieuwe klant vanuit een afspraak:** staat de klant nog niet in de app, tik dan onder het e-mailveld op **＋ Nieuwe klant maken van deze gegevens** (of op *＋ Nieuwe klant maken* in de klantenlijst als je zoekterm niets vindt). Vul voor- en achternaam in (een getypte naam in het klantveld wordt al voorgesteld); straat, huisnummer, postcode, plaats, telefoon en e-mail van de afspraak gaan mee. De nieuwe klant wordt direct aan de afspraak gekoppeld. Bestaat er al een klant met hetzelfde adres, telefoonnummer of e-mailadres, dan vraagt de app eerst of je die wilt koppelen.

Na het opslaan van een afspraak springt de agenda naar de (begin)datum ervan en licht de afspraak kort op.

### Taken
Eigen takenlijst met optionele klant en datum. Taken die te laat zijn, worden rood gemarkeerd.

---

## Techniek

- **Frontend**: één los HTML-bestand met HTML, CSS en JavaScript erin. Er is geen build-stap en er zijn geen externe libraries nodig.
- **Backend**: [Supabase](https://supabase.com)
  - **Auth**: inloggen met e-mail en wachtwoord. De sessie wordt automatisch ververst.
  - **Database** (PostgREST): tabellen `klanten`, `afspraken`, `taken`, `gebruikers`, `tarief_items`, `tarief_instellingen` en `klant_emails`.
  - **Storage**: bucket `Documenten` voor foto's (`fotos/<klant-id>/…`), offerte-PDF's en profielfoto's.
  - **Edge Functions**: `moneybird-offerte` maakt een concept-offerte aan in Moneybird op basis van een klant-id; `moneybird-contact` zet de NAW-gegevens uit een winkelbezoek als contact in Moneybird (met controle op dubbele contacten). Beide gebruiken de secrets `MONEYBIRD_TOKEN` en `MONEYBIRD_ADMINISTRATION_ID`.
- **Mailsync** (PHP op de Antagonist-hosting, naast de mailer): haalt elke 15 minuten de mails van en aan klanten op en zet ze in `klant_emails`.
- De Supabase-URL en de publieke (publishable) sleutel staan bovenaan het script als `SB_URL` en `SB_KEY`.
- In de browser (`localStorage`) worden alleen het gekozen thema (`pvThema`) en de gekozen gebruiker (`pvGebruiker`) bewaard. Alle andere gegevens staan in Supabase.

---

## Installeren en in gebruik nemen

1. Zet het HTML-bestand op een webserver, bijvoorbeeld bij de hosting van de website, op GitHub Pages of Netlify. Het moet via **https** bereikbaar zijn.
2. Open de link op de telefoon en log in met je Supabase-account.
3. Tip: kies in de browser **"Zet op beginscherm"** (iPhone: deelknop → Zet op beginscherm). De app opent dan als een gewone app.
4. Nieuwe gebruikers maak je aan in het Supabase-dashboard (Authentication → Users). Een wachtwoord resetten gaat ook daar.

---

## Database (Supabase)

### Kolommen die later zijn toegevoegd
Sommige functies hebben kolommen nodig die er bij een oudere database nog niet zijn. Voer dit **één keer** uit in de **SQL Editor** van Supabase. Het is veilig om dit vaker te doen, omdat bestaande kolommen worden overgeslagen.

```sql
alter table klanten
  add column if not exists checklist_legger_dagen text,   -- aantal dagen legger
  add column if not exists schade_dossiernummer  text,    -- Parketmeester dossiernummer
  add column if not exists schade_status         text,    -- Parketmeester status
  add column if not exists schade_cuf            text,    -- ingelezen CUF-begroting (JSON)
  add column if not exists hout_nodig            text,    -- 'ja' / 'nee'
  add column if not exists extra_materiaal       text,    -- opmeting extra materiaal (JSON)
  add column if not exists emails                text,    -- (oud) geplakte e-mails; overgezet naar klant_emails
  add column if not exists contactpersonen       text,    -- extra contactpersonen per klant (JSON)
  add column if not exists winkelbezoek          text,    -- gesprek in de winkel (JSON)
  add column if not exists klus_status           text;    -- winkel | offerte | ingemeten | opdracht

alter table afspraken
  add column if not exists email                 text,    -- e-mailadres bij handmatige afspraak
  add column if not exists bezoeker              text,    -- wie gaat (bepaalt de kleur)
  add column if not exists einddatum             date,    -- leeg = zelfde dag
  add column if not exists eindtijd              text,
  add column if not exists hele_dag              boolean not null default false;
```

**Vangnet:** ontbreekt een van deze kolommen nog, dan blijft de app gewoon werken. Je krijgt dan één keer een melding dat dat onderdeel nog niet wordt bewaard.

### Opslag van lijsten
Opmetingen, foto's, vochtmetingen, gekozen diensten, de CUF-begroting, het extra materiaal en de contactpersonen staan als **JSON-tekst** in één kolom per onderdeel, bijvoorbeeld `vloer_opmeting`, `fotos` en `extra_materiaal`.

---

## Parketmeester en CUF-import

Schades van Parketmeester komen binnen via het portaal **pop.mkb-logic.nl**. Daar kun je een schade exporteren als **CUF** (Calculatie Uitwissel Formaat, CUF-XML versie 4.003).

**Werkwijze:**
1. Exporteer de schade in het portaal als CUF.
2. Kies in de app bij **Klantgegevens → Type opdracht** de optie **Parketmeester**.
3. Klik op **⇪ CUF-bestand uploaden** en kies het bestand.
4. In het tabblad **Parketmeester** zie je dan het dossiernummer, de status en de samenvatting van de begroting: arbeid, materiaal & overig, totaal excl. en incl. btw, extra uren, en beide tabellen met subtotalen.
5. Vul naam, adres en telefoon zelf in. Die staan niet in het CUF-bestand.

**Wat de app uit het CUF-bestand leest:**
- `PROJECTGEGEVENS/@PROJECTNUMMER` wordt het dossiernummer;
- `PROJECTGEGEVENS/@AANMAAKDATUM` wordt de datum van de begroting;
- elke `BEGROTINGSREGEL` levert omschrijving, hoeveelheid, eenheid, prijs en btw;
- `STAARTGEGEVENS/@AANNEEMSOM` wordt het totaal excl. btw.

Regels die beginnen met "Arbeid" of "Uurtarief" tellen als **arbeid**, de rest als **materiaal & overig**.

**Statussen:** Ontvangen → Afspraak gepland → Hersteld → Teruggemeld in portaal → Afgerond.

Parketmeester-klanten verschijnen niet bij "Offerte nog te versturen", omdat de offerte via het portaal loopt.

---

## Edge Function `moneybird-contact` installeren

1. Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**.
2. Naam: `moneybird-contact` (precies zo).
3. Plak de inhoud van `moneybird-contact/index.ts` en klik op **Deploy**.
4. Controleer bij **Edge Functions → Secrets** dat de Moneybird-secrets er staan (dezelfde als voor `moneybird-offerte`). De functie zoekt naar `MONEYBIRD_TOKEN` (of `MONEYBIRD_API_TOKEN` / `MONEYBIRD_ACCESS_TOKEN`) en `MONEYBIRD_ADMINISTRATION_ID` (of `MONEYBIRD_ADMIN_ID`). Hebben ze een andere naam, voeg ze dan onder deze naam toe.
5. Laat "Verify JWT" aan staan: alleen ingelogde gebruikers van de app kunnen de functie gebruiken.

---

## E-mails automatisch bij de klant (mailsync)

Mails van en aan een klant komen vanzelf in de app te staan. Bij Klantgegevens staat een regel met het aantal e-mails en de laatste mail; **Bekijk →** opent de pagina met alle e-mails.

**Hoe het werkt**
- `mailsync.php` staat op de Antagonist-hosting (`public_html/mailer/mailsync.php`) en wordt elke 15 minuten gestart door een cronjob.
- Het script leest **alleen-lezen** de **Inbox** en de **Verzonden**-map via IMAP. Mails blijven ongelezen en worden niet verplaatst.
- Elke mail van of aan een e-mailadres dat bij een klant in de app staat (het hoofdadres **of** het adres van een contactpersoon), komt in de tabel `klant_emails`. Mails van niet-klanten worden overgeslagen. Bijlagen worden niet opgeslagen.
- Bij antwoorden wordt het geciteerde vorige bericht weggelaten, zodat elke mail alleen zijn eigen tekst toont.
- Dubbele mails worden voorkomen via de Message-ID (uniek per klant).
- De eerste keer worden de mails van de afgelopen 90 dagen opgehaald. Daarna alleen nieuwe.

**Bestanden**
| Bestand | Plaats |
|---|---|
| `mailsync.php` | `domains/parketspecialistgouda.nl/public_html/mailer/` |
| `config.php` (uit `config.voorbeeld.php`) | `domains/parketspecialistgouda.nl/mailsync/` — **buiten** public_html |
| `state.json`, `mailsync.log` | worden automatisch aangemaakt in dezelfde map als `config.php` |
| `klant_emails.sql` | één keer uitvoeren in de Supabase SQL Editor |

**Testen:** open `https://parketspecialistgouda.nl/mailer/mailsync.php?token=<web_token>&test=1`. Je ziet dan of inloggen op de mailbox lukt, welke mappen worden gelezen en of Supabase en de tabel bereikbaar zijn. Er wordt dan niets opgeslagen.

**Cronjob (elke 15 minuten)** via DirectAdmin → *Geavanceerde functies* → *Cronjobs* → *Cronjob aanmaken*: Minuut `*/15`, de overige velden `*`, en als commando (met je eigen DirectAdmin-gebruikersnaam op de plaats van `debXXXXX`):
```
/usr/local/bin/php -q -f /home/debXXXXX/domains/parketspecialistgouda.nl/public_html/mailer/mailsync.php > /dev/null 2>&1
```

**PHP-extensie imap:** het script heeft de PHP-extensie `imap` nodig. Meldt de test dat die ontbreekt, zet hem dan aan in de PHP-instellingen van je hosting. Vanaf PHP 8.4 zit imap niet meer standaard in PHP. Kies dan eventueel PHP 8.3 voor dit domein, of vraag Antagonist-support om hulp.

**Beveiliging**
- `config.php` bevat het mailboxwachtwoord en de **service_role-sleutel** van Supabase. Die mag nooit in `public_html` of in de app staan.
- Zonder het juiste token geeft `mailsync.php` via het web een 404.
- Gebruikers in de app kunnen mails alleen **lezen** en **weghalen**. Toevoegen gebeurt alleen door het script.

**Goed om te weten**
- Krijgt een klant (of contactpersoon) pas later een e-mailadres, dan worden alleen de mails **vanaf dat moment** gekoppeld, niet eerdere.
- Werkt het niet? Kijk in `mailsync.log`, of draai de test-URL hierboven.
- Wil je alles opnieuw laten inlezen, verwijder dan `state.json`. Dubbele mails worden overgeslagen.

## Backup

Er zijn twee soorten backup. Samen zorgen ze dat er altijd een kopie is, ook buiten Supabase en buiten Antagonist.

### 1. Elke nacht automatisch op de server (`backup.php`)
- Elke nacht haalt het script **alle tabellen** uit Supabase en zet ze in een zip-bestand: `backup/gegevens/backup-JJJJ-MM-DD.zip` (per tabel een JSON-bestand + `info.json` met de aantallen). Het script vindt de tabellen zelf; een vaste lijst dient als vangnet.
- **Foto's en PDF's** (Supabase Storage, bucket `Documenten`) worden gekopieerd naar `backup/bestanden/…`. Alleen nieuwe of gewijzigde bestanden worden gedownload. Bestanden die in de app verwijderd zijn, blijven in de backup staan.
- **Bewaren:** de laatste 30 dagen, plus de backup van de 1e van elke maand gedurende 12 maanden. Oudere worden automatisch opgeruimd.
- Het script **leest alleen** uit Supabase en verandert daar niets.
- De map `backup` staat **naast** `public_html` en is dus niet via internet te openen (er staat voor de zekerheid ook een `.htaccess` in die alles weigert).
- Het gebruikt de Supabase-sleutel en de `web_token` uit `mailsync/config.php`. Een eigen `backup/config.php` (uit `config.voorbeeld.php`) mag ook.
- Logboek: `backup/backup.log`. Wil je een mail als het mislukt? Voeg in `mailsync/config.php` de regel `'mail_bij_fout' => 'info@parketspecialistgouda.nl',` toe.
- Inloggegevens van de app (Supabase Auth) zitten niet in de backup; die staan los in Supabase.

| Bestand | Plaats |
|---|---|
| `backup.php` | `domains/parketspecialistgouda.nl/public_html/mailer/` (naast `mailsync.php`) |
| `terugzetten.php` | `domains/parketspecialistgouda.nl/public_html/mailer/` |
| backups, `backup.log` | worden automatisch aangemaakt in `domains/parketspecialistgouda.nl/backup/` |

**Testen:** open `https://parketspecialistgouda.nl/mailer/backup.php?token=<web_token>&test=1`. Je ziet welke tabellen gevonden worden, hoeveel rijen erin staan en hoeveel foto's/PDF's er zijn. Er wordt dan niets opgeslagen. Zonder `&test=1` maakt hij echt een backup (de eerste keer kan dat bij veel foto's een paar runs duren; de rest volgt vanzelf de volgende nacht).

**Cronjob (elke nacht om 03:17)** via DirectAdmin → *Cronjobs*: Minuut `17`, Uur `3`, de overige velden `*`, en als commando:
```
/usr/local/bin/php -q -f /home/debXXXXX/domains/parketspecialistgouda.nl/public_html/mailer/backup.php > /dev/null 2>&1
```

### 2. Handmatig downloaden in de app
Tandwiel → **Backup** → **⬇ Backup downloaden**. Je krijgt één bestand `parketvloer-backup-JJJJ-MM-DD.json` met alle tabellen (zonder foto's en PDF's). Zet het op een USB-stick of in de cloud, bijvoorbeeld één keer per maand. Onder de knop staat wanneer je op dit apparaat voor het laatst een backup hebt gedownload (oranje na 35 dagen).

### Terugzetten (`terugzetten.php`)
Open `https://parketspecialistgouda.nl/mailer/terugzetten.php?token=<web_token>`.
1. Kies een backup (datum). Er gebeurt dan nog niets.
2. Kies een tabel, bijvoorbeeld `klanten`. Je ziet welke rijen **nu ontbreken** in de app (bijv. een per ongeluk verwijderde klant) en welke **anders** zijn dan in de backup.
3. **Alle ontbrekende terugzetten** voegt alleen de ontbrekende rijen weer toe; bestaande rijen blijven onaangeroerd. **Oude versie terugzetten** zet één rij terug zoals hij in de backup stond (daarna gedane wijzigingen aan die ene rij gaan verloren; je krijgt eerst een waarschuwing).
4. **Foto's en PDF's:** *Controleer welke bestanden in de app ontbreken* → ontbrekende bestanden opnieuw uploaden.
- Er wordt nooit iets verwijderd.
- Een in de app gedownloade backup (`parketvloer-backup-….json`) kun je ook gebruiken: zet het bestand via DirectAdmin → Bestandsbeheer in de map `backup/gegevens`.
- **Tip:** test het één keer, bijvoorbeeld door een proefklant aan te maken, de nacht af te wachten, de proefklant te verwijderen en hem met `terugzetten.php` terug te halen.

## Ritten (rittenregistratie)

Tegel **Ritten** op het beginscherm. De app maakt per dag een voorstel voor de ritten met de leaseauto, op basis van de agenda. Jij loopt het na en keurt het goed.

**Eenmalig instellen** (⚙️ Instellingen bovenaan het Ritten-scherm): thuisadres (vertrek en terugkomst), wiens ritten (Raoul), standaard "hoe gereden", vanaf hoeveel uur een gat "lang" is, en vanaf hoe laat een afspraak een avondafspraak is.

**Hoe een voorstel ontstaat**
- Alle afspraken van die dag met **Wie gaat = Raoul** (en bezoeken/legdagen waar Raoul bij staat), op volgorde van tijd: thuis → afspraak → afspraak → … → thuis.
- Afspraken van Mireille tellen niet mee. Afspraken **zonder** "wie gaat" staan erbij, maar uitgevinkt.
- Een **avondafspraak** wordt een aparte rit van huis en terug. Bij een **lang gat** vraagt de app of je tussendoor naar huis ging.
- Afspraken zonder adres (pakhuis, beurs): adres ter plekke invullen. **+ Stop toevoegen** voor iets wat niet in de agenda stond.
- Afgezegd? Vinkje weg. Volgorde anders? ↑ ↓.
- Vink in een afspraak **Geen rit** aan als die nooit een rit is (bijv. telefonisch).

**Afstanden** worden berekend met PDOK (adressen) en de openbare routeserver van OSRM (snelste route). Beide zijn gratis en hebben geen account nodig. Berekende afstanden worden onthouden in `route_cache`. Pas je een km aan (behalve bij "omgereden"), dan onthoudt de app die afstand voor die route, ook voor de terugweg. Vind de routeserver iets niet, dan vul je de km zelf in.

**Controle op adressen:** onder elk adres staat welk adres de app gevonden heeft (groen), of een waarschuwing als het niet gevonden is. Een rit van meer dan 60 km krijgt een waarschuwing en moet bij goedkeuren bevestigd worden. Staat er een verkeerd gevonden adres, verbeter dan het adres (met postcode en plaats) en klik op **↻ Km opnieuw**: de app vergeet dan de gevonden adressen en berekende afstanden van die dag (niet je eigen aangepaste km) en rekent opnieuw. Bij het zoeken krijgen adressen dicht bij huis voorrang, en een postcode of plaatsnaam in het adres moet kloppen.

**Goedkeuren** slaat de ritten van die dag op (tabel `ritten`). Een goedgekeurde dag kun je met **Opnieuw bewerken** aanpassen.

**Herhaalafspraken:** in het afspraakformulier **🔁 Elke week herhalen** met de dagen (bijv. Delft ma/di/wo, winkel za). Vakanties zet je bij **Weken overslaan**. In de agenda kun je bij één keer kiezen voor **Alleen deze keer overslaan**. Verwijderen verwijdert de hele reeks (met waarschuwing).

**Kilometerstand:** vul bijvoorbeeld elke maandag vóór de eerste rit de stand in. De tabel laat per periode zien: gereden volgens de teller, geregistreerd in de app, en het verschil (rood als het meer dan 3% of 5 km afwijkt). Dagen die nog niet zijn goedgekeurd worden genoemd.

**Exporteren:** kies **Per maand**, **Per kwartaal** of **Per jaar** en de periode → **⬇ Exporteer**. Het Excel-bestand heeft dezelfde opmaak als de eigen Rittenregistratie: per maand een tabblad met de titel *Parket Specialist Gouda <jaar>*, merk/type/kenteken van de auto (in te stellen bij ⚙️ Instellingen), en de kolommen Datum, Werktijd, Begin kilometerstand, Eind kilometerstand, Aantal km, Adres van vertrek, Adres van aankomst, Zakelijk/privé, plus een extra kolom *Hoe gereden*. Onderaan staat een Totaal (en bij privéritten ook "waarvan zakelijk/privé"). Een ingevulde kilometerstand komt bij de eerste rit van die dag. Bij kwartaal en jaar komt er een tabblad **Overzicht** bij met de km per maand. Alleen goedgekeurde dagen komen in de export. De Excel-bibliotheek (ExcelJS) wordt alleen bij het exporteren geladen, van cdnjs.

**Database:** voer één keer `ritten.sql` uit in de Supabase SQL Editor. Dat maakt de tabellen `ritten`, `ritten_dagen`, `tellerstanden`, `route_cache`, `adres_cache` en `ritten_instellingen` aan en voegt aan `afspraken` de kolommen `herhaal_dagen`, `herhaal_tot`, `herhaal_overslaan` en `geen_rit` toe. Alles is alleen toegankelijk voor ingelogde gebruikers.

## Zonder internet (offline)

**Niveau 1: openen en bekijken zonder internet** (vanaf versie 152).

- **De app opent zonder internet.** Het bestand `sw.js` (een *service worker*) bewaart de app op het apparaat. Met internet haalt hij bij elke start de nieuwste versie op; zonder internet (of als dat langer dan 5 seconden duurt) opent de bewaarde versie. `sw.js` moet naast `index.html` in de GitHub-repository staan. Zonder dat bestand werkt de rest wel, maar opent de app niet zonder internet.
- **Gegevens bekijken:** alles wat de app leest (klanten, afspraken, taken, tarieven, ritten …) wordt bewaard op het apparaat (Cache Storage, `pv-gegevens-v1`). Na het opstarten met internet wordt ook een volledige kopie van alle klanten bewaard (hooguit eens per 30 minuten), zodat je offline elke klant kunt openen.
- **Inlog blijft bewaard:** zonder internet wordt de inlog niet meer gewist (voorheen moest je na een uur offline opnieuw inloggen). De allereerste keer inloggen kan alleen met internet.
- **Uitloggen** wist de bewaarde gegevens van dat apparaat. Staan er nog onverzonden wijzigingen, dan waarschuwt de app eerst.
- **Foto's** die al online stonden worden offline niet getoond (die staan in Supabase Storage). Offline gemaakte foto's wel.
- **iPhone/iPad:** zet de app op het beginscherm (Safari → Delen → *Zet op beginscherm*). Safari kan gegevens van gewone websites na een tijd niet gebruiken wissen; bij een beginscherm-app is dat risico veel kleiner.

**Niveau 2: ook opslaan zonder internet** (vanaf versie 153).

- Elke wijziging zonder internet (opmeting, klantgegevens, afspraak, taak, winkelbezoek, ritten goedkeuren, kilometerstand …) gaat in een **wachtrij** op het apparaat (IndexedDB). Die blijft bewaard, ook als je de app sluit of het apparaat herstart.
- In de app zie je je wijzigingen meteen: de app legt de wachtrij over de bewaarde gegevens heen.
- **Foto's en handtekeningen** worden zonder internet op het apparaat bewaard en meteen getoond. Ze worden geüpload zodra er internet is; de link in de klant is al de definitieve.
- **Nieuwe klant offline:** krijgt meteen zijn definitieve nummer (uuid), dus je kunt er direct foto's aan toevoegen. Een nieuwe afspraak of taak krijgt een tijdelijk nummer dat bij het versturen wordt vervangen.
- **Slim samenvoegen:** meerdere wijzigingen aan dezelfde klant worden één wijziging. Bij een klant worden alleen de velden verstuurd die echt zijn veranderd; zo overschrijf je geen wijzigingen die iemand anders intussen aan andere velden heeft gedaan. Heeft iemand anders hetzelfde veld gewijzigd, dan wint de offline wijziging. Iets dat offline is aangemaakt en weer verwijderd, wordt helemaal niet verstuurd.
- **Balk bovenaan:**
  - oranje: *Geen internet — N wijzigingen bewaard op dit apparaat*;
  - blauw: *N wijzigingen worden verstuurd…* (met knop *Nu versturen*);
  - rood: *N wijzigingen konden niet worden opgeslagen* (de server weigerde ze), met *Opnieuw proberen*, *Weggooien* en *Details*.
- **Versturen** gebeurt automatisch zodra er weer internet is, bij het opstarten en elke minuut als er iets wacht. Daarna worden de gegevens ververst.
- **Werkt niet offline:** adressen en postcodes zoeken, afstanden berekenen, Moneybird, offerte-PDF's, e-mails ophalen, profielfoto en de Excel-export.

---

## Wijzigingen doorvoeren

- **Let op:** de regels `apple-touch-icon` en `apple-mobile-web-app-title` bovenin `<head>` zorgen voor het icoon en de naam "Opmeten" op het beginscherm. Pas je `index.html` op GitHub zelf aan, geef die wijziging dan ook door, zodat een volgende versie hem niet overschrijft.
- **Versienummer:** staat bovenin het script als `const APP_VERSIE = '153'` (en `APP_VERSIE_DATUM`). Het is te zien in de zwarte balk (bijv. *v134*), op het inlogscherm en onderaan het beginscherm. Verhoog het bij elke nieuwe versie. De app kijkt elke 30 minuten (en bij terugkeren naar de app) of er op de server een hoger nummer staat en toont dan een balk *"Versie … is beschikbaar"* met een knop **Verversen**.
- **Oudere iPads/iPhones:** de app moet werken vanaf **iOS 11.3 / Safari 11.1**. Gebruik daarom in het script géén nieuwere notaties zoals `?.`, `??`, `??=`, `catch {` zonder `(e)`, `.flatMap()`, `.replaceAll()`, `.at()` of `structuredClone`. Eén zo'n regel zorgt er op een oud apparaat voor dat het hele script niet start (inloggen doet dan niets). Controle: het script moet zonder fouten te parsen zijn als ECMAScript 2018 (bijv. met `acorn`, `ecmaVersion: 2018`). Start het script toch niet, dan toont de app na 2,5 seconde een rode melding *"Deze browser is te oud voor de app"*.
- Elke nieuwe versie krijgt een hoger nummer: `parketvloer_app_125.html` → `parketvloer_app_126.html`. Zo kun je altijd terug naar een vorige versie.
- Nieuwe functies zijn zo veel mogelijk **los toegevoegd**. Bestaande functies (`bouwOpslaanData`, `laadKlant`, `resetFormulier`, `switchTab`, `sbFetch`, enz.) worden "ingepakt" in plaats van herschreven, zodat de oude werking blijft bestaan.
- Een nieuwe functie die een databasekolom nodig heeft, krijgt:
  1. een regel in het SQL-blok hierboven;
  2. een vangnet in `sbFetch`, zodat de app blijft werken als de kolom nog ontbreekt.
- Na het vervangen van het bestand op de server: druk in de app op **⟳** of ververs de pagina.

---

## Beveiliging

De sleutel in het bestand (`SB_KEY`) is de **publieke** sleutel van Supabase. Het is normaal dat die in het bestand staat. De echte beveiliging zit in het inloggen en in **Row Level Security (RLS)**.

### Huidige instellingen (gecontroleerd op 24 oktober 2026)
| Onderdeel | Instelling |
|---|---|
| Zelf een account aanmaken | **Uit** (Authentication → Sign In / Providers → "Allow new users to sign up") |
| `klanten`, `afspraken`, `taken`, `gebruikers` | RLS aan, alleen voor ingelogde gebruikers |
| `tarief_items`, `tarief_instellingen` | RLS aan, één regel per tabel: alles toegestaan voor `authenticated` |
| `klant_emails` | RLS aan: lezen en verwijderen voor `authenticated`. Toevoegen alleen via het mailsync-script (service_role) |
| Storage-bucket `Documenten` | Lezen, uploaden en bijwerken alleen voor `authenticated`. Verwijderen kan niet via de app |

Een test vanaf buiten (zonder inlog, met alleen de publieke sleutel) gaf **niets** terug uit de tabellen en de bestandslijst.

### Afspraken
- **Nieuwe gebruiker:** maak het account zelf aan via Authentication → Users → *Add user*. Zet het zelf aanmelden niet weer aan.
- **Nieuwe tabel:** zet direct RLS aan en geef alleen `authenticated` toegang, nooit `anon` of `public`:
  ```sql
  alter table public.<tabel> enable row level security;
  create policy "<tabel> ingelogd" on public.<tabel>
    for all to authenticated using (true) with check (true);
  ```
- **Snel controleren** of er nog ergens te ruime regels zijn:
  ```sql
  select schemaname, tablename, policyname, roles, cmd
  from pg_policies
  where 'anon' = any(roles) or 'public' = any(roles);
  ```
  Dit hoort **geen rijen** op te leveren.
- Foto's en PDF's zijn bereikbaar via **openbare links**, zodat ze in de app en de PDF-samenvatting te zien zijn. Wie een link heeft, kan het bestand openen, maar een lijst met bestanden opvragen kan niet meer. Deel die links dus niet onnodig.
- Zet de **service role key** nooit in het HTML-bestand. Die hoort alleen in de Edge Function (bijvoorbeeld voor Moneybird). Die functie heeft geen last van RLS.

---

## Bekende beperkingen

- E-mails worden ongeveer elke 15 minuten opgehaald, dus niet direct.
- Een CUF-bestand bevat geen klantgegevens. Die moet je met de hand invullen.
- Een nieuwe opmeting wordt pas opgeslagen als er een naam of adres is ingevuld.
- Voor de app is internet nodig. Zonder verbinding wordt er niet opgeslagen (het bolletje bovenin wordt dan rood).
- Bij een klus van meerdere dagen telt de agenda geen weekenden mee.
- De samenvatting als PDF loopt via de afdrukfunctie van de browser. Kies daar "Opslaan als PDF".

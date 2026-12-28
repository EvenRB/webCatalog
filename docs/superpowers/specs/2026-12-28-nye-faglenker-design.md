# Nye Faglenker: plan

**Dato:** 28. desember 2026
**Status:** Til godkjenning

## Hvorfor

Faglenker er en katalog med 297 lenker som ikke er endret siden 29. mai 2026. Den drukner i norske etatssider, og ingenting viser hva som er nytt. Even vil fjerne støyen, fylle på med nye, geniale vibekodede prosjekter innenfor fagområdene som finnes, og gjøre siden levende og lett å bruke.

## Mål

- Nye funn er det første man ser, i et spotlight man kan sveipe i og leke med.
- Man finner riktig lenke på noen sekunder, også på mobil.
- Det er så enkelt å legge til et funn at det faktisk blir gjort.

**Ikke mål:** innlogging, adminpanel, kommentarer eller database.
**Det som ville vært mislykket:** en flott forside som står urørt i sju måneder til.

## Det Even har bestemt

- Norske offentlige lenker som bare er støy skal ut.
- Nytt innhold er nye vibekodede prosjekter fra folk på nettet, innenfor områdene siden har.
- Nye funn ligger øverst på forsiden.
- Den endelige utgaven ligger alltid på faglenker.vercel.app. Hver utgivelse kontrolleres der før den meldes ferdig.
- Forsiden skal være levende og interaktiv, med spotlight på nye funn og mulighet til å sveipe gjennom en showcase.

## Vurderte forsider

1. **Nye funn øverst (valgt).** Gir siden liv, men krever jevnlig påfyll.
2. Søk og fag øverst. Raskest oppslag, men nye prosjekter drukner.
3. Bildevegg med alt. Mest visuell, men tyngst å finne fram i.

## Slik blir siden

**Spotlight.** Seks funn, ett om gangen, hvert med egen farge. Man sveiper på mobil, drar med mus eller bruker piler og tastatur. Det bytter bare når man selv vil. Tegningene beveger seg, og en knapp stopper bevegelsen. Lyset følger pekeren. Bevegelse er av for dem som har bedt om redusert bevegelse. Hvert funn vises med et kort opptak eller bilde av verktøyet, eller en liten ting man kan prøve på stedet. De seks i skissen beholder sine tegnede miniversjoner.

**Søk.** Ett søkefelt som alltid er synlig. Treff på hele ord og ordstart, med synonymer, slik at «kunstig intelligens» og «KI» gir det samme. Beste treff først. Søk og fagområde lagres i adressen, så en lærer kan dele akkurat den visningen.

**Fagområder.** 41 kategorier (12 av dem med bare én lenke) blir 13: Matematikk, Naturfag, Verdensrommet, Kropp og helse, Kart og geografi, Historie og samfunn, Språk og oppslag, Koding og KI, Design og håndverk, Musikk og kunst, Teknikk og elektronikk, Spill og byggverk, Kurs, video og verktøy.

**Hyllene.** Én hylle per fagområde som man kan sveipe i, med kort som har ekte skjermbilde, navn, én setning og adresse. Der et skjermbilde mangler, vises en tegning for fagområdet. «Se alle» åpner hele fagområdet, og «Overrask meg» trekker et tilfeldig kort. Filter for «Uten innlogging» og «Bare nye». «Ny» vises i 60 dager.

**Beholdes:** adressen faglenker.vercel.app, logoen, mørk modus og valget mellom norsk og engelsk. Teknikken er den samme (Astro, statisk side på Vercel).

## Opprydding

- 68 lenker ut, 5 som Even avgjør, 30 norske beholdes. Se `ryddeliste.md` i prosjektets filer. De fem usikre blir stående til Even sier noe annet.
- Lenker som bare er til privat bruk ut først.
- Seks lenker til er borte eller aldri blitt ferdige, og fjernes: Cargo Bridge, Cells Alive, Partiguiden, TheirTube, NDLA på YouTube og Fange.no. Fire til åpnet seg ikke trygt og fjernes også: HyperPhysics, Orbit Simulator, Lokalhistoriewiki og Kart i skolen. Ti lenker får ny adresse.
- Beskrivelser på engelsk oversettes til norsk (rundt 80).
- 142 lenker mangler pris og vises i dag som gratis. Prisene kontrolleres, og bare unntakene merkes.

## Slik kommer nytt innhold inn

1. **Tips fra Even:** Lim inn en lenke i prosjektet. Claude prøver verktøyet, skriver teksten og foreslår fagområde.
2. **Ukentlig leting:** Claude leter på GitHub, Hacker News og lignende og foreslår opptil fem funn.
3. **Even sier ja eller nei.** Ingenting publiseres uten det.

Et funn tas inn når det virker i nettleseren, kan prøves uten betaling, passer et fagområde og gjør noe de andre lenkene ikke gjør. Krav om innlogging merkes. Verktøy på andre språk enn norsk og engelsk tas ikke med.

Lenkene sjekkes automatisk hver uke, og døde lenker meldes til Even.

## Teknisk, avgjort av Claude

- Nye felt per lenke: `area`, `added` (dato) og `spotlight` (rekkefølge, valgfri). `category` erstattes av `area`.
- Bilder lagres i kodelageret når en lenke legges til. I dag hentes de fra en ekstern tjeneste ved hvert besøk. Opptak og lenkesjekk kjøres i GitHub Actions, som har åpent nett.
- Listen tegnes fra én datafil i stedet for 1,4 MB HTML.
- Karusellen er vanlig rulling med CSS, uten karusellbibliotek.
- Tester: søk, synonymer, filtre, tastatur og sveip på mobil.

## Rekkefølge

1. Opprydding.
2. Nye fagområder, felt og søk.
3. Ny forside med spotlight.
4. De første 20 funnene, prøvd ett og ett.
5. Ukentlig leting og lenkesjekk.

Hvert steg får en forhåndsvisning før det går ut på den ekte siden.

## Antakelse

Siden er fortsatt mest for lærere og elever, men åpen for alle nysgjerrige.

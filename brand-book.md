# Studio Midori

Designsystem för Studio Midori – bespoke herr- och damkläder, sydda på beställning i Bangkok och provade personligen i Stockholm. Det gäller hemsidan och de andra publika ytorna: nyhetsbrev, kundportal och tryck.

Systemet är **utläst ur hemsidekonceptet (v2)** och färgpaletten. Typsnitt, avstånd, rutnät och sektionsrytm kommer därifrån. Namnet är Studio Midori och skrivs i versaler i alla sammanhang där typografin tillämpas. Logotypen ligger i tillgångsgruppen Logo.

## Principer

- **Papper först.** Det mesta av ytan är `linen-100` med `ink-900`-text. Färg är ett medvetet val, inte en tapet.
- **Ett typsnitt.** Allt är Martian Mono i 400. Menyer, knappar och etiketter är VERSALER med 0.16em spärrning, och längre löptext är i samma storlek med normala gemener. All text är 11px på mobil, surfplatta och dator (mobil och surfplatta sedan 2026-12-29, 12px före) och 13px på stora skärmar (från 1440px; 2026-12-27). Mejl och nyhetsbrev är 12px, från 1440px 13px. Hierarkin skapas av yta, avstånd och färgfält, inte av vikt.
- **Stora, platta fält.** Hela sektioner i en färg, bilder utan kant. Inga övertoningar, inga skuggor, hörn 0 eller 2px.
- **Solgul leder.** `sun-300` är märkets igenkänningsfärg. `carriage` och `peacock` är följeslagare. Terrakotta är egen sektionsfärg. Aldrig flera färgfält i samma vy.
- **Luft.** Sektioner har 140px över och 160px under (120 och 140px på mobil sedan 2026-12-29). Sidmarginalen är 40px, också på mobil, där bildtexter har en yttre marginal på 12px.

## Typografi

Typsnitt: **Martian Mono** (Google Fonts, OFL), variabel vikt 100–800. Filen ligger i `fonts/`. Backup: `ui-monospace, "SF Mono", Menlo, Consolas, monospace`.

| Stil | Storlek / rad / spärrning | Används till |
|---|---|---|
| `display` | 128px / 1 / 0.02em (clamp 56–128px, `9vw`) | Stora tal, till exempel klockan i Stockholm och Bangkok |
| `body` | 11px (från 1440px 13px, i mejl 12px) / 1.75 / 0.02em | All löptext: stycken, FAQ, villkor, portal, nyhetsbrev. Gemener, marginaljusterad |
| `label` | 11px (från 1440px 13px, i mejl 12px) / 1.75 / 0.16em | Meny, knappar, etiketter, korta texter, bildtexter. Versaler |
| `quote` | 11px (från 1440px 13px, i mejl 12px) / 1.75 / 0.16em | Citat och luftiga stycken |
| `index` | 10px (från 1440px 12px, i mejl 11px) / 1.75 / 0 | Siffror i tidslinjer och arkiv |
| `menu` | clamp 16–24px (mobil 14px) / 1.75 / 0.16em | Länkarna i den öppnade menypanelen. Versaler |

Regler som tokens inte kan uttrycka:

- `label`, `quote` och `index` sätts i versaler (`text-transform: uppercase`). `body` sätts i vanlig text, utan versalomvandling.
- All text har radavstånd 1.75, som en skrivmaskins 1,5 radsteg: Martian Mono är 0.7em bred, så en rad på 1.75em är 2,5 teckenbredder, precis som 1/4 tum mot 1/10 tum (pica). Använd `var(--lh-…)` och `var(--fs-…)`, aldrig siffrorna (undantag: de stora talen i `display`, och knappar, fält och märken som är en rad).
- All löptext är `body`. Stycken är vänsterställda, aldrig marginaljusterade (`prose()`, `.sm-body`), på webben och i mejl; text avstavas aldrig.
- Vikten är alltid 400.
- Ingen blek text: text har alltid full färg (`text` eller sektionens textfärg), aldrig nedtonad med opacitet eller `text-muted`. Det gäller även samtyckestexter, platshållare i fält och en knapp som väntar. Hemsidan sedan 2026-12-12; Vandelays publika delar och tygboken följer ännu inte (där är platshållare och fälttips `text-muted`). Undantag: länkar som tonas vid hovring.
- Rubrik (eyebrow): versal text, centrerad (i sitt block när den står bredvid något annat). Undantag: en rubrik utan text under sig i standardsektionens rubrikblock är vänsterställd på datorn (på mobilen centrerad). Inget streck före. Exempel: `ABOUT`.
- Bildtext till kollektionskort: `NO. 01 — LINEN SUITING · STOCKHOLM 2026`.
- Markering (`::selection`): bakgrund `link` (`carriage-700`), text `linen-100`.

## Layout och rytm

Alla sektioner bygger på ett 12-kolumnsrutnät med 16px gutter och 40px sidmarginal, på en 1440px bred sida. På mobil: 4 kolumner, 12px gutter och två marginaler (2026-12-13): 40px för all text utom bildtexter och för foton som inte går kant i kant (`page-margin-mobile`), och 12px för bildtexter (`edge-mobile`). Läs värdena i `layout` och `spacing` i tokens.

Det finns ingen maxbredd (sedan 2026-12-14): rutnätet följer fönstrets bredd, och foton behåller sina proportioner när sidan ändrar storlek.

- **Sektion:** `padding: 140px 40px 160px`; från 1440px `272px 64px 312px` (`section-top-large`, `section-bottom-large`, ägarbeslut 2026-12-29; 208/240px 2026-12-28), på mobil 120px och 140px (92/108px till 2026-12-29).
- **Samma färg efter varandra** (2026-12-13): står två sektioner med samma bakgrundsfärg efter varandra är avståndet mellan dem en sektionsbotten (160px, från 1440px 312px, mobil 140px), inte en botten plus en topp. Den övre slutar vid sitt innehåll och den undre börjar en sektionsbotten under det. Botten är lite längre än toppen, så det syns ändå att en ny sektion börjar. Byter färgen har varje sektion sin egen topp och botten. Gäller Gotland → Our story, Our story → Commissions och den sista personen → Order your own. Klassen `sm-section--joins` på den undre sektionen.
- **Radgap:** 56, 72 eller 96px mellan block i en sektion.
- **Textbredd:** ingen maxbredd. Text tar sin bredd från kolumnerna i den sektionstyp den står i (se Sektionstyper).
- **Bildformat:** `ratio-portrait` 3/4 är standard. Se `ratio` i tokens.
- **Meny:** fast, 48px hög på datorn (2026-12-13; 64px tidigare, mobilen behåller 64px). Den tar färgen från det som ligger precis under den (2026-12-14): över en enfärgad sektion samma färg som sektionen (`carriage-700` över `carriage-700`, `ink-900` över ink, linne över linne), över ett foto den primära, `linen-100`. Text och fokusring är `ink-900` på en ljus färg och `linen-100` på en mörk. Bara länkarna, i mitten med 34px gap (Home, About us, The Gotland Collection, Request appointment; 2026-12-28); ingen logotyp och ingen Contact us (2026-12-14; logotypen står i sidfoten). Bara sidan man är på är understruken, inte sektionen man har rullat till. Över heron, foton som bryter sidan och Off Season-öppningen göms den tills man rullar uppåt eller pekar mot toppen; annars syns den alltid, också över Opening soon (2026-12-14).
- **Hero:** helbild på 100vh med en solgul remsa (`brand`) över bilden, i sidans bredd (sidmarginal på båda sidor) och en tredjedel upp från bildens nederkant: namnet till vänster och sloganen till höger.

### Sektionstyper

**Kolumnregler** (ägarbeslut 2026-12-28, höger text 2026-12-29; datorn, från 1024px, kolumnerna räknade 1–12). De gäller varje sektion på hemsidan, också sidfoten:

1. Text står aldrig i kolumn 1 eller 12.
2. Text som är centrerad på sidan står i kolumn 4–9.
3. Text och rubriker till vänster om en bild eller annan text står i kolumn 2–5.
4. Text och rubriker till höger om en bild eller annan text står i kolumn 8–11, lika bred som den till vänster (7–11 till 2026-12-29).
5. En bild börjar eller slutar alltid vid fönstrets kant, i sidans mitt eller i kolumn 3 och 10.
6. En bildtext följer sin bilds kolumner.

Ett formulär räknas som text. Den gula remsan och logotypen är grafik och följer inte textreglerna, men orden i heroremsan står i kolumn 2–11. En text som står ensam i en halva, utan något bredvid sig, följer regel 3 eller 4 efter den sida den står på. Mobilen har egna regler (se Mobil).

Ingen text har maxbredd: den tar sin bredd från kolumnerna. Rubriker är centrerade över sin text, på datorn med undantag för avsnittsrubrikerna i integritetstexten, som är vänsterställda; en rubrik som står ensam i sitt block är vänsterställd på datorn och centrerad på mobilen. En länk som avslutar en sektion står en tomrad under texten, som två returer på skrivmaskinen: samma 24px som mellan stycken (2026-12-28). En linje som avdelar ligger över rubriken, aldrig under den (ägarbeslut 2026-12-17), och följer kolumnerna.

Hemsidans sektioner följer en av dessa typer:

1. **Helbild:** en bild kant till kant. Hero, bilder som bryter sidan och personernas hero på Off Season.
2. **Standardsektion:** två block bredvid varandra, det vänstra i 2–5 och det högra i 8–11. Rubrikblocket (rubriken och eventuell brödtext under den, vänsterställd) kan stå på vilken sida som helst; innehållet (text, bild eller formulär) tar den andra. Text bredvid ett foto är alltid sticky på datorn (2026-12-28): den följer med fotot ned, 40px under menyn, och stannar i höjd med fotots nederkant. Opening soon, About us, Our Story, Become a client, Request appointment, personernas namn och intro, och integritetssidan.

   Ett foto i standardsektionen börjar i sidans mitt och går ut till fönstrets kant på sin sida; på mobil kant i kant. En bild som inte är ett foto (en signatur, en logotyp) behåller sin egen storlek och märks `.sm-std__graphic`.
3. **Centrerad spalt:** texten i 4–9, bilden i 3–10. Off Season på hemsidan och öppningarna på Off Season, About us och Request appointment.
4. **Text i två spalter:** 2–5 och 8–11, lika breda, som standardsektionen. De fem (texten till vänster, listan till höger), Order, personernas mertext, Questions (rubriken i 4–9) och sidfoten.
5. **Bilder två i bredd:** 3–6 och 7–10, stående i 2:3 (2026-12-13), rubriken i 4–9. På mobil går bilderna ut till skärmens kanter, med 12px mellan; bildtexterna står 12px in, den vänstra från skärmkanten och den högra från sin bild. Visar bara hela par: ett udda sista foto visas först när det får ett par (2026-12-28; ingen More). Selected commissions.
6. **Fotorutnät:** fyra lika breda rutor från skärmkant till skärmkant (2026-12-13), celler i 3/4, rutnätets gutter emellan; en text i det står i 2–5 eller 8–11 efter sin sida. På mobil två i bredd i 2:3, också kant i kant, med 12px emellan i sidled (som Commissions) och 16px mellan raderna; en stående bild som blir ensam i en halva tar hela bredden (2026-12-28). Stora ramar (2×2) tar bara stående bilder, och en liggande bild tar två celler i samma rad. Varannan person är spegelvänd. Personerna på Off Season. En person har sektionernas mått (2026-12-13): namnet står `section-top` under helskärmsfotot (140px, mobil 92px), som en rubrik under ett foto; texten `heading-gap` (48px) under namnet och fotona 48px under texten; `section-bottom` (160px, mobil 108px) före nästa persons foto.
7. **Nyhetsbrevet** (sektionen dold sedan 2026-12-29: formuläret står i sidfoten, och länken `#newsletter` går dit): en egen sektion i `carriage-800` med text, linjer och Subscribe i `linen-100`. Allt står i 4–9: rubriken och texten centrerade, texten 48px (`heading-gap`) under rubriken; under dem förnamn och efternamn sida vid sida, e-posten under med Subscribe på samma rad, alla nakna linjer (bara en understrykning, fältnamnet som platshållare i versaler); samtyckestexten centrerad sist. På mobilen staplas allt och texten är vänsterställd; rubriken står centrerad.

**Sidfoten** (2026-12-27; nyhetsbrevet tillbaka 2026-12-29) står på `ink-900` med text i `linen-100`. I kolumn 2–5 den primära logotypen överst och kontakten (e-post och telefon, etikett och värde på samma rad; numret följt av `(Calle)`) vid spaltens fot. I 8–11 nyhetsbrevet direkt på bläcket: rubriken, texten, förnamn och efternamn sida vid sida, e-posten med Subscribe på samma rad, samtyckestexten; inte i kundportalen. Copyright och Privacy sist, från kolumn 2. Ingen om-text. På mobil en spalt (2026-12-29): logotypen centrerad, kontakten, nyhetsbrevet (rubriken centrerad), texten vänsterställd, med logotypen lika stor som på datorn och utan gult band.

**Gotland-öppningen** (startsidan och Off Season, 2026-12-14): från underrubriken "The Gotland Capsule Collection 2026" till texten under 120px på datorn, lika på båda sidorna.

**Lightbox** (2026-12-14): sajtens enda lightbox, för alla foton som öppnas stort.
- Hela fönstret i `ink-900`, utan transparens, med text i `linen-100`, som menyerna och sidfoten (2026-12-14; en slöja av `linen-100` till 90 % en kort tid före det).
- Fotot så stort som fönstret tillåter. Bildtexten står till höger om fotot (högst 320px bred), och dess sista rad slutar i höjd med fotots underkant. Räknaren (`3/6`) och de skrivna vinklarna `<` `>` står två rader under bildtexten.
- Ett klick på fotot öppnar själva bildfilen i en ny flik (2026-12-14).
- Ett skrivet X (inte understruket) uppe till höger på sidmarginalen stänger den. Escape och ett klick utanför fotot stänger den också; piltangenterna och, på pekskärm, ett svep i sidled bläddrar.
- På mobil går fotot kant i kant, och bildtexten och sedan räknaren står under det på sidmarginalen.
- Nyhetsbrevet har ingen lightbox; det är en sektion på startsidan och på About us.

**Skärmhöga sektioner** (2026-12-14): ett foto som delar sidan (i full bredd, ligger stilla medan sidan rullar, rubriken centrerad under) och en sektion som fyller skärmen (Orders) är lika höga som skärmen, men högst 1000px på dator (768px tidigare). På mobil fyller de hela skärmen. Hemsidans hero och Off Seasons personfoton fyller skärmen utan tak. Off Seasons öppning fyller den första skärmen med ink utom de nedersta 120px, där toppen av fotot med alla fem syns.

### Sektionskatalog (från hemsidan)

Sektioner utan färg ligger på `bg`. Färgsektioner:

| Sektion | Bakgrund | Textfärg |
|---|---|---|
| Newsletter (dold sedan 2026-12-29) | `carriage-800` | `linen-100` |
| Quote | `carriage-500` | `ink-900` |
| Glossary | `carriage-500` | `ink-900` |
| Timeline | `peacock-800` | `linen-100` |
| Repairs | `terracotta-600` | `ink-900` |
| Principles | `brand` (sun-300) | `ink-900` |
| Makers | `terracotta-600` | `ink-900` |
| Care | `peacock-700` | `linen-100` |

Övriga sektioner: Hero, Statement, Collection (tre porträttkort i olika höjd), Feature, Lookbook (galleri utan sidmarginal), Story, Chapter (helbild), Anatomy, Measurements, Cloth library, Price guide, Journal, Archive, Questions, Begin an order, Two cities (tider i `display`), Visit, Fitting CTA (helbild med text) och Letters (nyhetsbrev).

## Mobil

Brytpunkten `breakpoint` är 1024px (sedan 2026-12-14, 768px tidigare): under den gäller mobilreglerna, för mobil och surfplatta (en stående iPad får mobilläget, en liggande datorläget). Reglerna gäller sedan 2026-12-13.

- **Text:** all text är 11px, samma storlek som på datorn (2026-12-29; 12px före), med samma radavstånd 1.75. Bara `display` skalar annorlunda, via `clamp` ner till 56px.
- **Kolumnregler på mobil** (ägarbeslut 2026-12-28; under 1024px, också surfplattan; `npm run design` mäter dem):
  1. Text går över alla fyra kolumnerna, aldrig i en del av dem.
  2. Rubriker är centrerade, med raden som hör till en sidtitel. All annan text och alla länkar är vänsterställda.
  3. Ett foto går kant i kant, två i bredd med 12px emellan, eller, som gruppfotot från Gotland, med 40px marginal (textens bredd). Inget annat.
  4. Ett foto står aldrig ensamt i en halva: då tar det hela bredden.
  5. En bildtext börjar 12px in från sitt fotos vänsterkant.
  6. Gula remsan, logotypen och signaturen är grafik.
- **Två marginaler:**
  - 40px (`page-margin-mobile`) för all text utom bildtexter: stycken, rubriker, formulärfält och Subscribe, listor (de fem, Questions), menyn och sidfoten; och för foton som har marginal (gruppfotot på Off Season, Gotland-fotot på startsidan).
  - 12px (`edge-mobile`) för bildtexter.
  - **Fotoregeln på mobil** (2026-12-14, som på datorn): ett foto går antingen kant i kant eller håller textens bredd (40px marginal), aldrig något däremellan. Tidigare hade foton med marginal 12px.
- **Foton:** två i bredd står i 2:3, går ut till skärmens kanter och har 12px mellan sig. Bildtexten står 12px in, den vänstra från skärmkanten och den högra från sin bild. Ett foto ensamt i en sektion går kant i kant (Our story, 4:5).
- **Rutnät:** 4 kolumner med 12px gap. Alla sektionsbarn tar full bredd i en kolumn, ett under ett annat i den ordning de står. Förskjutningar i höjd (marginal över kort) nollas.
- **Sektionspadding:** 120px över och 140px under.
- **Menyn** är 64px hög. Länkarna döljs och en `Menu`-länk visas. Länken öppnar en helskärmspanel i `linen-100` med text i `ink-900` (`MobileMenu`; mörk, `ink-900`, en kort tid 2026-12-14) med länkarna som rader i textstilen `menu`: 14px på mobil (2026-12-17; tidigare samma storlek som all annan text), på dator `clamp(16px, 2.4vw, 24px)`. Samlingen är en länk som de andra, efter About us: `The Gotland Collection` (2026-12-28; ordet Collections stod ovanför tidigare). Längst ned den primära logotypen, med bokstäverna lika höga som menyns versaler (46px hög), 24px över e-post och telefon.
- Infobar, nyhetsfält och listrader staplas. Sidfotens kolumner staplas.

Reglerna ligger i `components/bundle.css`. Media queries kan inte läsa variabler, så de skrivs ut där: `(max-width:1023px)` för mobil, `(min-width:1024px)` för dator.

## Stora skärmar

Från 1440px (`breakpoint-large`; 1440px 2026-12-14 till 2026-12-17) blir sidan en större kopia av sig själv, så att raderna inte blir glesa på en bred skärm:

- **Text:** 13px (`fontSizeLarge` i `body`, `label` och `quote`; 14px en dag, 2026-12-26), `index` 12px, `display` upp till 150px. Mejl tar samma steg genom `EMAIL_LARGE_CSS` i mejlets `<style>` (en mejlklient som stryker den, till exempel Gmail, visar 12px).
- **Sidmarginal** 64px (`page-margin-large`), **kolumngap** 24px (`gutter-large`), **menyhöjd** 56px (`nav-height-large`).
- Inget annat ändras: samma rutnät, samma sektioner. Det finns ingen maxbredd.

`tokens.css` sätter värdena i ett `@media (min-width:1440px)`-block, så allt som läser variablerna följer med av sig självt.

## Komponenter

Klasserna finns i `components/bundle.css` och har prefixet `sm-`. Alla värden kommer från tokens. Varje komponent har en egen förhandsvisning och en kort guide.

Utlästa ur hemsidan: **Button** (primär, kontur, ink och valknapp), **Link** (understruken i löptext), **Eyebrow**, **Navigation**, **InfoBar**, **Card**, **Accordion**, **ListRow**, **Newsletter**, **Summary**, **Footer** och **Section** (sektionsfärger).

Tillägg, eftersom hemsidan inte täcker dem: **MobileMenu** (mobilmeny), **Field** och **Badge** (portal) samt **Email** (nyhetsbrevsmall).

Regler som gäller alla komponenter:

- Använd klasserna och rollerna. Skriv inga råa hex-värden, utom i mejl där `var()` inte fungerar.
- Hörn är 0 eller `radius-sm`. Inga skuggor, inga övertoningar.
- Fokus: 2px `focus`-ring med 2px avstånd på alla interaktiva element, utom nyhetsbrevets fält på webben: där visar bara textmarkören var man skriver, ingen ring (2026-12-14).
- Hover: på webben blir varje länk och uppmaning solgul, `sun-300` som logotypen, under pekaren (2026-12-14; `terracotta-400` en kort tid samma dag, och dessförinnan tonade den till 60 %). Hover lägger aldrig till en understrykning, inte heller i menyerna; det som redan är understruket (länkar i text, uppmaningar, sidan man är på) förblir det. Knappar och rader byter bakgrund på `.25s`; primärknappen går till `accent-hover` (`carriage-700`), och konturknappen behåller bara ramen och går till `outline-hover` (`carriage-700`), inte till solgult.
- Understrykningar ligger tätt under texten (`text-underline-offset` 1px; en egen linje under en länk har högst 1px mellanrum), som om en skrivmaskin hade skrivit dem.
- **En avdelare ligger över en rubrik, aldrig under den** (ägarbeslut 2026-12-17): på en sida, i en sektion, i ett kort och i ett mejl.
- **Avdelare är skrivmaskinsstreck** (2026-12-17), som på hemsidan: varje horisontell linje mellan rader, frågor, menylänkar och i sidfoten är heldragen, i textens färg (`text`, eller `currentColor` på en färgad yta) och lika kraftig som bokstäverna: `rule`, 1.26px, skrivmaskinens understreck (Martian Mono:s `_` är .105em tjockt vid 12px). Aldrig bleka hårlinjer i `border`, aldrig streckade, aldrig tonade. `border` är bara ramar och kanter.
- Fält (`sm-input`, `sm-select`, `sm-textarea`) har en ram (`border-strong`) på sidans linne-bakgrund, där fältet nästan går i ett med ytan. På en färgad sektion (solgul, carriage, terrakotta, peacock, ink) har de ingen ram: färgskillnaden räcker. Felstatus behåller sin röda ram.

## Rörelse

Systemet har ingen tokenfamilj för rörelse. Värdena från hemsidan:

- Hover på knappar och bakgrund: `.25s`.
- Bildfilter (gråskala till färg): `.6s`.
- Menyer och överlägg: `.45s cubic-bezier(.2,.7,.2,1)`.
- Parallax och större förflyttningar: `.5–.9s cubic-bezier(.2,.7,.2,1)`.

## Bilder

Bildernas färgbehandling styrs inte av systemet. Hemsidan använder porträtt i naturligt ljus, en bred svartvit hero och färgbilder för kollektionen, och alla får förbli som fotografen levererade dem. Det som styrs är formen:

- Bildformat enligt `ratio` i tokens. Standard är `ratio-portrait` (3/4).
- Hörn `radius-sm` (2px) på kort och 0 på helbilder. Ingen ram, ingen skugga.
- Bildtext i `label` 20px under bilden, med formen `No. 01 — Namn · Stockholm 2026`.
- Tills riktiga bilder finns visas en `surface-muted`-yta med namnet i `label`.
- **Fokuspunkt** (2026-12-14): när ett foto beskärs (`object-fit: cover`) ligger fokuspunkten alltid vid personernas ögon, om inget annat anges för just det fotot. Ange den med `object-position`, så att ögonen syns i alla bredder.

## Ikoner

Systemet har en liten uppsättning linjeikoner för portalen: `close`, `menu`, `arrow-right` och `calendar`. De ligger i tillgångsgruppen Icons, i en ljus och en mörk färg. Hemsidan själv använder inga ikoner, bara textsymboler: `+`, `−`, `—` och numrering. Se guiden i gruppen för storlekar och användning.

## Logotyp

Logotypen är namnet i versaler (Martian Mono, 0.16em spärrning) på en rektangulär färgpanel. Den primära versionen är solgul (`sun-300`) med bläcktext. Det finns fem färgvarianter till, i tillgångsgruppen Logo, som SVG och som PNG. Se guiden i gruppen för färgparen, kontrasten och när varje variant används.

## Paletten

Se färgrutnätet och `tokens.json`. Fyra kulörer, var och en i nio steg (200–1000), på **samma ljushetsstege**: ett steg har samma ljushet i alla familjer (OKLCH 200 .92 · 300 .865 · 400 .80 · 500 .74 · 600 .645 · 700 .50 · 800 .40 · 900 .32 · 1000 .25). Därför betyder ett stegnummer samma sak överallt.

| Familj | Roll | Nyckelton |
|---|---|---|
| linen / stone / ink | Papper, linjer, bläck | `linen-100` #f4ecdc · `ink-900` #2a1f1a |
| sun (solgul) | Huvudfärg, hover på webben | `sun-300` #ffcb40 |
| carriage | Andra identitetsfärg: länkar, fokus, hover, ljusa och mörka fält | `carriage-500` #7db2d5 · `carriage-700` #3d6986 · `carriage-800` #284c63 |
| peacock | Mörka fält, sparsamt (2026-12-13: länkar och fokus gick till carriage) | `peacock-700` #2c6e6c · `peacock-800` #135251 |
| terracotta | Sektionsfärg, fel | `terracotta-300` #ffc3ac · `terracotta-400` #fba586 · `terracotta-600` #ce7053 · `terracotta-700` #9a472f |

Två varma och två kalla familjer, i två nästan komplementära par (solgul–kupéblå, terrakotta–påfågel). De varma är mer mättade än de kalla, och papperet är varmt: helheten är varm med svala inslag, med flit.

Bygg alltid mot rollerna (`bg`, `surface`, `surface-muted`, `text`, `text-muted`, `border`, `border-strong`, `brand`, `on-brand`, `accent`, `on-accent`, `accent-hover`, `on-accent-hover`, `outline`, `outline-hover`, `link`, `focus`, `danger`).

**Märke och handling är två roller** (2026-12-17). `brand` är solgult, logotypens färg: logopanelen, etiketter, taggar, infobar, stora fält och sektionen Principles. `accent` är handlingens färg, `ink-900` med `linen-100` (13.7:1): primärknappen, i webben, portalen, mejlen och nyhetsbrevet (2026-12-17; samma dag kort `peacock-800`, `ink-900` med solgul text och `carriage-900`). Under pekaren blir primärknappen `carriage-700` (`accent-hover`) med `linen-100` (`on-accent-hover`, 5.0:1). **En mörk knapp har ljus text och en ljus knapp mörk text**, aldrig gul text på en knapp (ink-knappen hade solgul text till 2026-12-17; den är nu primärknappens färger). **Konturknappen** (`sm-btn--outline`), det andra valet bredvid en primärknapp, har text och ram i `outline` (`ink-900`) och ingen fyllning; under pekaren är den fortfarande bara en ram, text och ram `outline-hover` (`carriage-700`) (2026-12-17; den fylldes tidigare solgul). En knapp som inte går att använda än (`:disabled`, `aria-disabled="true"`) har halv opacitet och samma färger; texten står alltid centrerad, också i en knapp som fyller hela bredden. Gult betyder alltså "Studio Midori", aldrig "klicka här". Klassnamnen `sm-section--accent` och `sm-chip--accent` är kvar sedan tidigare men målas med `brand`.

### Kontrast

- **200–600 bär `ink-900`, 700–1000 bär `linen-100`.** Det gäller i alla fyra familjer, minst 4.5:1.
- `sun-300` (brand) är aldrig textfärg, linje eller ikon på linne (1.3:1). Gul text och gula ikoner på linne är `sun-700`.
- Solgult skiljer sig från linnet främst i mättnad, inte ljushet. Ett solgult fält mot linne behöver ingen ram, men ska inte bära små detaljer som bara syns i kanten.
- Fält som möts direkt ska skilja sig i ljushet (minst två steg) eller i temperatur. `carriage-500` mot `peacock-500` blir grumligt.
- **1000-stegen är lika mörka som `ink-900`** (2026-12-28) och skiljer sig från det bara i kulör. Använd dem som stora fält med `linen-100`, aldrig intill `ink-900` eller varandra, och aldrig som ersättning för bläck i text.
- `stone-500` är för ramar, inte text.

### Statusfärger (portal)

Systemet har fyra statusar: `status-neutral` (Beställd), `status-progress` (I produktion), `status-success` (Klar) och `status-danger` (Försenad). Varje status har en `-bg` och en `-fg`.

- Skriv alltid ut statusen som ett ord. Färgen ensam bär aldrig betydelsen.
- Progress är blek solgul (`sun-200`). Success är ljus och blåaktig (`carriage-300`) och danger är mörk (`terracotta-700`). Success och danger skiljer sig i ljushet (4.2:1), så att de går att särskilja även utan att se röd och grön. Ett klassiskt grönt och rött par har valts bort av det skälet.

## Nyhetsbrev

Nyhetsbreven skickas genom Vandelay. Google Fonts fungerar i mejl bara i klienter som stöder webbtypsnitt (Apple Mail och iOS Mail, men inte Gmail eller Outlook för Windows), och det är mottagarens klient som avgör, inte avsändaren. Därför:

- Ladda Martian Mono via Google Fonts och sätt `font-family` till `mono-email`: `"Martian Mono", "SF Mono", Menlo, Consolas, "Courier New", Courier, monospace`.
- Designa mallen så att den håller med reservtypsnittet. Courier New och Menlo är smalare än Martian Mono, så ge texten luft och låt inga rader bero på exakt bredd.
- Tabellbaserad layout, 600px bredd och inbyggd CSS.
- Rubriker som måste vara exakta (wordmark, stora tal) läggs som bild.

## Användning

```css
.button-primary { background: var(--accent); color: var(--on-accent); /* ink-900, linen-100; :hover carriage-700, linen-100 */ border-radius: var(--radius-sm); padding: 18px 24px; font: 400 12px var(--font-mono); letter-spacing: .16em; text-transform: uppercase; }
.button-outline { background: transparent; color: var(--outline); border: var(--hairline) solid var(--outline); /* ink-900; :hover carriage-700, still no fill */ }
a { color: var(--text); }
a:hover { color: var(--link); }
:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
```

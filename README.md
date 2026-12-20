# Ketvirtas praktinis darbas – JavaScript funkcijos

„Aukso Barzda“ svetainė papildyta JavaScript funkcijomis. Šis darbas remiasi trečio darbo Bootstrap ir CSS3 versija, tačiau kiekvienas naujas sprendimas vykdomas kliento pusėje naršyklėje – papildomo serverio ar bibliotekos nereikia.

## Paleidimas

Atidarykite `index.html` naršyklėje. Kad naršyklė leistų išbandyti `localStorage` patikimai, rekomenduojama atverti aplanką per vietinį serverį, pavyzdžiui, VS Code plėtinį „Live Server“ arba komandą:

```powershell
python -m http.server 8000
```

Tuomet naršyklėje atidarykite `http://localhost:8000`.

## Nauji puslapiai ir failai

| Failas | Paskirtis |
| --- | --- |
| `anketa.html` | Registracijos forma su kliento pusės validacija ir patvirtinimo langu. |
| `nustatymai.html` | Fono, antraščių spalvos ir dydžio nustatymai. |
| `zaidimas.html` | Edukacinis žaidimas „Atspėk skaičių“. |
| `js/site.js` | Visų JavaScript funkcijų kodas. |
| `css/style.css` | Išvaizdos kintamieji, formos būsenos, dialogas ir žaidimo stiliai. |

Visuose puslapiuose pridėtas naujas meniu punktas „Žaidimas“ ir reikalaujamas punktas „Nustatymai“.

## 1. Registracijos formos validacija

Forma turi atributą `novalidate`, todėl standartiniai naršyklės pranešimai pakeičiami aiškiais JavaScript pranešimais lietuvių kalba. Forma nesiunčia laiško ir neišveda duomenų, kol įvestis neteisinga.

| Laukas | Tikrinimo taisyklė |
| --- | --- |
| Vardas ir pavardė | Turi būti bent du žodžiai. |
| El. paštas | Turi atitikti naršyklės el. pašto formato tikrinimą. |
| Telefonas | Mažiausiai 8 skaitmenys; leidžiamas `+`, tarpai, skliaustai ir brūkšneliai. |
| Vizito data | Būtina; negali būti ankstesnė nei šiandien. |
| Asmenų skaičius | Sveikasis skaičius nuo 1 iki 3. |
| Paslauga | Būtina pasirinkti vieną variantą. |
| Sutikimas | Būtina pažymėti atšaukimo taisyklių sutikimą. |

Klaida pateikiama tiesiai po atitinkamu lauku. Laukui pridedama Bootstrap klasė `is-invalid`, todėl jo rėmelis tampa raudonas. Pradėjus keisti lauką, pranešimas automatiškai pašalinamas.

Pagrindinė pateikimo logika faile `js/site.js`:

```javascript
form.addEventListener("submit", event => {
    event.preventDefault();
    if (validateAppointmentForm(form)) showConfirmation(form);
});
```

`preventDefault()` sustabdo numatytąjį formos siuntimą. Jei `validateAppointmentForm()` negrąžina klaidų, `showConfirmation()` surenka formos reikšmes ir pateikia jas pranešimo lange.

## 2. Sėkmingos registracijos pranešimo langas

Naudojamas HTML elementas `<dialog id="confirmation-dialog">`. Jis veikia kaip modalinis langas: uždengia likusį puslapį ir leidžia uždaryti pranešimą mygtuku „Gerai“, kryželiu arba paspaudus šalia lango.

JavaScript nenaudoja `innerHTML` formos duomenims atvaizduoti. Vietoje to kiekvienas tekstas įdedamas per `textContent`, todėl naudotojo įvestas tekstas lieka paprastu tekstu:

```javascript
const item = document.createElement("li");
const strong = document.createElement("strong");
strong.textContent = `${label}: `;
item.append(strong, value);
```

Lange matoma kliento vardas, el. paštas, telefonas, data, asmenų skaičius, paslauga ir pasirinktas meistras. Tai patvirtina sėkmingą duomenų įvedimą kliento pusėje.

## 3. Nustatymai

Puslapyje `nustatymai.html` lankytojas gali pasirinkti:

- fono režimą: naktinį, šviesų arba šiltą;
- antraščių spalvą iš spalvų parinkiklio;
- antraščių dydį nuo 85 % iki 130 %.

Pakeitimas matomas iš karto, o paspaudus „Išsaugoti nustatymus“ jis įrašomas į naršyklės `localStorage` raktą `auksoBarzdaSettings`. Todėl atvėrus kitą svetainės puslapį arba perkrovus naršyklę, pasirinkimas lieka. „Atkurti pradinius“ ištrina šį įrašą ir grąžina naktinį režimą, auksinę spalvą bei 100 % dydį.

Spalvos CSS faile aprašomos kintamaisiais:

```css
:root {
    --page-bg: #1a1a1a;
    --surface: #242424;
    --heading-color: #c5a059;
    --heading-scale: 1;
}

h1, h2, h3 {
    color: var(--heading-color);
}
```

JavaScript pakeičia šių kintamųjų reikšmes ir dokumento `data-theme` atributą:

```javascript
root.dataset.theme = settings.theme;
root.style.setProperty("--heading-color", settings.headingColor);
root.style.setProperty("--heading-scale", settings.headingScale);
```

CSS taisyklės `html[data-theme="light"]` ir `html[data-theme="warm"]` perrašo fono, paviršiaus, teksto bei rėmelių spalvas. Tai leidžia vienu parinkimu pakeisti nuoseklų visos svetainės vaizdą.

## 4. Mini edukacinis žaidimas

Puslapyje `zaidimas.html` įdiegtas žaidimas „Atspėk skaičių“.

1. Pradedant naują žaidimą JavaScript sugeneruoja slaptą sveiką skaičių nuo 1 iki 100.
2. Lankytojas įveda spėjimą.
3. Programa pateikia užuominą „Per mažai“ arba „Per daug“.
4. Rodomas bandymų skaičius ir visas spėjimų kelias, pvz., `50 → 75 → 63`.
5. Teisingai atspėjus parodomas pasiekimo pranešimas ir įvesties laukas išjungiamas.
6. Mygtukas „Naujas žaidimas“ sugeneruoja kitą skaičių ir išvalo eigą.

Skaičius sugeneruojamas tik naršyklėje:

```javascript
target = Math.floor(Math.random() * 100) + 1;
```

Kiekvienas bandymas įrašomas į `attempts` masyvą. Jis naudojamas skaitikliui ir žingsnių eilutei atnaujinti, todėl žaidėjui matoma visa eiga.

## Responsive design

Išlaikytas trečiame darbe naudotas Bootstrap keturių dydžių tinklelis:

| Prietaisas | Plotis | Išdėstymas |
| --- | ---: | --- |
| Telefonas | mažiau nei 576 px | Vienas stulpelis, vertikalus meniu, viso pločio mygtukai. |
| Planšetė | nuo 576 iki 991 px | Vienas pagrindinis stulpelis, 2 galerijos kortelės eilutėje. |
| Nešiojamas kompiuteris | nuo 992 iki 1199 px | Šoninė juosta ir turinys greta; 3 galerijos kortelės eilutėje. |
| Didelis ekranas | nuo 1200 px | Platesnis turinys; 4 galerijos kortelės eilutėje. |

Nauji formos, nustatymų, dialogo ir žaidimo elementai turi mobiliems ekranams skirtas CSS taisykles. Pavyzdžiui, telefono ekrane spėjimo laukas užima visą prieinamą plotį.

## Patikrinimas

Patikrinau šešis puslapius keturiuose pločiuose: 375, 576, 992 ir 1200 px. Iš viso atliktos 24 patikros: puslapiai neturėjo horizontalaus perpildymo, visuose puslapiuose įkeltas bendras JavaScript ir vietinis Bootstrap CSS failas.

Taip pat automatiškai patikrinta, kad:

- tuščia registracijos forma rodo validacijos klaidą;
- užpildžius teisingus duomenis atsidaro dialogas ir jame rodoma registracijos santrauka;
- pakeisti nustatymai įrašomi į `localStorage` ir iškart pakeičia temą, spalvą bei dydį;
- žaidime sugeneruotas skaičius atspėjamas, atnaujinamas bandymų skaitiklis ir išjungiama įvestis.

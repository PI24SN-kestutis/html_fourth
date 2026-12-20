# Ketvirtas PD – „Aukso Barzda“ su JavaScript

Paėmiau trečio PD svetainę (Bootstrap + CSS Secrets) ir pridėjau JavaScript. Visas kodas yra viename faile `js/site.js`, jis prijungtas prie visų puslapių. Kiekviena `init...` funkcija pirma patikrina, ar puslapyje yra jos elementas, todėl tas pats failas tinka visiems puslapiams.

Paleidimas: atidaryti `index.html` naršyklėje.

Meniu pridėjau du naujus punktus: **Žaidimas** (`zaidimas.html`) ir **Nustatymai** (`nustatymai.html`).

## 1. Formos validacija

Registracijos formai (`anketa.html`) uždėjau `novalidate`, kad naršyklė nerodytų savo pranešimų, ir tikrinu laukus pati:

- vardas ir pavardė – bent du žodžiai;
- el. paštas – teisingas formatas;
- telefonas – bent 8 simboliai, leidžiami skaičiai, `+`, tarpai, skliaustai ir brūkšneliai;
- data – privaloma ir ne praėjusi;
- asmenų skaičius – nuo 1 iki 3;
- paslauga – turi būti pasirinkta;
- sutikimas su taisyklėmis – turi būti pažymėtas.

Klaida parodoma po lauku, o laukui uždedama Bootstrap klasė `is-invalid` (raudonas rėmelis). Pradėjus taisyti lauką, klaida dingsta.

```javascript
form.addEventListener("submit", event => {
    event.preventDefault();
    if (validateAppointmentForm(form)) showConfirmation(form);
});
```

## 2. Pranešimas apie sėkmingą registraciją

Kai forma užpildyta gerai, atsidaro `<dialog>` langas su įvestais duomenimis. Jį galima uždaryti mygtuku „Gerai“, kryželiu arba paspaudus šalia. Duomenis į sąrašą dedu per `textContent`, ne `innerHTML`, kad įvestas tekstas nebūtų paverstas HTML.

## 3. Nustatymai

Puslapyje `nustatymai.html` galima pasirinkti foną (kreminis, vėsus, šiltas), antraščių spalvą ir antraščių dydį (85–130 %). Pakeitimas matosi iš karto, o paspaudus „Išsaugoti“ įrašomas į `localStorage`, todėl išlieka ir kituose puslapiuose, ir perkrovus naršyklę. „Atkurti pradinius“ ištrina įrašą.

CSS spalvos aprašytos kintamaisiais, o JS tik pakeičia jų reikšmes:

```javascript
root.dataset.theme = settings.theme;
root.style.setProperty("--heading-color", settings.headingColor);
root.style.setProperty("--heading-scale", settings.headingScale);
```

```css
html[data-theme="warm"] { --page-bg: #f6e4d2; --sidebar-bg: #ecd3bb; ... }
h1, h2, h3 { color: var(--heading-color); }
```

## 4. Žaidimas „Atspėk skaičių“

Kompiuteris sugalvoja skaičių nuo 1 iki 100:

```javascript
target = Math.floor(Math.random() * 100) + 1;
```

Po kiekvieno spėjimo parašo „Per mažai“ arba „Per daug“. Spėjimai saugomi masyve `attempts`, iš jo rodomas bandymų skaičius ir visi žingsniai, pvz. `50 → 75 → 63`. Atspėjus laukas išjungiamas, o „Naujas žaidimas“ pradeda iš naujo.

## Responsive

Liko tas pats Bootstrap tinklelis kaip trečiame PD (telefonas, planšetė, nešiojamas kompiuteris, didelis ekranas). Naujiems puslapiams pridėjau kelias taisykles telefonui: mygtukai per visą plotį, spėjimo laukas irgi.

## Pastabos

Trys galerijos nuotraukos imamos iš Unsplash, joms reikia interneto.

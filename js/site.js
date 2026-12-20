"use strict";

/**
 * Bendras ketvirto praktinio darbo JavaScript failas.
 *
 * Failas vykdomas visuose puslapiuose. Kiekviena `init...` funkcija pirmiausia
 * patikrina, ar jos valdomas HTML elementas yra atidarytame puslapyje. Todėl
 * tas pats failas saugiai aptarnauja formą, nustatymus ir žaidimą.
 */

/** Naršyklės localStorage raktas, kuriuo saugomi lankytojo nustatymai. */
const SETTINGS_KEY = "auksoBarzdaSettings";

/** Pradinės reikšmės, naudojamos pirmą kartą ir atkuriant nustatymus. */
const DEFAULT_SETTINGS = {
    theme: "night",
    headingColor: "#c5a059",
    headingScale: "1"
};

/**
 * Perskaito išsaugotus išvaizdos nustatymus iš localStorage.
 * Sugadinto JSON ar neegzistuojančios reikšmės atveju grąžina pradinius
 * nustatymus, todėl puslapis ir toliau veikia.
 *
 * @returns {{theme: string, headingColor: string, headingScale: string}}
 */
function readSettings() {
    try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") };
    } catch {
        return { ...DEFAULT_SETTINGS };
    }
}

/**
 * Pritaiko nustatymus šiuo metu atidarytam dokumentui.
 * CSS kintamieji pakeičia antraščių spalvą ir mastelį, o data-theme atributas
 * įjungia atitinkamą CSS spalvų rinkinį.
 *
 * @param {{theme: string, headingColor: string, headingScale: string}} settings
 */
function applySettings(settings) {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.bsTheme = settings.theme === "light" ? "light" : "dark";
    root.style.setProperty("--heading-color", settings.headingColor);
    root.style.setProperty("--heading-scale", settings.headingScale);
}

/**
 * Išsaugo nustatymus naršyklėje ir iš karto juos pritaiko ekrane.
 *
 * @param {{theme: string, headingColor: string, headingScale: string}} settings
 */
function saveSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    applySettings(settings);
}

/**
 * Grąžina šiandienos datą ISO formatu YYYY-MM-DD.
 * Šis formatas tinka input[type="date"] reikšmei ir datos palyginimui.
 *
 * @returns {string} Šiandienos data.
 */
function getToday() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${today.getFullYear()}-${month}-${day}`;
}

/**
 * Pašalina vieno formos lauko klaidos būseną ir po juo esantį pranešimą.
 * Kiekvienas klaidos elementas susiejamas pagal data-error-for ir lauko id.
 *
 * @param {HTMLInputElement|HTMLSelectElement} field Tikrinamas laukas.
 */
function clearFieldError(field) {
    field.classList.remove("is-invalid");
    const error = document.querySelector(`[data-error-for="${field.id}"]`);
    if (error) error.textContent = "";
}

/**
 * Pažymi formos lauką kaip neteisingą ir pateikia jam skirtą pranešimą.
 * Bootstrap klasė is-invalid nudažo lauko rėmelį raudonai.
 *
 * @param {HTMLInputElement|HTMLSelectElement} field Tikrinamas laukas.
 * @param {string} message Lankytojui rodomas klaidos tekstas.
 */
function showFieldError(field, message) {
    field.classList.add("is-invalid");
    const error = document.querySelector(`[data-error-for="${field.id}"]`);
    if (error) error.textContent = message;
}

/**
 * Patikrina visus registracijos formos laukus pagal užduotyje numatytas
 * taisykles. Surenkamos visos klaidos, kad naudotojas jas matytų vienu metu.
 *
 * @param {HTMLFormElement} form Registracijos forma.
 * @returns {boolean} true, jei forma neturi klaidų; kitu atveju false.
 */
function validateAppointmentForm(form) {
    const fields = {
        name: form.elements.vardas,
        email: form.elements.elpastas,
        phone: form.elements.telefonas,
        date: form.elements.data,
        people: form.elements.asmenys,
        service: form.elements.paslauga,
        consent: form.elements.sutikimas
    };
    const errors = [];

    Object.values(fields).forEach(clearFieldError);

    if (fields.name.value.trim().split(/\s+/).filter(Boolean).length < 2) {
        errors.push([fields.name, "Įveskite vardą ir pavardę."]);
    }
    if (!fields.email.validity.valid) {
        errors.push([fields.email, "Įveskite galiojantį el. pašto adresą."]);
    }
    if (!/^[+]?[-()\s\d]{8,}$/.test(fields.phone.value.trim())) {
        errors.push([fields.phone, "Įveskite ne trumpesnį nei 8 skaitmenų telefono numerį."]);
    }
    if (!fields.date.value) {
        errors.push([fields.date, "Pasirinkite vizito datą."]);
    } else if (fields.date.value < getToday()) {
        errors.push([fields.date, "Pasirinkite šiandienos arba vėlesnę datą."]);
    }
    const people = Number(fields.people.value);
    if (!Number.isInteger(people) || people < 1 || people > 3) {
        errors.push([fields.people, "Galima registruoti nuo 1 iki 3 asmenų."]);
    }
    if (!fields.service.value) {
        errors.push([fields.service, "Pasirinkite paslaugą."]);
    }
    if (!fields.consent.checked) {
        errors.push([fields.consent, "Norint tęsti, būtina sutikti su atšaukimo taisyklėmis."]);
    }

    errors.forEach(([field, message]) => showFieldError(field, message));
    return errors.length === 0;
}

/**
 * Sukuria saugią sėkmingos registracijos santrauką ir atidaro dialogo langą.
 * Naudojamas textContent, o ne innerHTML, kad įvestas tekstas nebūtų
 * interpretuojamas kaip HTML kodas.
 *
 * @param {HTMLFormElement} form Jau sėkmingai patikrinta forma.
 */
function showConfirmation(form) {
    const dialog = document.querySelector("#confirmation-dialog");
    const output = document.querySelector("#confirmation-details");
    const selectedService = form.elements.paslauga.selectedOptions[0].textContent;
    const selectedMaster = form.querySelector('input[name="meistras"]:checked').parentElement.textContent.trim();
    const rows = [
        ["Klientas", form.elements.vardas.value.trim()],
        ["El. paštas", form.elements.elpastas.value.trim()],
        ["Telefonas", form.elements.telefonas.value.trim()],
        ["Data", form.elements.data.value],
        ["Asmenų skaičius", form.elements.asmenys.value],
        ["Paslauga", selectedService],
        ["Meistras", selectedMaster]
    ];
    output.replaceChildren(...rows.map(([label, value]) => {
        const item = document.createElement("li");
        const strong = document.createElement("strong");
        strong.textContent = `${label}: `;
        item.append(strong, value);
        return item;
    }));
    dialog.showModal();
}

/**
 * Prijungia registracijos formos įvykius: pateikimą, klaidų valymą ir datos
 * minimalią reikšmę. Jei forma neegzistuoja, funkcija nieko nedaro.
 */
function initAppointmentForm() {
    const form = document.querySelector("#appointment-form");
    if (!form) return;

    form.elements.data.min = getToday();
    form.addEventListener("submit", event => {
        event.preventDefault();
        if (validateAppointmentForm(form)) showConfirmation(form);
    });
    form.querySelectorAll("input, select").forEach(field => {
        field.addEventListener("input", () => clearFieldError(field));
        field.addEventListener("change", () => clearFieldError(field));
    });
    form.addEventListener("reset", () => {
        window.setTimeout(() => form.querySelectorAll("input, select").forEach(clearFieldError), 0);
    });
}

/**
 * Prijungia patvirtinimo dialogo uždarymo mygtukus ir leidžia užverti langą
 * paspaudus tamsesnę sritį už dialogo ribų.
 */
function initDialog() {
    const dialog = document.querySelector("#confirmation-dialog");
    if (!dialog) return;
    document.querySelectorAll("[data-close-dialog]").forEach(button => {
        button.addEventListener("click", () => dialog.close());
    });
    dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
    });
}

/**
 * Inicijuoja nustatymų puslapį. Valdiklių pakeitimai rodomi iš karto kaip
 * peržiūra; mygtukas „Išsaugoti“ įrašo juos į localStorage.
 */
function initSettings() {
    const form = document.querySelector("#settings-form");
    if (!form) return;

    const controls = {
        theme: form.elements.theme,
        headingColor: form.elements.headingColor,
        headingScale: form.elements.headingScale
    };
    const scaleOutput = document.querySelector("#heading-size-value");
    const status = document.querySelector("#settings-status");

    /**
     * Užpildo formos laukus jau išsaugotomis arba pradinėmis reikšmėmis.
     *
     * @param {{theme: string, headingColor: string, headingScale: string}} settings
     */
    function fillControls(settings) {
        controls.theme.value = settings.theme;
        controls.headingColor.value = settings.headingColor;
        controls.headingScale.value = settings.headingScale;
        scaleOutput.textContent = `${Math.round(Number(settings.headingScale) * 100)} %`;
    }

    /** Pritaiko dar neišsaugotą nustatymų peržiūrą ir atnaujina procentus. */
    function preview() {
        const settings = {
            theme: controls.theme.value,
            headingColor: controls.headingColor.value,
            headingScale: controls.headingScale.value
        };
        applySettings(settings);
        scaleOutput.textContent = `${Math.round(Number(settings.headingScale) * 100)} %`;
    }

    fillControls(readSettings());
    Object.values(controls).forEach(control => control.addEventListener("input", preview));
    form.addEventListener("submit", event => {
        event.preventDefault();
        const settings = {
            theme: controls.theme.value,
            headingColor: controls.headingColor.value,
            headingScale: controls.headingScale.value
        };
        saveSettings(settings);
        status.textContent = "Nustatymai išsaugoti šiame įrenginyje.";
    });
    document.querySelector("#restore-settings").addEventListener("click", () => {
        localStorage.removeItem(SETTINGS_KEY);
        const settings = { ...DEFAULT_SETTINGS };
        fillControls(settings);
        applySettings(settings);
        status.textContent = "Atkurti pradiniai nustatymai.";
    });
}

/**
 * Inicijuoja žaidimą „Atspėk skaičių“. Slaptas skaičius, bandymų masyvas ir
 * baigtumo būsena saugomi funkcijos uždaryme, todėl jų negali pakeisti kitas
 * puslapio kodas.
 */
function initGuessingGame() {
    const form = document.querySelector("#guess-form");
    if (!form) return;

    const input = form.elements.guess;
    const feedback = document.querySelector("#game-feedback");
    const steps = document.querySelector("#guess-steps");
    const count = document.querySelector("#guess-count");
    const resetButton = document.querySelector("#new-game");
    let target;
    let attempts;
    let completed;

    /** Sugeneruoja skaičių nuo 1 iki 100 ir atkuria pradinę žaidimo būseną. */
    function startNewGame() {
        target = Math.floor(Math.random() * 100) + 1;
        attempts = [];
        completed = false;
        input.value = "";
        input.disabled = false;
        feedback.textContent = "Įveskite pirmą spėjimą.";
        feedback.dataset.state = "";
        steps.textContent = "Dar nėra spėjimų.";
        count.textContent = "0";
        input.focus();
    }

    /** Atnaujina ekrane bandymų skaičių ir visą spėjimų seką. */
    function renderAttempts() {
        count.textContent = String(attempts.length);
        steps.textContent = attempts.join(" → ");
    }

    form.addEventListener("submit", event => {
        event.preventDefault();
        if (completed) return;
        const guess = Number(input.value);
        if (!Number.isInteger(guess) || guess < 1 || guess > 100) {
            feedback.textContent = "Įveskite sveiką skaičių nuo 1 iki 100.";
            feedback.dataset.state = "error";
            return;
        }
        attempts.push(guess);
        renderAttempts();
        if (guess === target) {
            feedback.textContent = `Puiku! Atspėjote skaičių ${target} iš ${attempts.length} bandymų.`;
            feedback.dataset.state = "success";
            completed = true;
            input.disabled = true;
        } else if (guess < target) {
            feedback.textContent = "Per mažai. Bandykite didesnį skaičių.";
            feedback.dataset.state = "";
        } else {
            feedback.textContent = "Per daug. Bandykite mažesnį skaičių.";
            feedback.dataset.state = "";
        }
        input.value = "";
        if (!completed) input.focus();
    });
    resetButton.addEventListener("click", startNewGame);
    startNewGame();
}

/**
 * Puslapiui pilnai sukūrus HTML medį, pritaikomi išsaugoti nustatymai ir
 * kviečiami visi puslapiui tinkami inicializatoriai.
 */
document.addEventListener("DOMContentLoaded", () => {
    applySettings(readSettings());
    initAppointmentForm();
    initDialog();
    initSettings();
    initGuessingGame();
});

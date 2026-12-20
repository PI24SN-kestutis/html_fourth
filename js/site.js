"use strict";

// --- Nustatymai (localStorage) ---

const SETTINGS_KEY = "auksoBarzdaSettings";

const DEFAULT_SETTINGS = {
    theme: "light",
    headingColor: "#2b2420",
    headingScale: "1"
};

function readSettings() {
    try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") };
    } catch {
        // jei įrašas sugadintas, imam pradinius
        return { ...DEFAULT_SETTINGS };
    }
}

function applySettings(settings) {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.style.setProperty("--heading-color", settings.headingColor);
    root.style.setProperty("--heading-scale", settings.headingScale);
}

function saveSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    applySettings(settings);
}

// šiandienos data formatu YYYY-MM-DD (kaip input type="date")
function getToday() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${today.getFullYear()}-${month}-${day}`;
}

// --- Registracijos forma ---

function clearFieldError(field) {
    field.classList.remove("is-invalid");
    const error = document.querySelector(`[data-error-for="${field.id}"]`);
    if (error) error.textContent = "";
}

function showFieldError(field, message) {
    field.classList.add("is-invalid"); // Bootstrap raudonas rėmelis
    const error = document.querySelector(`[data-error-for="${field.id}"]`);
    if (error) error.textContent = message;
}

// grąžina true, jei klaidų nėra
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
        errors.push([fields.email, "Neteisingas el. pašto adresas."]);
    }
    if (!/^[+]?[-()\s\d]{8,}$/.test(fields.phone.value.trim())) {
        errors.push([fields.phone, "Telefono numeris turi būti bent 8 skaitmenų."]);
    }
    if (!fields.date.value) {
        errors.push([fields.date, "Pasirinkite vizito datą."]);
    } else if (fields.date.value < getToday()) {
        errors.push([fields.date, "Data negali būti praėjusi."]);
    }
    const people = Number(fields.people.value);
    if (!Number.isInteger(people) || people < 1 || people > 3) {
        errors.push([fields.people, "Galima registruoti nuo 1 iki 3 asmenų."]);
    }
    if (!fields.service.value) {
        errors.push([fields.service, "Pasirinkite paslaugą."]);
    }
    if (!fields.consent.checked) {
        errors.push([fields.consent, "Reikia sutikti su atšaukimo taisyklėmis."]);
    }

    errors.forEach(([field, message]) => showFieldError(field, message));
    return errors.length === 0;
}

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
    // textContent, kad įvestas tekstas nebūtų paverstas HTML
    output.replaceChildren(...rows.map(([label, value]) => {
        const item = document.createElement("li");
        const strong = document.createElement("strong");
        strong.textContent = `${label}: `;
        item.append(strong, value);
        return item;
    }));
    dialog.showModal();
}

function initAppointmentForm() {
    const form = document.querySelector("#appointment-form");
    if (!form) return;

    form.elements.data.min = getToday();
    form.addEventListener("submit", event => {
        event.preventDefault();
        if (validateAppointmentForm(form)) showConfirmation(form);
    });
    // pradėjus taisyti lauką, klaida dingsta
    form.querySelectorAll("input, select").forEach(field => {
        field.addEventListener("input", () => clearFieldError(field));
        field.addEventListener("change", () => clearFieldError(field));
    });
    form.addEventListener("reset", () => {
        setTimeout(() => form.querySelectorAll("input, select").forEach(clearFieldError), 0);
    });
}

function initDialog() {
    const dialog = document.querySelector("#confirmation-dialog");
    if (!dialog) return;
    document.querySelectorAll("[data-close-dialog]").forEach(button => {
        button.addEventListener("click", () => dialog.close());
    });
    // uždaro paspaudus šalia lango
    dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
    });
}

// --- Nustatymų puslapis ---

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

    function getFormSettings() {
        return {
            theme: controls.theme.value,
            headingColor: controls.headingColor.value,
            headingScale: controls.headingScale.value
        };
    }

    function fillControls(settings) {
        controls.theme.value = settings.theme;
        controls.headingColor.value = settings.headingColor;
        controls.headingScale.value = settings.headingScale;
        scaleOutput.textContent = `${Math.round(settings.headingScale * 100)} %`;
    }

    fillControls(readSettings());

    // pakeitimas matosi iš karto, bet išsaugomas tik paspaudus mygtuką
    Object.values(controls).forEach(control => control.addEventListener("input", () => {
        const settings = getFormSettings();
        applySettings(settings);
        scaleOutput.textContent = `${Math.round(settings.headingScale * 100)} %`;
        status.textContent = "";
    }));

    form.addEventListener("submit", event => {
        event.preventDefault();
        saveSettings(getFormSettings());
        status.textContent = "Nustatymai išsaugoti.";
    });

    document.querySelector("#restore-settings").addEventListener("click", () => {
        localStorage.removeItem(SETTINGS_KEY);
        fillControls(DEFAULT_SETTINGS);
        applySettings(DEFAULT_SETTINGS);
        status.textContent = "Grąžinti pradiniai nustatymai.";
    });
}

// --- Žaidimas „Atspėk skaičių“ ---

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

    function startNewGame() {
        target = Math.floor(Math.random() * 100) + 1; // 1–100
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

    form.addEventListener("submit", event => {
        event.preventDefault();
        if (completed) return;
        const guess = Number(input.value);
        if (!input.value || !Number.isInteger(guess) || guess < 1 || guess > 100) {
            feedback.textContent = "Reikia sveiko skaičiaus nuo 1 iki 100.";
            feedback.dataset.state = "error";
            return;
        }
        attempts.push(guess);
        count.textContent = attempts.length;
        steps.textContent = attempts.join(" → ");

        if (guess === target) {
            feedback.textContent = `Atspėjote! Tai buvo ${target}, prireikė ${attempts.length} bandymų.`;
            feedback.dataset.state = "success";
            completed = true;
            input.disabled = true;
        } else if (guess < target) {
            feedback.textContent = "Per mažai.";
            feedback.dataset.state = "";
        } else {
            feedback.textContent = "Per daug.";
            feedback.dataset.state = "";
        }
        input.value = "";
        if (!completed) input.focus();
    });
    resetButton.addEventListener("click", startNewGame);
    startNewGame();
}

document.addEventListener("DOMContentLoaded", () => {
    applySettings(readSettings());
    initAppointmentForm();
    initDialog();
    initSettings();
    initGuessingGame();
});

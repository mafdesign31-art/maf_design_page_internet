const header = document.querySelector(".header");
const navToggler = document.querySelector(".nav-toggler");
const navLinks = document.querySelectorAll(".navbar a");
const sections = document.querySelectorAll("section[id]");

if (navToggler) {
    const toggleMenu = () => {
        header.classList.toggle("open");
        navToggler.classList.toggle("open");
        const isOpen = header.classList.contains("open");
        navToggler.setAttribute("aria-expanded", String(isOpen));
    };

    navToggler.addEventListener("click", toggleMenu);
    navToggler.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleMenu();
        }
    });
}

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        header?.classList.remove("open");
        navToggler?.classList.remove("open");
    });
});

const setActiveLink = () => {
    let currentId = "accueil";

    sections.forEach((section) => {
        if (window.scrollY >= section.offsetTop - 180) {
            currentId = section.id;
        }
    });

    navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
};

window.addEventListener("scroll", setActiveLink, { passive: true });
setActiveLink();

const secteur = document.querySelector("#secteur");
const secteurAutre = document.querySelector("#secteur-autre");

if (secteur && secteurAutre) {
    secteur.addEventListener("change", () => {
        const showOther = secteur.value === "autre";
        secteurAutre.style.display = showOther ? "block" : "none";
        secteurAutre.required = showOther;
        if (!showOther) secteurAutre.value = "";
    });
}

const customSelectIcons = {
    secteur: "fa-map-marker-alt",
    service: "fa-briefcase",
    budget: "fa-wallet",
    Delais: "fa-calendar-alt"
};
const customSelects = Array.from(document.querySelectorAll(".form-group select"));

const closeCustomSelect = (wrapper) => {
    const trigger = wrapper.querySelector(".custom-select-trigger");
    const menu = wrapper.querySelector(".custom-select-menu");
    wrapper.classList.remove("is-open");
    wrapper.closest(".form-group").classList.remove("select-open");
    trigger.setAttribute("aria-expanded", "false");
    menu.hidden = true;
};

customSelects.forEach((select) => {
    const wrapper = document.createElement("div");
    wrapper.className = "custom-select";
    wrapper.dataset.name = select.name;
    select.before(wrapper);
    wrapper.appendChild(select);

    const formGroup = select.closest(".form-group");
    const label = formGroup.querySelector(`label[for="${select.id}"]`);
    const labelId = `${select.id}-label`;
    const triggerId = `${select.id}-trigger`;
    const valueId = `${select.id}-value`;
    const menuId = `${select.id}-options`;
    label.id = labelId;
    label.htmlFor = triggerId;

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.id = triggerId;
    trigger.className = "custom-select-trigger";
    trigger.setAttribute("role", "combobox");
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", menuId);
    trigger.setAttribute("aria-labelledby", `${labelId} ${valueId}`);
    trigger.setAttribute("aria-required", String(select.required));

    const icon = document.createElement("i");
    icon.className = `fas ${customSelectIcons[select.name] || "fa-list"} custom-select-icon`;
    icon.setAttribute("aria-hidden", "true");

    const value = document.createElement("span");
    value.id = valueId;
    value.className = "custom-select-value";

    const arrow = document.createElement("i");
    arrow.className = "fas fa-chevron-down custom-select-arrow";
    arrow.setAttribute("aria-hidden", "true");

    trigger.append(icon, value, arrow);

    const menu = document.createElement("div");
    menu.id = menuId;
    menu.className = "custom-select-menu";
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-labelledby", labelId);
    menu.hidden = true;

    const options = Array.from(select.options).map((nativeOption, index) => {
        const option = document.createElement("div");
        option.id = `${menuId}-option-${index}`;
        option.className = "custom-select-option";
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", String(nativeOption.selected));
        option.setAttribute("aria-disabled", String(nativeOption.disabled));
        option.dataset.value = nativeOption.value;
        option.textContent = nativeOption.textContent.trim();
        menu.appendChild(option);
        return option;
    });

    const error = document.createElement("span");
    error.className = "custom-select-error";
    error.setAttribute("role", "alert");
    error.textContent = "Veuillez sélectionner une option.";
    error.hidden = true;

    wrapper.append(trigger, menu, error);
    formGroup.classList.add("has-custom-select");
    select.classList.add("custom-native-select");
    select.dataset.customRequired = String(select.required);
    select.required = false;
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");

    let activeIndex = Math.max(select.selectedIndex, 0);

    const updateSelection = () => {
        const selectedOption = select.options[select.selectedIndex];
        value.textContent = selectedOption ? selectedOption.textContent.trim() : "";
        select.dataset.selectedLabel = selectedOption ? selectedOption.textContent.trim() : "";
        wrapper.classList.toggle("is-placeholder", !select.value);
        trigger.setAttribute("aria-invalid", "false");
        options.forEach((option, index) => {
            option.setAttribute("aria-selected", String(index === select.selectedIndex));
            option.classList.toggle("is-selected", index === select.selectedIndex);
        });
        wrapper.classList.remove("is-invalid");
        error.hidden = true;
    };

    const setActiveOption = (index) => {
        activeIndex = (index + options.length) % options.length;
        options.forEach((option, optionIndex) => {
            option.classList.toggle("is-active", optionIndex === activeIndex);
        });
        trigger.setAttribute("aria-activedescendant", options[activeIndex].id);
        options[activeIndex].scrollIntoView({ block: "nearest" });
    };

    const openMenu = (direction) => {
        document.querySelectorAll(".custom-select.is-open").forEach((openWrapper) => {
            if (openWrapper !== wrapper) closeCustomSelect(openWrapper);
        });
        wrapper.classList.add("is-open");
        formGroup.classList.add("select-open");
        menu.hidden = false;
        trigger.setAttribute("aria-expanded", "true");
        setActiveOption(select.selectedIndex >= 0 ? select.selectedIndex : direction > 0 ? 0 : options.length - 1);
    };

    const chooseOption = (index) => {
        if (options[index].getAttribute("aria-disabled") === "true") return;
        select.value = options[index].dataset.value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        updateSelection();
        closeCustomSelect(wrapper);
        trigger.focus();
    };

    trigger.addEventListener("click", () => {
        if (wrapper.classList.contains("is-open")) {
            closeCustomSelect(wrapper);
        } else {
            openMenu(1);
        }
    });

    trigger.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const direction = event.key === "ArrowDown" ? 1 : -1;
            if (!wrapper.classList.contains("is-open")) {
                openMenu(direction);
            } else {
                setActiveOption(activeIndex + direction);
            }
        } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            if (!wrapper.classList.contains("is-open")) openMenu(1);
            setActiveOption(event.key === "Home" ? 0 : options.length - 1);
        } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (wrapper.classList.contains("is-open")) {
                chooseOption(activeIndex);
            } else {
                openMenu(1);
            }
        } else if (event.key === "Escape" && wrapper.classList.contains("is-open")) {
            event.preventDefault();
            closeCustomSelect(wrapper);
        }
    });

    options.forEach((option, index) => {
        option.addEventListener("click", () => chooseOption(index));
        option.addEventListener("mouseenter", () => setActiveOption(index));
    });

    select.addEventListener("change", updateSelection);
    updateSelection();
});

document.addEventListener("click", (event) => {
    if (!event.target.closest(".custom-select")) {
        document.querySelectorAll(".custom-select.is-open").forEach(closeCustomSelect);
    }
});

const form = document.querySelector("#formulaire-demande");

if (form) {
    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const missingSelect = form.querySelector('select[data-custom-required="true"]');
        if (missingSelect && !missingSelect.value) {
            const wrapper = missingSelect.closest(".custom-select");
            wrapper.classList.add("is-invalid");
            wrapper.querySelector(".custom-select-trigger").setAttribute("aria-invalid", "true");
            wrapper.querySelector(".custom-select-error").hidden = false;
            wrapper.querySelector(".custom-select-trigger").focus();
            return;
        }

        const formData = new FormData(form);
        const getValue = (name) => String(formData.get(name) || "").trim();
        const getSelectedText = (name) => {
            const select = form.elements.namedItem(name);
            if (!(select instanceof HTMLSelectElement) || !select.value) {
                return "Non précisé";
            }

            return select.selectedOptions[0]?.textContent.trim() || "Non précisé";
        };
        const secteurText = getValue("secteur") === "autre" && getValue("secteur-autre")
            ? `Autre : ${getValue("secteur-autre")}`
            : getSelectedText("secteur");
        const subject = `Demande de projet - ${getValue("Nom")}`;
        const body = [
            "Nouvelle demande de projet",
            "",
            `Nom complet : ${getValue("Nom")}`,
            `Société / Organisation : ${getValue("societe")}`,
            `Secteur d’activité : ${secteurText}`,
            `Adresse e-mail : ${getValue("email")}`,
            `Téléphone : ${getValue("Telephone") || "Non précisé"}`,
            `Service souhaité : ${getSelectedText("service")}`,
            "",
            "Détails du projet :",
            getValue("details"),
            "",
            `Budget estimé : ${getSelectedText("budget")}`,
            `Délai souhaité : ${getSelectedText("Delais")}`
        ].join("\r\n");
        const mailto = `mailto:mafdesign31@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        window.location.href = mailto;
    });
}
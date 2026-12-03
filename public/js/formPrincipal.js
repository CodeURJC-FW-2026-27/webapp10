document.addEventListener("DOMContentLoaded", () => {
    createOptions();
});

function createOptions() {
    const selectYear = document.getElementById("year");

    const launchAge = "{{launch_age}}";
    for (let year = 2026; year >= 1950; year--) {
        const option = document.createElement("option");
        option.value = year;
        option.textContent = year;
        if (String(year) === String(launchAge)) {
            option.selected = true;
        }
        selectYear.appendChild(option);
    }
}

function sendForm(event) {
    event.preventDefault();

}

async function onBlurFill(id) {
    let element = document.getElementById(id);

    if (element.tagName === "INPUT") {
        if (element.type === "checkbox") {
            if (element.checked) {
                element.classList.remove('is-invalid');
            } else {
                element.classList.add('is-invalid');
                element.classList.remove('is-valid');
            }
        } else if (element.type === "file") {
            if (input.files && input.files.length > 0) {
                element.classList.add('is-valid');
                element.classList.remove('is-invalid');
            } else {
                element.classList.add('is-invalid');
                element.classList.remove('is-valid');
            }
        } else if (element.type === "url") {
            if (element.value.trim()) {
                element.classList.add('is-valid');
                element.classList.remove('is-invalid');
                if (!URL.canParse(element.value)) {
                    let error = document.getElementById("errorLink");
                    error.textContent = "Debe ser de tipo enlace.";
                    element.classList.add('is-invalid');
                    element.classList.remove('is-valid');
                }
            } else {
                let error = document.getElementById("errorLink");
                error.textContent = "Por favor, rellene el enlace de compra.";
                element.classList.remove('is-valid');
                element.classList.add('is-invalid');
            }
        } else {
            if (element.value.trim()) {
                element.classList.add('is-valid');
                element.classList.remove('is-invalid');

                if (element.id === "title") {
                    if (!/^[A-Z]/.test(element.value)) {
                        let error = document.getElementById("errorTitle");
                        error.textContent = "El titulo debe empezar por mayuscula.";
                        element.classList.remove('is-valid');
                        element.classList.add('is-invalid');
                    } else {
                        const response = await fetch(`/existProduct`, {
                            method: "POST",
                            body: {title: element.value},
                        });

                        const exist = await response.text();
                        if (exist) {
                            let error = document.getElementById("errorTitle");
                            error.textContent = "El titulo ya existe.";
                            element.classList.remove('is-valid');
                            element.classList.add('is-invalid');
                        }
                    }
                }
            } else {
                if (element.id === "title") {
                    let error = document.getElementById("errorTitle");
                    error.textContent = "Por favor, rellene el titulo.";
                }
                element.classList.remove('is-valid');
                element.classList.add('is-invalid');
            }
        }
    } else {
        if (element.value.trim()) {
            element.classList.add('is-valid');
            element.classList.remove('is-invalid');

            if (element.id === "description" && element.value.length > 500) {
                let error = document.getElementById("errorDescription");
                error.textContent = "El tamaño de la descripción debe ser menor de 500 caracteres.";

                element.classList.remove('is-valid');
                element.classList.add('is-invalid');
            }
        } else {
            let error = document.getElementById("errorDescription");
            error.textContent = "Por favor, rellene la descripción."
            element.classList.remove('is-valid');
            element.classList.add('is-invalid');
        }

    }
}



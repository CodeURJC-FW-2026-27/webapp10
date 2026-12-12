document.addEventListener("DOMContentLoaded", () => {
    createOptionsYear();
});

function createOptionsYear() {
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

async function sendFormNewGame(event) {
    event.preventDefault();

    // Show spinner
    const overlay = document.getElementById('loadingOverlay');
    overlay.classList.remove('d-none');

    // Dishable send
    const btnSave = document.getElementById('btnSave');
    btnSave.disabled = true;
    
    try {
        // Validations front
        let correct = await validationsFront(event);

        if (correct) {
            //Validations back
            await validationsBack(event);
        }

    } catch (error) {
        console.error('Error al procesar el formulario:', error);

    } finally {
        // Dishable spinner
        overlay.classList.add('d-none');

        // Enable nuevamente
        btnSave.disabled = false;
    }
}

function showModalOnCreateGameSuccessful(window) {
    const modal = new bootstrap.Modal(document.getElementById('modalNotification'));

    const title = document.querySelector('#modalNotification .modal-title');
    title.innerHTML = window.title;
    const body = document.querySelector('#modalNotification .modal-body');
    body.innerHTML = window.message;

    const footer = document.querySelector('#modalNotification .modal-footer');

    footer.innerHTML = '';

    const showGame = document.createElement('button');
    showGame.type = 'button';
    showGame.className = 'btn btn-success';
    showGame.id = 'showGame';
    showGame.textContent = 'Ver videojuego';

    showGame.addEventListener('click', () => {
        location.href = window.redirect;
    });

    footer.appendChild(showGame);

    const goHome = document.createElement('button');
    goHome.type = 'button';
    goHome.className = 'btn btn-primary';
    goHome.id = 'goHome';
    goHome.textContent = 'Volver al inicio';

    goHome.addEventListener('click', () => {
        location.href = '/';
    });

    footer.appendChild(goHome);

    modal.show();
}

function showModalErrorsInBack(window) {
    const modal = new bootstrap.Modal(document.getElementById('modalNotification'));

    const title = document.querySelector('#modalNotification .modal-title');
    title.innerHTML = window.title;
    const body = document.querySelector('#modalNotification .modal-body');
    body.innerHTML = `
    ${window.message}:
    <ul style="text-align: left; list-style-type: disc; padding-left: 25px;">
        ${window.errors.map(error => `
            <li>
                <p>${error.message}</p>
            </li>
        `).join('')}
    </ul>
    `;

    const footer = document.querySelector('#modalNotification .modal-footer');

    footer.innerHTML = '';

    const closeModal = document.createElement('button');
    closeModal.type = 'button';
    closeModal.className = 'btn btn-primary';
    closeModal.id = 'accept';
    closeModal.textContent = 'Aceptar';
    closeModal.setAttribute('data-bs-dismiss', 'modal');

    footer.appendChild(closeModal);

    modal.show();
}

async function validationsBack(event) {
    const formData = new FormData(event.target);
    const response = await fetch(`/newGame`, {
        method: "POST",
        body: formData,
    });
    const result = await response.json();
    let window = result.window;
    if (window.isError) {
        showModalErrorsInBack(window);
    } else {
        showModalOnCreateGameSuccessful(window);
    }
}

async function validationsFront(event) {
    const form = event.target;
    let isValid = true;

    const elements = form.querySelectorAll('input, select, textarea');

    const results = await Promise.all(
        Array.from(elements).map(async element => {
            if (element.type === 'checkbox')
                return true;

            await checkDescriptionForm(element);

            return !element.classList.contains('is-invalid');
        })
    );

    if (results.includes(false)) {
        isValid = false;
    }

    const checkboxGroups = {};

    form.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        if (!checkbox.name) return;

        if (!checkboxGroups[checkbox.name]) {
            checkboxGroups[checkbox.name] = [];
        }

        checkboxGroups[checkbox.name].push(checkbox);
    });

    Object.entries(checkboxGroups).forEach(([name, checkboxes]) => {
        const selected = checkboxes.some(checkbox => checkbox.checked);

        checkboxes.forEach(checkbox => {
            if (!selected) {
                checkbox.classList.add('is-invalid');
                checkbox.classList.remove('is-valid');
            } else {
                checkbox.classList.remove('is-invalid');
                checkbox.classList.remove('is-valid');
            }
        });

        if (!selected) {
            isValid = false;
        }
    });

    return isValid;
}

function setValid(element) {
    element.classList.add('is-valid');
    element.classList.remove('is-invalid');
}

function setInvalid(element, container, text) {
    element.classList.add('is-invalid');
    element.classList.remove('is-valid');

    if (text) {
        container.textContent = text;
    }
}

function checkFormatUrl(element) {
    if (element.value.trim()) {
        setValid(element);
        if (!URL.canParse(element.value)) {
            let error = document.getElementById("errorLink");
            setInvalid(element, error, "Debe ser de tipo enlace.");
        }
    } else {
        let error = document.getElementById("errorLink");
        setInvalid(element, error, "Por favor, rellene el enlace de compra.");
    }
}

async function checkFormatTitle(element) {
    if (!/^[A-Z]/.test(element.value)) {
        let error = document.getElementById("errorTitle");
        setInvalid(element, error, "El titulo debe empezar por mayuscula.");
    } else {
        const response = await fetch('/existProduct', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: element.value
            })
        });

        const res = await response.json();;
        if (res.exist) {
            let error = document.getElementById("errorTitle");
            setInvalid(element, error, "El titulo ya existe.");
        }
    }
}

function onChangeCheckbox(id) {
    const name = document.getElementById(id).name;

    if (!name) return;

    const checkboxes = document.querySelectorAll(
        `input[type="checkbox"][name="${CSS.escape(name)}"]`
    );

    const hasSelected = Array.from(checkboxes).some(
        checkbox => checkbox.checked
    );

    checkboxes.forEach(checkbox => {
        checkbox.classList.toggle('is-invalid', !hasSelected);
        checkbox.classList.remove('is-valid');
    });
}

async function fillInputs(element) {
    if (element.type === "checkbox") {
        return;
    } else if (element.type === "file") {
        if (element.files && element.files.length > 0) {
            setValid(element);
        } else {
            setInvalid(element);
        }
    } else if (element.type === "url") {
        checkFormatUrl(element);
    } else {
        if (element.value.trim()) {
            setValid(element);

            if (element.id === "title") {
                checkFormatTitle(element);
            }
        } else {
            if (element.id === "title") {
                let error = document.getElementById("errorTitle");
                error.textContent = "Por favor, rellene el titulo.";
            }
            setInvalid(element);
        }
    }
}

async function checkDescriptionForm(element) {
    if (element.tagName === "INPUT") {
        fillInputs(element);
    } else {
        if (element.value.trim()) {
            setValid(element);

            if (element.id === "description" && element.value.length > 500) {
                let error = document.getElementById("errorDescription");
                setInvalid(element, error, "El tamaño de la descripción debe ser menor de 500 caracteres.");
            }
        } else {
            let error = document.getElementById("errorDescription");
            setInvalid(element, error, "Por favor, rellene la descripción.");
        }

    }
}

async function onBlurFill(id) {
    let element = document.getElementById(id);
    checkDescriptionForm(element)
}


function showCover() {
    const contentCover = document.getElementById("showCover");
    const cover = document.getElementById("cover").files[0];

    if (cover) {
        const imageUrl = URL.createObjectURL(cover);

        contentCover.innerHTML = `
            <div class="text-center position-relative d-inline-block">
                <img src="${imageUrl}"
                     class="rounded img-fluid"
                     style="width: 180px; height: 120px; object-fit: cover;">

                <button type="button"
                    class="btn btn-danger btn-sm rounded-circle position-absolute"
                    style="top: 5px; right: 5px; width: 25px; height: 25px; padding: 0;"
                    onclick="removeCover(this)">
                    &times;
                </button>
            </div>
        `;
    }
}

function showScenes() {
    const scenes = document.getElementById("scene").files;
    const contentScene = document.getElementById("showScene");

    Array.from(scenes).forEach(photo => {
        const imageUrl = URL.createObjectURL(photo);

        contentScene.innerHTML += `
            <div class="text-center position-relative d-inline-block">
                <img src="${imageUrl}"
                     class="rounded img-fluid"
                     style="width: 180px; height: 120px; object-fit: cover;">

                <button type="button"
                        class="btn btn-danger btn-sm rounded-circle position-absolute"
                        style="top: 5px; right: 5px; width: 25px; height: 25px; padding: 0;"
                        onclick="removeScenes(this, '${photo.name}')">
                    &times;
                </button>
            </div>
        `;
    });
}

function removeCover(button) {
    const cover = document.getElementById("cover");
    const dt = new DataTransfer();

    cover.files = dt.files;

    button.parentElement.remove();
    fillInputs(cover);
}

function removeScenes(button, name) {
    const scene = document.getElementById("scene");
    const dt = new DataTransfer();

    Array.from(scene.files).forEach(file => {
        if (file.name !== name) {
            dt.items.add(file);
        }
    });

    scene.files = dt.files;

    button.parentElement.remove();
    fillInputs(scene);
}

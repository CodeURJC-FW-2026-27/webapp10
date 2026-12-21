
//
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


function showModal(window) {
    const modal = new bootstrap.Modal(document.getElementById('modalNotification'));

    const title = document.querySelector('#modalNotification .modal-title');
    title.innerHTML = window.title;
    const body = document.querySelector('#modalNotification .modal-body');
    body.innerHTML = window.message;
    if (window.errors){
        body.innerHTML += `${window.errors?.length > 0 ? ':' : ''}
        <ul style="text-align: left; list-style-type: disc; padding-left: 25px;">
            ${window.errors.map(error => `
                <li>
                    <p>${error.message}</p>
                </li>
            `).join('')}
        </ul>
        `
    }

    const footer = document.querySelector('#modalNotification .modal-footer');
    footer.innerHTML = '';

    if (window.redirect){
        const showGame = document.createElement('button');
        showGame.type = 'button';
        showGame.className = 'btn btn-success';
        showGame.id = 'showGame';
        showGame.textContent = window.buttonText;

        showGame.addEventListener('click', () => {
            location.href = window.redirect;
        });

        footer.appendChild(showGame);
    }

    if (window.home){
        const goHome = document.createElement('button');
        goHome.type = 'button';
        goHome.className = 'btn btn-primary';
        goHome.id = 'goHome';
        goHome.textContent = 'Volver al inicio';

        goHome.addEventListener('click', () => {
            location.href = '/';
        });

        footer.appendChild(goHome);
    }

    if (window.acceptButton){
        const closeModal = document.createElement('button');
        closeModal.type = 'button';
        closeModal.className = 'btn btn-primary';
        closeModal.id = 'accept';
        closeModal.textContent = 'Aceptar';
        closeModal.setAttribute('data-bs-dismiss', 'modal');

        footer.appendChild(closeModal);
    }

    modal.show();
}

//Display a modal with the errors
async function validationsBack(event, edit, id) {
    const formData = new FormData(event.target);
    if (edit) {
        const response = await fetch(`/product-details/${id}/editgame`, {
            method: "POST",
            body: formData,
        });
        const result = await response.json();
        let window = result.window;
        if (window.isError) {
            showModal(window);
        } else {
            location.href = window.redirect 
        }
    } else {
        const response = await fetch(`/newGame`, {
            method: "POST",
            body: formData,
        });
        const result = await response.json();
        let window = result.window;
        showModal(window);
    }
}

//Show the modal when an element is created
function showConfirmationMessage(id) {
    const modal = new bootstrap.Modal(document.getElementById('modalNotification'));

    const title = document.querySelector('#modalNotification .modal-title');
    title.innerHTML = "¿Seguro que quieres eliminar el juego?"
    const body = document.querySelector('#modalNotification .modal-body');

    body.innerHTML = `
    <p> ¿Estás seguro de que quieres eliminar este juego? </p>
    `;

    const footer = document.querySelector('#modalNotification .modal-footer');

    footer.innerHTML = '';

    const closeModal = document.createElement('div');

    closeModal.className = 'd-flex m-1'
    closeModal.style.padding = '6px 12px'

    const acceptButton = document.createElement('button');
    acceptButton.type = 'button';
    acceptButton.className = 'btn btn-primary me-2';
    acceptButton.id = 'accept';
    acceptButton.textContent = 'Aceptar';
    acceptButton.setAttribute('data-bs-dismiss', 'modal');

    const cancelButton = document.createElement('button');

    cancelButton.type = 'button';
    cancelButton.className = 'btn btn-danger';
    cancelButton.id = 'cancel';
    cancelButton.textContent = 'Cancelar';
    cancelButton.setAttribute('data-bs-dismiss', 'modal');

    closeModal.appendChild(acceptButton)
    closeModal.appendChild(cancelButton)

    footer.appendChild(closeModal);

    modal.show();

    acceptButton.addEventListener('click', () => {
        modal.hide();
        deleteGame(id);
    });

    cancelButton.addEventListener('click', () => {
        modal.hide();
    });

}
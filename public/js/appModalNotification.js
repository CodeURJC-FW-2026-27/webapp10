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
    closeModal.id = 'closeModalErrors';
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
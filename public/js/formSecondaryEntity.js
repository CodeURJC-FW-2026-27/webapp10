const overlay = document.getElementById('loadingOverlay');

// numerito de las cuatro barras del formulario
const rangeInputs = ['jugability', 'graphics', 'history', 'price'];

function updateRangeOutput(id) {
  const rangeInput = document.getElementById(id);
  const rangeOutput = document.getElementById(`rangeValue${id}`);
  rangeOutput.textContent = rangeInput.value;
}

rangeInputs.forEach(id => {
  const rangeInput = document.getElementById(id);

  // Set initial value
  updateRangeOutput(id)

  rangeInput.addEventListener('input', () => updateRangeOutput(id));
});

async function deleteGame(id) {
  overlay.classList.remove('d-none');
  const response = await fetch(`/product-details/${id}/deletegame`, {
    method: "POST"
  })

  const result = await response.json();

  if (result.success) {
    window.location.href = result.redirect;
  } else {
    showModal(result.window);
  }
  overlay.classList.add('d-none');
}

// Parte de Reseñas: Validación backend y Envío de formulario 
async function sendForm(event) {
  event.preventDefault();
  let correct_user = await checkusername()
  let correct_comment = await checkcomment();
  //if (correct_user && correct_comment) {
  createReview(event);
  //}
}

async function createReview(event) {
  overlay.classList.remove('d-none');
  const form_data = new FormData(event.target);
  const response = await fetch(event.target.action, {
    method: "POST",
    body: new URLSearchParams(form_data)
  });
  const result = await response.json();
  overlay.classList.add('d-none');
  if (!result.window.isError) {
    event.target.reset();
    rangeInputs.forEach(updateRangeOutput);
  }
  showModal(result.window);
}

// Parte de reseñas: Validación FrontEnd
async function checkusername() {
  let element = document.getElementById("username");
  let error = document.getElementById("errorUsername");

  if (!element.value.trim()) {
    setInvalid(element, error, "Por favor, rellene el nombre de usuario.");
    return false
  }
  if (!/^[A-Z]/.test(element.value)) {
    setInvalid(element, error, "El nombre de usuario debe empezar por mayúscula.");
    return false
  }
  setValid(element);
  return true
}

async function checkcomment() {
  let element = document.getElementById("comment");
  let error = document.getElementById("errorComment");

  if (!element.value.trim()) {
    setInvalid(element, error, "Por favor, rellene el comentario.");
    return false
  }
  if (element.value.length > 500) {
    setInvalid(element, error, "El tamaño no puede superar 500 caracteres (" + element.value.length + "/500)");
    return false
  }

  setValid(element);
  return true
}

// Parte de Reseñas: Borrar
async function deleteReview(id) {
  overlay.classList.remove('d-none');
  const response = await fetch(`/review/${id}/delete`, {
    method: "POST"
  })
  const result = await response.json();
  if (!result.window.isError) {
    document.getElementById("review" + id).remove();
  } else {
    showModal(result.window);
  }
  overlay.classList.add('d-none');
}
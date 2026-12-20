// numerito de las cuatro barras del formulario
const rangeInputs = ['jugability', 'graphics', 'history', 'price'];

rangeInputs.forEach(id => {
  const rangeInput = document.getElementById(id);
  const rangeOutput = document.getElementById(`rangeValue${id}`);

  // Set initial value
  rangeOutput.textContent = rangeInput.value;

  rangeInput.addEventListener('input', function () {
    rangeOutput.textContent = this.value;
  });
});

async function deleteGame(id) {
    const response = await fetch(`/product-details/${id}/deletegame`, {
      method: "POST"
    })

    const result = await response.json();

    if (result.success) {
      window.location.href = result.redirect;
    } else {
      showModal(result.window);
    }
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
  const form_data = new FormData(event.target);
  const response = await fetch(event.target.action, {
    method: "POST",
    body: new URLSearchParams(form_data)
  });
  const result = await response.json();
  let window = result.window;
  showModal(window);
}

// Parte de reseñas: Validación FrontEnd
async function checkusername() {
  let element = document.getElementById("username");
  let error = document.getElementById("errorUsername");

  if (!element.value.trim()) {
    setInvalid(element, error, "Por favor, rellene el titulo.");
    return false
  }
  if (!/^[A-Z]/.test(element.value)) {
    setInvalid(element, error, "El titulo debe empezar por mayúscula.");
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

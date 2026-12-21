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


// Parte del juego: Borrar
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
    buildReviews(result.extra)
  }
  showModal(result.window);
}

// Parte de reseñas: Validación FrontEnd
function checkusername(idUsername = "username") {
  let element = document.getElementById(idUsername);
  let error = document.getElementById("error" + idUsername);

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

function checkcomment(idComment = "comment") {
  let element = document.getElementById(idComment);
  let error = document.getElementById("error" + idComment);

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

// Parte de Reseñas: Actualizar
async function sendUpdateForm(event, id) {
  event.preventDefault();
  let correct_user = await checkusername(`username${id}`)
  let correct_comment = await checkcomment(`comment${id}`);
  //if (correct_user && correct_comment) {
  sendUpdateReview(event)
  //}
}

async function sendUpdateReview(event) {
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
    buildReviews(result.extra)
  }
  showModal(result.window);
}

function editReview(id){
  const contenedor = document.getElementById(`review${id}`);
  const elements = contenedor.querySelectorAll('.reviewShow');
  elements.forEach(function (element){
    element.classList.toggle('d-none');
  })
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

// Parte de Reseñas: Construir las reseñas
function buildReviews(data){
  let container = document.getElementById('reviewsContainer');

  if (data.length > 0){
    container.innerHTML = ""
    data.forEach(function (review){
      container.innerHTML += returnHtmlReviews(review._id, review.username, review.formatted_date, review.comment, review.score.jugability, review.score.graphics, review.score.history, review.score.price)
    })
  } else {
    container.innerHTML = `<div><p class="fs-6">Por aquí no hay nada. Prueba a <a href="#newComment">comentar tu primero</a></p></div>`
  }

}

function stars(num){
  let result = "";
  for (let index = 0; index < num; index++) {
    result += '<i class="text-warning bi bi-star-fill"></i>'    
  }
  for (let index = num; index < 5; index++) {
    result += '<i class="text-warning bi bi-star"></i>'    
  }
  return result
}

function returnHtmlReviews(id, username, formatted_date, comment, jugability, graphics, history, price){
  return `<form action="/review/${id}/edit" class="p-4 py-3 rounded-4 card comment-card" id="review${id}" novalidate onsubmit="sendUpdateForm(event, '${id}')">
            <div class="row">
              <div class="col-auto">
                <span class="pl-0 fw-medium reviewShow">@${username}</span>
                <input type="text" class="form-control d-none reviewShow" name="username" id="username${id}" value="${username}" required oninput="checkusername('username${id}')" placeholder="Nombre de usuario">
                <div class="invalid-feedback" id="errorusername${id}"></div>
                <span class="text-end pe-0 text-secondary reviewShow">${formatted_date}</span>
              </div>
              <div class="col d-flex gap-2 justify-content-end align-items-center">
                <button type="button" class="border-0 bg-transparent reviewShow" onclick="event.preventDefault();editReview('${id}')">
                  <i role="button" class="bi bi-pencil-fill text-primary"></i>
                </button>
                <button type="submit" class="border-0 bg-transparent reviewShow d-none">
                  <i role="button" class="bi bi-check-circle text-success"></i>
                </button>
                <button type="button" class="border-0 bg-transparent reviewShow d-none"  onclick="event.preventDefault();editReview('${id}')">
                  <i role="button" class="bi bi-ban text-danger"></i>
                </button>
                <button onclick="event.preventDefault();deleteReview('${id}')" class="border-0 bg-transparent reviewShow">
                  <i role="button" class="bi bi-trash-fill text-danger pe-auto"></i>
                </button>
                <button onclick="event.preventDefault()" class="border-0 bg-transparent reviewShow d-none">
                  <i role="button" class="bi bi-trash-fill text-secondary pe-auto"></i>
                </button>
              </div>
            </div>
            <p class="reviewShow">${comment}</p>
            <textarea class="form-control mt-2 reviewShow d-none" rows="5" name="comment" required id="comment${id}" oninput="checkcomment('comment${id}')" placeholder="Comentario">${comment}</textarea>
            <div class="invalid-feedback" id="errorcomment${id}"></div>

            <div class="row mt-1">
              <div class="col-sm-6 col-md-3 col-auto">
                <p>Jugabilidad: <output for="jugability" id="rangeValuejugability${id}" aria-hidden="true">${jugability}</output></p>
                <div class="d-flex gap-1 reviewShow">
                  ${stars(jugability)}
                </div>
                <div style="display: flex; gap: 1rem;" class="reviewShow d-none">
                  <input type="range" class="form-range" min="0" max="5" id="jugability${id}" name="jugability"  value="${jugability}" onInput="updateRangeOutput('jugability${id}')">
                </div>
              </div>
              <div class="col-sm-6 col-md-3 col-auto">
                <p>Gráficos: <output for="graphics" id="rangeValuegraphics${id}" aria-hidden="true">${graphics}</output></p>
                <div class="d-flex gap-1 reviewShow">
                  ${stars(graphics)}
                </div>
                <div style="display: flex; gap: 1rem;" class="reviewShow d-none">
                  <input type="range" class="form-range" min="0" max="5" id="graphics${id}" name="graphics" value="${graphics}" onInput="updateRangeOutput('graphics${id}')">
                </div>
              </div>
              <div class="col-sm-6 col-md-3 col-auto">
                <p>Historia: <output for="history" id="rangeValuehistory${id}" aria-hidden="true">${history}</output></p>
                <div class="d-flex gap-1 reviewShow">
                  ${stars(history)}
                </div>
                <div style="display: flex; gap: 1rem;" class="reviewShow d-none">
                  <input type="range" class="form-range" min="0" max="5" id="history${id}" name="history" value="${history}" onInput="updateRangeOutput('history${id}')">
                </div>
              </div>
              <div class="col-sm-6 col-md-3 col-auto">
                <p>Precio: <output for="price" id="rangeValueprice${id}" aria-hidden="true">${price}</output></p>
                <div class="d-flex gap-1 reviewShow">
                  ${stars(price)}
                </div>
                <div style="display: flex; gap: 1rem;" class="reviewShow d-none">
                  <input type="range" class="form-range" min="0" max="5" id="price${id}" name="price" value="${price}" onInput="updateRangeOutput('price${id}')">
                </div>
              </div>
            </div>
          </form>`
}
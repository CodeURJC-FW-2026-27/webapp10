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

      showModalErrorsInBack(result.window);

    }

  }

  // async function editGame(id) {

  //   const response = await fetch(`/product-details/${id}/editgame`, {

  //     method: "POST"

  //   })
  // }
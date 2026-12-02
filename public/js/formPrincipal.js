document.addEventListener("DOMContentLoaded", () => {
    createOptions();
});

function sendForm(event) {
    event.preventDefault();
    console.log("hola");
    form.classList.add('was-validated');
}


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
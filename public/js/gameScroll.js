let isLoading = false;
let nextPage = 1;
const params = new URLSearchParams(window.location.search);
let searched = params.get('searched') || '';
let genre = params.get('genre') || '';

const spinner = document.getElementById('loadingSpinner');
function showSpinner() {
  spinner?.classList.remove('d-none');
  spinner?.classList.add('d-flex');
}

function hideSpinner() {
  spinner?.classList.remove('d-flex');
  spinner?.classList.add('d-none');
}


async function moreGames() {
  if (isLoading) {
    return;
  }
  showSpinner();
  isLoading = true;

  //setTimeout(async () => {
  try {

    const response = await fetch(`/moreGames?idPage=${nextPage}&searched=${searched}&genre=${genre}`);
    if (!response.ok) {
      const data = await response.json();
      observer.unobserve(sentinel);
      if (data.window?.isError) {
        showModalErrorsInBack(data.window);
      }
      return;
    }

    const loadGames = await response.text();
    
    if (!loadGames.trim()) {
      observer.unobserve(sentinel);
      return;
    }
    let games = document.getElementById('moreGames');

    games.innerHTML += loadGames;
    nextPage++;
  } finally {
    hideSpinner();
    isLoading = false;
  }
  //}, 1000); // Timeout for spinner test 

};

const options = {
  rootMargin: "0px 0px 0px 0px"
};

const observer = new IntersectionObserver(moreGames, options);

let sentinel = document.getElementById('sentinel');

observer.observe(sentinel);

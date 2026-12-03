let firstView = true;
let isLoading = false;
let nextPage = 2;
const params = new URLSearchParams(window.location.search);
let searched = params.get('searched') || '';
let genre = params.get('genre') || '';


async function moreGames() {
  if (firstView) {
    firstView = false;
  } else if (isLoading) {
    isLoading = true;
    return;
  }

  console.log("Execution");
  
  const response = await fetch(`/moreGames?idPage=${nextPage}&searched=${searched}&genre=${genre}`);
  const loadGames = await response.text();

  let games = document.getElementById('moreGames');
  console.log(loadGames);
  games.innerHTML += loadGames;
  nextPage++;
  isLoading = false;
};

const options = {
  rootMargin: "0px 0px 0px 0px"
};

const observer = new IntersectionObserver(moreGames, options);

let sentinel = document.getElementById('sentinel');

observer.observe(sentinel);
let firstView = true;
let nextPage = 2;

async function moreGames() {
  if (firstView) {
    firstView = false;
    return;
  }

  console.log("Execution");
  
  const response = await fetch(`/moreGames?idPage=${nextPage}&searched=${searched}&genre=${genre}`);
  const loadGames = await response.text();

  let games = document.getElementById('moreGames');
  console.log(loadGames);
  games.innerHTML += loadGames;
  nextPage++;
};

const options = {
  rootMargin: "0px 0px 0px 0px"
};

const observer = new IntersectionObserver(moreGames, options);

let sentinel = document.getElementById('sentinel');

observer.observe(sentinel);
/* 페이지: 보드(index.html)   만든 사람: 이름(GitHub 아이디)
   맡은 기능: 필수 1 실시간 목록, 2 요청을 바꾸는 검색, 3 정렬 2가지, 5 찜과 찜 모두 지우기
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: README.md에 사용 내역 작성 */

// board.js : 상영 중 목록 불러오기(기본형)

let currentMovies = [];
let liked = loadLiked();

const board = document.getElementById("board");

// 검색, 정렬 도구 추가
const tools = document.createElement("div");
tools.className = "board-tools";
tools.innerHTML = `
  <input type="text" id="searchInput" placeholder="영화 제목 검색 후 Enter">
  <label for="sortSelect">정렬</label>
  <select id="sortSelect">
    <option value="rating">평점순</option>
    <option value="year">개봉일순</option>
  </select>
  <span id="movieCount">0편</span>,
  <span id="likedCount">찜 0편</span>
  <button type="button" id="clearLiked">찜 모두 지우기</button>
`;
board.parentNode.insertBefore(tools, board);

// 상영 중인 영화 불러오기
async function loadNowPlaying() {
  setState(board, "loading", "영화 목록을 불러오는 중입니다.");
  try {
    const data = await fetchJSON(tmdbUrl("movie/now_playing", { region: "KR" }));
    currentMovies = data.results.map(toMovie);
    renderCards(currentMovies);
  } catch (err) {
    setState(board, "error", "목록을 불러오지 못했습니다(" + err.message + ")");
  }
}
loadNowPlaying();

// TODO 필수 1: 영화 카드 그리기
function renderCards(list) {
  const board = document.getElementById("board");

  let sortedList = [...list];
  const sortType = document.getElementById("sortSelect").value;

  if (sortType === "rating") {
    sortedList.sort((a, b) => b.rating - a.rating);
  } else if (sortType === "year") {
    sortedList.sort((a, b) => Number(b.year) - Number(a.year));
  }

  let html = "";

  for (const m of sortedList) {
    // 포스터가 없으면 대체 표지(제목 첫 글자)
    let poster = `<div class="poster-fallback">${escapeHTML(m.title[0] || "?")}</div>`;

    if (m.poster !== null) {
      poster = `<img class="poster" src="${posterUrl(m.poster, "w342")}" alt="${escapeHTML(m.title)} 포스터">`;
    }

    // 평가가 하나도 없는 영화(평점 0)는 숫자 대신 "평점 없음"
    let rating = "평점 없음";

    if (m.rating > 0) {
      rating = m.rating.toFixed(1);
    }

    // 찜 여부 확인
    const isLiked = liked.includes(Number(m.id));

    html += `
      <article class="card" data-id="${m.id}">
        ${poster}
        <span class="badge">${rating}</span>
        <h2>${escapeHTML(m.title)}</h2>
        <p class="year">${m.year || "개봉일 미정"}</p>
        <button type="button" class="like-button ${isLiked ? "liked" : ""}" data-id="${m.id}" aria-pressed="${isLiked}">
          ${isLiked ? "♥" : "♡"}
        </button>
      </article>`;
  }

  board.innerHTML = html;

  document.getElementById("movieCount").textContent = sortedList.length + "편";
  document.getElementById("likedCount").textContent = "찜 " + liked.length + "편";

  if (sortedList.length === 0) {
    setState(board, "empty", "조건에 맞는 영화가 없습니다.");
  } else {
    setState(board, "done", "");
    board.innerHTML = html;
  }
}

// TODO 필수 2: 검색창에서 Enter를 치면 검색 결과 불러오기
document.getElementById("searchInput").addEventListener("keydown", async function(e) {
  if (e.key === "Enter") {
    const keyword = this.value.trim();

    if (keyword === "") {
      loadNowPlaying();
      return;
    }

    setState(board, "loading", "검색 중입니다.");

    try {
      const data = await fetchJSON(
        tmdbUrl("search/movie", { query: keyword })
      );

      currentMovies = data.results.map(toMovie);
      renderCards(currentMovies);
    } catch (err) {
      setState(board, "error", "검색에 실패했습니다(" + err.message + ")");
    }
  }
});

// TODO 필수 3: 정렬 2가지
document.getElementById("sortSelect").addEventListener("change", function() {
  renderCards(currentMovies);
});

// TODO 필수 5: 찜 버튼과 찜 모두 지우기
board.addEventListener("click", function(e) {
  const likeButton = e.target.closest(".like-button");

  if (likeButton) {
    const id = Number(likeButton.dataset.id);

    if (liked.includes(id)) {
      liked = liked.filter(item => item !== id);
    } else {
      liked.push(id);
    }

    saveLiked(liked);
    renderCards(currentMovies);
    return;
  }

  const card = e.target.closest(".card");

  if (card) {
    location.href = "detail.html?id=" + card.dataset.id;
  }
});

// 찜 모두 지우기
document.getElementById("clearLiked").addEventListener("click", function() {
  liked = [];
  saveLiked(liked);
  renderCards(currentMovies);
});

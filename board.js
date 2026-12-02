// board.js : 상영 중 목록 불러오기

let movies = [];
let liked = loadLiked();

const board = document.getElementById("board");
const sortEl = document.getElementById("sort");
const searchInput = document.getElementById("q");

// 제목에 검색어가 포함된 영화만 걸러 배열 만듬
function search(list, keyword) {
  const k = keyword.trim().toLowerCase();
  if (!k) return list;
  return list.filter((m) => m.title.toLowerCase().includes(k));
}

async function loadNowPlaying() {
  setState(board, "loading", "영화 목록을 불러오는 중입니다.");
  try {
    const data = await fetchJSON(tmdbUrl("movie/now_playing", { region: "KR" }));
    setState(board, "done", "");
    movies = data.results.map(toMovie);
    refresh();
  } catch (err) {
    setState(board, "error", "목록을 불러오지 못했습니다(" + err.message + ")");
  }
}
loadNowPlaying();

async function loadSearch(keyword) {
  setState(board, "loading", "검색 결과를 불러오는 중입니다.");
  try {
    const data = await fetchJSON(tmdbUrl("search/movie", { query: keyword }));
    setState(board, "done", "");
    const mapped = data.results.map(toMovie);
    movies = search(mapped, keyword);
    refresh();
  } catch (err) {
    setState(board, "error", "검색 결과를 불러오지 못했습니다(" + err.message + ")");
  }
}

// 기준 키와 정렬 방향으로 정렬한 새 배열 생성
function sortBy(list, key, desc) {
  const copy = [...list];
  copy.sort((a, b) => {
    if (typeof a[key] === "string") return a[key].localeCompare(b[key]);
    return a[key] - b[key];
  });
  if (desc) copy.reverse();
  return copy;
}

// 배열로 카드를 생성하고 편·찜 상태 갱신
function renderCards(list) {
  board.innerHTML = "";

  for (const m of list) {
    const card = document.createElement("article");
    card.className = "card";
    if (m.rating >= 8) {
      card.classList.add("hot");
    }

    card.setAttribute("data-type", m.type);
    card.setAttribute("data-id", m.id);

    let poster = `<img class="poster" src="${posterUrl(m.poster, "w342")}" alt="${escapeHTML(m.title)} 포스터">`;
    if (m.poster === null) {
      card.classList.add("no-poster");
      poster = `<div class="poster-fallback">${escapeHTML(m.title[0])}</div>`;
    }

    let heart = "like";
    if (liked.includes(m.id)) {
      heart = "like liked";
    }

    // 평가가 하나도 없는 영화(평점 0)는 숫자 대신 "평점 없음"
    let rating = "평점 없음";
    if (m.rating > 0) {
      rating = m.rating.toFixed(1);
    }

    card.innerHTML = `
      ${poster}
      <span class="badge">${rating}</span>
      <div class="info">
        <h3>${escapeHTML(m.title)}</h3>
        <p class="year">${m.year || "개봉일 미정"}</p>
        <button class="${heart}" type="button">♥</button>
      </div>`;

    board.appendChild(card);
  }

  const countEl = document.getElementById("count");
  if (countEl) countEl.textContent = list.length + "편";
  const likeCountEl = document.getElementById("likeCount");
  if (likeCountEl) likeCountEl.textContent = liked.length;

  if (list.length === 0) {
    setState(board, "empty", "조건에 맞는 영화가 없습니다.");
  }
}

// 정렬 기준을 적용한 배열 반환
function getView() {
  const key = sortEl ? sortEl.value : "title";
  return sortBy(movies, key, key !== "title");
}

// 현재 정렬 조건으로 카드 목록 다시 그리기
function refresh() {
  renderCards(getView());
}

if (sortEl) {
  sortEl.addEventListener("change", refresh);
}

// 찜 버튼이면 저장·초기화, 카드 본체면 상세 페이지로 이동
board.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) return;
  const id = Number(card.getAttribute("data-id"));
  if (e.target.closest(".like")) {
    const i = liked.indexOf(id);
    if (i === -1) {
      liked.push(id);
    } else {
      liked.splice(i, 1);
    }
    saveLiked(liked);
    refresh();
    return;
  }
  location.href = `detail.html?id=${id}`;
});

document.getElementById("clearLiked").addEventListener("click", () => {
  liked.splice(0, liked.length);
  saveLiked(liked);
  refresh();
});

if (searchInput) {
  searchInput.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const keyword = e.target.value.trim();
    if (keyword === "") {
      loadNowPlaying();
    } else {
      loadSearch(keyword);
    }
  });
}

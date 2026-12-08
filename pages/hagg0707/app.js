
const result = document.getElementById("result");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("book-query");
const searchTarget = document.getElementById("search-target");
const resultCount = document.getElementById("result-count");
const prev = document.getElementById("prev");
const next = document.getElementById("next");
const pageNumber = document.getElementById("page-number");

let query = "도서";
let target = "";
let page = 1;
let requestId = 0;
let isEnd = false;

function removeHTML(value) {
  return String(value || "").replace(/<[^>]*>/g, "");
}

function formatDate(value) {
  if (!value) return "출간일 정보 없음";

  const date = value.slice(0, 10);
  return date.replaceAll("-", ".");
}

function renderBooks(books) {
  let html = "";

  for (const book of books) {
    const title = removeHTML(book.title || "제목 정보 없음");
    const authors = book.authors && book.authors.length > 0
      ? book.authors.join(", ")
      : "저자 정보 없음";
    const publisher = book.publisher || "출판사 정보 없음";
    const date = formatDate(book.datetime);
    const description = removeHTML(book.contents || "도서 소개가 없습니다.");
    const thumbnail = book.thumbnail || "";
    const detailUrl = book.url || "";

    let cover = '<div class="book-no-cover">표지 이미지 없음</div>';

    if (thumbnail.startsWith("https://")) {
      cover = `<img src="${escapeHTML(thumbnail)}" alt="${escapeHTML(title)} 표지" loading="lazy">`;
    }

    let detailLink = "";

    if (detailUrl.startsWith("https://")) {
      detailLink = `<a class="book-detail-link" href="${escapeHTML(detailUrl)}" target="_blank" rel="noopener noreferrer">도서 정보 보기 →</a>`;
    }

    html += `
      <article class="book-card">
        <div class="book-cover">
          ${cover}
        </div>
        <div class="book-info">
          <h2 class="book-title">${escapeHTML(title)}</h2>
          <p class="book-author">${escapeHTML(authors)}</p>
          <p class="book-publisher">${escapeHTML(publisher)}</p>
          <p class="book-date">출간일: ${escapeHTML(date)}</p>
          <p class="book-description">${escapeHTML(description)}</p>
          ${detailLink}
        </div>
      </article>
    `;
  }

  result.innerHTML = html;
}

async function loadBooks() {
  const currentRequest = ++requestId;
  const key = getKey("KAKAO_REST_API_KEY");

  prev.disabled = true;
  next.disabled = true;
  pageNumber.textContent = page + " 페이지";

  if (key === "") {
    resultCount.textContent = "";
    setState(result, "error", "이 폴더의 keys.js에 KAKAO_REST_API_KEY가 없습니다.");
    return;
  }

  if (query.trim() === "") {
    resultCount.textContent = "";
    setState(result, "empty", "검색어를 입력해 주세요.");
    return;
  }

  setState(result, "loading", "최신 발간 도서를 불러오는 중입니다.");

  const params = new URLSearchParams();
  params.set("query", query);
  params.set("sort", "latest");
  params.set("page", page);
  params.set("size", "12");

  if (target !== "") {
    params.set("target", target);
  }

  const url = "https://dapi.kakao.com/v3/search/book?" + params.toString();

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: "KakaoAK " + key
      }
    });

    const data = await response.json();

    if (currentRequest !== requestId) return;

    if (!response.ok) {
      throw new Error(data.msg || data.message || "API 요청 오류 " + response.status);
    }

    if (!Array.isArray(data.documents)) {
      throw new Error("도서 목록을 확인할 수 없는 응답입니다.");
    }

    resultCount.textContent = "검색 결과 " + data.meta.total_count.toLocaleString("ko-KR") + "권";
    isEnd = data.meta.is_end;

    prev.disabled = page <= 1;
    next.disabled = isEnd || page >= 50;

    if (data.documents.length === 0) {
      setState(result, "empty", "검색 결과가 없습니다. 다른 검색어를 입력해 주세요.");
      return;
    }

    setState(result, "done", "");
    renderBooks(data.documents);
  } catch (err) {
    if (currentRequest !== requestId) return;

    result.innerHTML = "";
    resultCount.textContent = "";
    setState(result, "error", "도서를 불러오지 못했습니다. " + err.message);
  }
}

searchForm.addEventListener("submit", function (event) {
  event.preventDefault();
  query = searchInput.value.trim();
  target = searchTarget.value;
  page = 1;
  loadBooks();
});

prev.addEventListener("click", function () {
  if (page <= 1) return;
  page--;
  loadBooks();
});

next.addEventListener("click", function () {
  if (isEnd || page >= 50) return;
  page++;
  loadBooks();
});

searchInput.value = query;
loadBooks();
result.innerHTML = "";
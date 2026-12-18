/* 페이지: 플러스원(pages/tpjgmjwgddp-dot/index.html)   만든 사람: tpjgmjwgddp-dot
   맡은 기능: 플러스원 하루 영양 목록, 검색(Enter), 칼로리 정렬, 찜 칼로리 합산 및 2000kcal 초과 알림
   수업 밖 문법: 없음(있으면 그 줄 위에 // 출처: 주석)
   생성형 AI 사용 기록: README.md에 사용 내역 작성 */

// app.js : COOKRCP01 키로 영양 정보와 검색·칼로리 정렬·찜 칼로리 계산 기능을 #result에 구성

const DAILY_KCAL_LIMIT = 2000;

let currentFoods = [];
let liked = loadLiked().map(String);
const foodKcalMap = {};

const result = document.getElementById("result");

const tools = document.createElement("div");
tools.className = "board-tools";
tools.innerHTML = `
	<input type="text" id="searchInput" placeholder="먹은 음식을 검색후 Enter">
	<label for="kcalSortSelect">칼로리 정렬</label>
	<select id="kcalSortSelect">
		<option value="default">기본순</option>
		<option value="kcalAsc">칼로리 낮은순</option>
		<option value="kcalDesc">칼로리 높은순</option>
	</select>
	<span id="foodCount">0개</span>,
	<span id="likedCount">먹은음식 0개 · 총 0 kcal (기준까지 2,000 kcal 남음)</span>
	<button type="button" id="clearLiked">음식 초기화</button>
`;
if (result && result.parentNode) {
	result.parentNode.insertBefore(tools, result);
}

function buildFoodApiUrl(key, suffix) {
	return "https://openapi.foodsafetykorea.go.kr/api/" + key + "/COOKRCP01/json/" + suffix;
}

function toFood(r) {
	const rawImg = (r.ATT_FILE_NO_MAIN || r.ATT_FILE_NO_MK || "").trim();
	const img = rawImg ? rawImg.replace(/^http:\/\//, "https://") : null;
	const kcalRaw = r.INFO_ENG !== undefined && r.INFO_ENG !== null ? String(r.INFO_ENG).trim() : "";
	const kcal = kcalRaw !== "" ? Number(kcalRaw) : null;
	const id = String(r.RCP_SEQ || r.RCP_NM);
	const validKcal = Number.isFinite(kcal) ? kcal : null;
	if (validKcal !== null) {
		foodKcalMap[id] = validKcal;
	}
	return {
		id: id,
		title: r.RCP_NM || "이름 없는 음식",
		way: r.RCP_WAY2 || "",
		kind: r.RCP_PAT2 || "",
		kcal: validKcal,
		carb: r.INFO_CAR ? `${String(r.INFO_CAR).trim()}g` : "-",
		prot: r.INFO_PRO ? `${String(r.INFO_PRO).trim()}g` : "-",
		fat: r.INFO_FAT ? `${String(r.INFO_FAT).trim()}g` : "-",
		na: r.INFO_NA ? `${String(r.INFO_NA).trim()}mg` : "-",
		poster: img
	};
}

function sortFoodsByKcal(list, sortType) {
	const sorted = [...list];
	if (sortType === "kcalAsc") {
		sorted.sort((a, b) => {
			const ka = a.kcal === null ? Number.POSITIVE_INFINITY : a.kcal;
			const kb = b.kcal === null ? Number.POSITIVE_INFINITY : b.kcal;
			return ka - kb;
		});
	} else if (sortType === "kcalDesc") {
		sorted.sort((a, b) => {
			const ka = a.kcal === null ? Number.NEGATIVE_INFINITY : a.kcal;
			const kb = b.kcal === null ? Number.NEGATIVE_INFINITY : b.kcal;
			return kb - ka;
		});
	}
	return sorted;
}

function getLikedTotalKcal() {
	let total = 0;
	for (const id of liked) {
		const found = currentFoods.find(item => String(item.id) === String(id));
		if (found && found.kcal !== null) {
			total += found.kcal;
		} else if (foodKcalMap[id] !== undefined) {
			total += foodKcalMap[id];
		}
	}
	return Math.round(total);
}

function updateCalorieSummary() {
	const likedCountEl = document.getElementById("likedCount");
	if (!likedCountEl) {
		return;
	}
	const totalKcal = getLikedTotalKcal();
	const diff = totalKcal - DAILY_KCAL_LIMIT;

	if (diff > 0) {
		likedCountEl.textContent = `먹은음식 ${liked.length}개 · 총 ${totalKcal.toLocaleString()} kcal (기준 ${DAILY_KCAL_LIMIT.toLocaleString()} kcal보다 ${diff.toLocaleString()} kcal 초과!)`;
		likedCountEl.classList.add("over-limit");
	} else {
		const remain = Math.abs(diff);
		likedCountEl.textContent = `먹은음식 ${liked.length}개 · 총 ${totalKcal.toLocaleString()} kcal (기준까지 ${remain.toLocaleString()} kcal 남음)`;
		likedCountEl.classList.remove("over-limit");
	}
}

// 실시간 음식 영양 목록 30개 불러오기
async function loadPlusOne() {
	if (!result) {
		return;
	}
	const key = getKey("COOKRCP01");
	if (key === "") {
		setState(result, "error", "이 폴더의 keys.js에 COOKRCP01이 없습니다");
		return;
	}
	setState(result, "loading", "영양 정보를 불러오는 중입니다.");
	try {
		const data = await fetchJSON(buildFoodApiUrl(key, "1/30"));
		if (data.COOKRCP01 && data.COOKRCP01.RESULT && data.COOKRCP01.RESULT.CODE !== "INFO-000") {
			throw new Error(data.COOKRCP01.RESULT.MSG || "레시피 API 오류");
		}
		const rows = (data.COOKRCP01 && Array.isArray(data.COOKRCP01.row)) ? data.COOKRCP01.row : [];
		currentFoods = rows.map(toFood);
		renderCards(currentFoods);
	} catch (err) {
		setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
	}
}
loadPlusOne();

// 음식 영양 카드 그리기
function renderCards(list) {
	if (!result) {
		return;
	}
	const sortEl = document.getElementById("kcalSortSelect");
	const sortType = sortEl ? sortEl.value : "default";
	const sortedList = sortFoodsByKcal(list, sortType);

	let html = "";
	for (const m of sortedList) {
		const fallbackChar = m.title[0] || "?";
		let poster = `<div class="poster-fallback">${escapeHTML(fallbackChar)}</div>`;
		if (m.poster !== null) {
			poster = `<img class="poster" src="${escapeHTML(m.poster)}" alt="${escapeHTML(m.title)} 이미지">`;
		}
		const sub = [m.kind, m.way].filter(Boolean).join(" · ") || "정보 없음";
		const kcalText = m.kcal !== null ? `열량: ${m.kcal} kcal` : "열량: -";
		const macroText = `탄수화물 ${m.carb} · 단백질 ${m.prot} · 지방 ${m.fat} · 나트륨 ${m.na}`;
		const isLiked = liked.includes(String(m.id));

		html += `
			<article class="card" data-id="${escapeHTML(m.id)}">
				${poster}
				<span class="badge">${escapeHTML(m.kind || "레시피")}</span>
				<h2>${escapeHTML(m.title)}</h2>
				<p class="year">${escapeHTML(sub)}</p>
				<p class="kcal">${escapeHTML(kcalText)}</p>
				<p class="year">${escapeHTML(macroText)}</p>
				<button type="button" class="like-button ${isLiked ? "liked" : ""}" data-id="${escapeHTML(m.id)}" aria-pressed="${isLiked}">
					${isLiked ? "♥" : "♡"}
				</button>
			</article>`;
	}

	const countEl = document.getElementById("foodCount");
	if (countEl) {
		countEl.textContent = sortedList.length + "개";
	}
	updateCalorieSummary();

	if (sortedList.length === 0) {
		result.innerHTML = "";
		setState(result, "empty", "조건에 맞는 음식이 없습니다.");
	} else {
		setState(result, "done", "");
		result.innerHTML = html;
	}
}

// 검색창에서 Enter를 치면 요청 주소를 바꿔 검색 결과 불러오기
const searchInput = document.getElementById("searchInput");
if (searchInput) {
	searchInput.addEventListener("keydown", async function (e) {
		if (e.key === "Enter") {
			const keyword = this.value.trim();
			if (keyword === "") {
				loadPlusOne();
				return;
			}
			if (!result) {
				return;
			}
			const key = getKey("COOKRCP01");
			if (key === "") {
				setState(result, "error", "이 폴더의 keys.js에 COOKRCP01이 없습니다");
				return;
			}
			setState(result, "loading", "검색 중입니다.");
			try {
				const suffix = "1/30/RCP_NM=" + encodeURIComponent(keyword);
				const data = await fetchJSON(buildFoodApiUrl(key, suffix));
				if (data.COOKRCP01 && data.COOKRCP01.RESULT && data.COOKRCP01.RESULT.CODE !== "INFO-000") {
					if (data.COOKRCP01.RESULT.CODE === "INFO-200") {
						currentFoods = [];
						renderCards(currentFoods);
						return;
					}
					throw new Error(data.COOKRCP01.RESULT.MSG || "레시피 API 오류");
				}
				const rows = (data.COOKRCP01 && Array.isArray(data.COOKRCP01.row)) ? data.COOKRCP01.row : [];
				currentFoods = rows.map(toFood);
				renderCards(currentFoods);
			} catch (err) {
				setState(result, "error", "검색에 실패했습니다(" + err.message + ")");
			}
		}
	});
}

// 칼로리 정렬 변경 시 카드 다시 그리기
const kcalSortSelect = document.getElementById("kcalSortSelect");
if (kcalSortSelect) {
	kcalSortSelect.addEventListener("change", function () {
		renderCards(currentFoods);
	});
}

// 찜 버튼 클릭 처리(상세 페이지 이동 제거)
if (result) {
	result.addEventListener("click", function (e) {
		const likeButton = e.target.closest(".like-button");
		if (!likeButton) {
			return;
		}
		const id = String(likeButton.dataset.id || "");
		if (!id) {
			return;
		}
		if (liked.includes(id)) {
			liked = liked.filter(item => item !== id);
		} else {
			liked.push(id);
		}
		saveLiked(liked);
		renderCards(currentFoods);
	});
}

// 찜 모두 지우기
const clearLikedBtn = document.getElementById("clearLiked");
if (clearLikedBtn) {
	clearLikedBtn.addEventListener("click", function () {
		liked = [];
		saveLiked(liked);
		renderCards(currentFoods);
	});
}

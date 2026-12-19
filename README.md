# 사이트 이름
<!-- TODO README: 맨 위 제목(사이트 이름), 아래 목록과 표를 내 사이트에 맞게 채우기 -->
- 한 줄 소개 : (칼로리 관리가 필요한 운동인, 다이어트인 들에게 칼로리 관리에 도움을 주는 사이트)
- 만든 사람 : 손진호 (tpjgmjwgddp-dot)
- 사이트 주소 : https://tpjgmjwgddp-dot.github.io/web-final/
- 저장소 주소 : https://github.com/tpjgmjwgddp-dot/web-final
- Velog 글 : https://velog.io/@sonjinho/series/2026-2-웹개발기초
- 키 관리 : 키는 keys.js에 적어 저장소에 함께 올립니다(공개). 브라우저가 부르는 키는 어떻게 해도 배포 사이트에서 보이므로 무료 교육용 키만 씁니다.

## 페이지
| 페이지 | 파일 | 보여 주는 것 |
|---|---|---|
| 보드 | index.html, board.js, board.css | TMDB 상영 중 영화 카드(포스터, 평점 배지, 개봉일), 제목 검색, 정렬, 찜|
| 박스오피스 | boxoffice.html, boxoffice.js, boxoffice.css | KOBIS 어제 박스오피스 10편(순위, 관객 수, 순위 변동)과 포스터 |
| 상세 | detail.html, detail.js, detail.css | 장르·상영시간·평점·줄거리 |
| 플러스원 | pages/tpjgmjwgddp-dot/ | 클릭시찜이 되며 20대 평균 칼로리 에맞|

## 사용 API
| API | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 쓰는 페이지 |
| TMDB | TMDB | | https://api.themoviedb.org/3/movie/now_playing?api_key=KEY&language=ko-KR|TMDB_KEY|보드, 상세, 박스오피스(포스터) |

| KOBIS | 영화진흥위원회 |https://kobis.or.kr/kobisopenapi/webservice/rest/boxoffice/searchDailyBoxOfficeList.json?key=KEY&targetDt=YYYYMMDD | KOBIS_KEY | 박스오피스 |

| 조리식품의 레시피 DB | 식품의약품안전처 | http://openapi.foodsafetykorea.go.kr/api/KEY/COOKRCP01/json/1/5 | FOOD_KEY |내 플러스원|

## 기능 확인표
| 기능 | 상태(완성, 일부, 없음) | 시연 방법 |
|---|---|---|
| 1 TMDB 실시간 목록 |완성 |index.html접속 시 TMDB 현재 상영 중 영화 목록 표시 확인 |
| 2 요청을 바꾸는 검색 |완성 | 검색창에 영화 제목 입력 후 Enter 키로 검색 결과 전환 |
| 3 정렬 2가지 |완성 | 정렬 선택 상자에서 평점순·최신 개봉순 변경|
| 4 상세 두 번째 호출(목록에 없던 정보 2개) |완성 | 영화 카드 클릭 후 상세 페이지에서 장르·상영시간·평점·줄거리 확인|
| 5 찜과 찜 모두 지우기 |완성 |찜 토글 및 상단 찜 모두 지우기 버튼 동작 확인 |
| 6 KOBIS 박스오피스 + TMDB 영화 포스터 매칭 |완성 |  박스오피스 페이지 이동 후 TMDB 포스터 매칭 확인|
| 플러스원 페이지(키가 필요한 API) | 완성 | pages/tpjgmjwgddp-dot/index.html 접속시 목록표시 확인|
| 도전 과제(했다면 이름) | 없음| |

## 주고받은 페이지
보낸 PR(아웃바운드: 내 플러스원을 받아 간 사람)
김민성,  hagg0707
| 받아 간 사람 아이디 | PR 링크 |
|---|---|
| hagg0707 | web/final/pages/hagg0707|
| hagg0707 | web/final/pages/hagg0707|

받은 PR(인바운드: 내 사이트 메뉴에 단 동료 페이지)

| 보낸 사람 아이디 | 페이지 이름 | PR 링크 |
|---|---|---|
|hagg0707 | 도서 검색 | https://github.com/tpjgmjwgddp-dot/web-final/pull/1 |
|iyun31013-crypto | BOX:Best |https://github.com/tpjgmjwgddp-dot/https://github.com/tpjgmjwgddp-dot/web-final/pull/3 |

## 첫 사용자 의견과 고친 것
- 받은 의견 3줄 : 검색창이 너무 작다.
- 고친 것 1개 : 검색창을 키우고  헤더부분의 디자인을 전체적으로 수정하여 해결했습니다.

## 생성형 AI 사용 내역 (없으면 "없음")
12-01 , 식약처 API 사용방법및 적용방법, URL로 데이터 요청 , 검토후 반영 

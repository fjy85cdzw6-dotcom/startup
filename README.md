# STARTUP 동아리 홈페이지

https://startup-dshs.web.app

예전 주소(fjy85cdzw6-dotcom.github.io/startup)로 들어와도 새 주소로 넘어갑니다.

## 면접 신청 받기

면접 신청서는 [면접 신청](https://startup-dshs.web.app/join) 페이지에서 바로 받습니다. 신청을 열고 닫거나 들어온 신청서를 보는 곳은 회장만 들어가는 [관리자 페이지](https://startup-dshs.web.app/admin)입니다.

1. 관리자 페이지에서 **Google로 로그인**을 누릅니다. Study K 관리자로 쓰는 계정이어야 합니다.
2. 모집을 시작할 때 스위치를 켭니다. 면접 신청 페이지에 **제출** 단추가 생기고, 홈에도 모집 중이라고 나옵니다.
3. 들어온 신청서는 새것부터 나옵니다. 이름을 누르면 답이 펼쳐집니다. **표로 복사**를 누르면 구글 시트나 엑셀에 붙여 넣을 수 있습니다.
4. 모집이 끝나면 스위치를 끄고 **모두 지우기**를 누릅니다. 신청서에 ‘모집이 끝나면 지웁니다’라고 적어 두었습니다.

한 번 로그인한 브라우저에서는 사이트 맨 아래 메뉴에 관리자 페이지가 나옵니다.

**질문 바꾸기**: [js/club.js](js/club.js)의 `questions`에 적힌 문장을 고치거나 줄을 더하고 빼면 신청서도 바뀝니다. 열 개까지 넣을 수 있습니다. `고르기`는 하나를 고르는 질문, `한줄`은 짧게 적는 질문, `몇자이상`과 `몇자이하`는 길게 적는 질문입니다. `몇자이상`을 0으로 두면 비워 두고 낼 수 있습니다. 모집 중에 질문을 바꿔도 먼저 낸 신청서에는 그때의 질문이 함께 남습니다.

신청서는 Study K와 같은 Firebase 프로젝트의 Firestore에 저장됩니다(`startupApply`). 신청을 받는 동안에는 누구나 낼 수 있지만, 읽고 지우는 것은 관리자만 할 수 있습니다. 이 규칙은 [study 저장소의 firestore.rules](https://github.com/fjy85cdzw6-dotcom/study/blob/main/firestore.rules)에 있습니다. 고칠 때는 Firebase 콘솔의 Firestore → 규칙에도 똑같이 게시해야 합니다.

## 내용 고치기

사이트는 Firebase Hosting(`startup-dshs`)에 올라가 있습니다. GitHub에서 파일을 고치는 것만으로는 사이트가 바뀌지 않고, 고친 파일을 다시 올려야 합니다.

1. 아래 표에서 고칠 파일을 찾아 고칩니다.
2. 이 폴더에서 `firebase deploy --only hosting`을 실행합니다. Firebase 프로젝트 `study-k-8de7b`에 로그인되어 있어야 합니다.
3. 새로고침하면 바로 보입니다.

| 고칠 것 | 파일 |
| --- | --- |
| 학교 이름, 모집 기간, 면접 신청서 질문, 활동 시간, 문의처, 활동 기록 | [js/club.js](js/club.js) |
| 열두 분야의 설명, 직무, 회사 | [js/fields.js](js/fields.js) 위쪽 목록 |
| 모의투자 소식, 아이디어 문장, 직무와 과목 | [js/activities.js](js/activities.js) |
| 첫 화면과 소개 글 | [index.html](index.html) |
| 잘 맞는 사람, 자주 묻는 질문 | [join.html](join.html) |
| 색 | [css/style.css](css/style.css) 맨 위 |

`js/club.js`에서 비워 둔 칸은 사이트에 나오지 않습니다. 활동 기록을 하나라도 넣으면 홈에 기록 칸과 메뉴가 생깁니다.

내 컴퓨터에서 볼 때는 `index.html`을 두 번 누르면 됩니다. 설치할 것은 없습니다.

## 글꼴

페이퍼로지(Paperlogy)를 씁니다. SIL Open Font License 1.1에 따라 자유롭게 쓸 수 있고, 전문은 [fonts/OFL.txt](fonts/OFL.txt)에 있습니다.

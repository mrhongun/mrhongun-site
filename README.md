# 홍태의 Public Designer 홈페이지

사이트 화면에서 바로 글과 사진을 고치고 저장할 수 있는 홈페이지입니다.
(주소 뒤에 `?edit` → 고치기 → [저장] → 1~2분 뒤 반영)

```
index.html        ← 페이지 본문 (편집 모드로 저장하면 이 파일이 바뀝니다)
css/style.css     ← 디자인 (색·글자 크기)
js/main.js        ← 메뉴, 프로젝트 아카이브, 문의 양식
js/editor.js      ← 편집 모드 (주소에 ?edit 가 있을 때만 불러옴)
images/           ← 사진 (편집 모드에서 올린 사진은 images/uploads/ 에 저장)
```

---

## 처음 한 번만: 설정 (약 20~30분)

저장 공간과 호스팅 모두 **GitHub** 하나로 해결합니다. 무료이고 저장 횟수 제한을 신경 쓰지 않아도 됩니다.

### 1단계. GitHub 가입
https://github.com 에서 무료로 가입합니다. 정한 아이디는 아래에서 계속 씁니다. (예: `mrhongun`)

### 2단계. 저장소 만들고 파일 올리기
1. 오른쪽 위 **+** → **New repository**
2. Repository name: `mrhongun-site` (원하는 이름 가능)
3. **Public** 선택 → **Create repository**
   - 무료 계정에서 GitHub Pages는 Public 저장소에서만 됩니다. 홈페이지 내용은 원래 공개되는 것이라 괜찮고, 편집용 비밀번호(토큰)는 저장소에 들어가지 않습니다.
4. 화면의 **uploading an existing file** 링크를 누릅니다.
5. 압축을 푼 폴더를 열고, **폴더 안의 파일과 폴더를 모두 선택해서** 끌어다 놓습니다.
   - `index.html`이 저장소 맨 위에 있어야 합니다. 폴더째 올리면 안 됩니다.
6. 아래 **Commit changes** 버튼을 누릅니다.

### 3단계. 홈페이지 켜기 (GitHub Pages)
1. 저장소 → **Settings** → 왼쪽 **Pages**
2. Source: **Deploy from a branch**, Branch: **main** / **(root)** → **Save**
3. 1~2분 뒤 같은 화면 위쪽에 `https://아이디.github.io/mrhongun-site/` 주소가 나오면 열어서 확인합니다.

### 4단계. mrhongun.com 연결 (후이즈)
현재 mrhongun.com은 **후이즈**에서 관리되고 있고, 후이즈의 '포워딩' 기능이 구글 사이트로 보내고 있습니다.

1. GitHub 저장소 → Settings → Pages → **Custom domain**에 `mrhongun.com` 입력 → Save
2. 후이즈(whois.co.kr) 로그인 → 도메인 관리 → mrhongun.com
   - **포워딩(URL 전달) 해제**
   - **DNS(네임서버 레코드) 관리**에서 기존 `A` 레코드(115.85.180.39)를 지우고 아래처럼 입력:

   | 종류 | 호스트 | 값 |
   |---|---|---|
   | A | @ (비워둠) | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | `아이디.github.io` (저장소 이름 없이) |

3. 보통 1시간 이내, 길면 48시간 안에 연결됩니다. 연결되면 GitHub Pages 화면에서 **Enforce HTTPS**에 체크합니다. (체크 칸이 처음엔 비활성일 수 있어요. 잠시 뒤 다시 보세요.)

> 순서가 중요합니다. 3단계에서 새 사이트가 잘 나오는 것을 먼저 확인한 뒤 포워딩을 바꾸면, 사이트가 비는 시간이 거의 없습니다.

### 5단계. 편집용 토큰 만들기
토큰은 "이 저장소만 고칠 수 있는 열쇠"입니다.

1. https://github.com/settings/personal-access-tokens/new 접속
2. Token name: `홈페이지 편집`
3. Expiration: 원하는 기간 (예: 1년). 기간이 끝나면 새로 만들어 넣으면 됩니다.
4. Repository access: **Only select repositories** → `mrhongun-site` 선택
5. Permissions → Repository permissions → **Contents: Read and write**
6. **Generate token** → 나온 값(`github_pat_...`)을 복사합니다. 이 화면을 벗어나면 다시 볼 수 없어요.

### 6단계. 첫 편집
1. `https://mrhongun.com/?edit` 접속 (연결 전이면 `https://아이디.github.io/mrhongun-site/?edit`)
2. 아무 글자나 고치고 **[저장]** → 처음 한 번 GitHub 아이디, 저장소 이름, 토큰을 입력합니다.
3. 이 컴퓨터의 브라우저가 기억하므로 다음부터는 바로 저장됩니다.

> 매번 아이디와 저장소 이름을 넣기 싫으면 `js/editor.js` 위쪽 `DEFAULTS`에 적어 두세요. 토큰은 절대 파일에 적지 마세요.

---

## 평소에 고치는 방법

`https://mrhongun.com/?edit` 로 들어갑니다. 이 주소를 즐겨찾기 해 두세요. 방문자에게는 편집 기능이 보이지 않습니다.

| 하고 싶은 일 | 방법 |
|---|---|
| 글 고치기 | 점선 테두리 글자를 클릭해서 바로 입력. Enter는 줄바꿈 |
| 사진 바꾸기 | 사진 위 **[사진 바꾸기]** → 사진 선택. 크기는 자동으로 줄어듭니다 |
| 항목 추가 | 목록 아래 **[+ 항목 추가]** → 마지막 항목이 복사되면 내용 고치기 |
| 항목 삭제 | 항목 오른쪽 위 빨간 **×** |
| 아카이브 프로젝트 추가 | 연도 선택 → 목록 아래 **[+ 20xx년에 프로젝트 추가]** |
| 새 연도 추가 | 연도 버튼 끝 **[+ 연도 추가]** |
| 저장 | 아래 막대의 **[저장]** (또는 Ctrl+S / ⌘+S) |
| 끝내기 | **[끝내기]** |

- 저장 후 **1~2분 뒤** 실제 사이트에 반영됩니다. 바로 안 보이면 새로고침(Ctrl+Shift+R)을 해 보세요.
- 공용 컴퓨터에서 편집했다면 **[설정] → [연결 해제]**를 눌러 토큰을 지워 주세요.
- 이전 상태로 되돌리기: GitHub 저장소 → **Commits**에서 저장할 때마다 기록이 남습니다.
- 휴대폰에서도 편집할 수 있습니다. (아이폰 HEIC 사진은 JPG로 바꿔 올려 주세요)

## 편집 모드로 안 되는 것
- 새 섹션 만들기, 배치나 색 바꾸기는 파일(`index.html`, `css/style.css`)을 직접 고쳐야 합니다.
- 강조색(주황)은 `css/style.css`의 `--accent: #FF6A2B;` 한 줄만 바꾸면 됩니다.
- 파일을 직접 고칠 때는 GitHub 저장소에서 파일을 열고 연필 아이콘으로 수정 → Commit 하면 됩니다.

## 문의 양식
"문의 보내기"를 누르면 방문자의 메일 앱이 열리고, 내용이 채워진 메일을 mrhongun@gmail.com 으로 보낼 수 있습니다.
메일 앱 없이 바로 받고 싶으면 Formspree(https://formspree.io, 무료 월 50건)를 연결합니다.
1. 받은 주소를 `<form ... id="contactForm"`에 `action="주소" method="POST"`로 넣습니다.
2. `js/main.js`의 문의 양식 부분을 지웁니다.

## 참고: Netlify를 쓰고 싶다면
Netlify에서도 GitHub 저장소를 연결하면 똑같이 동작합니다. 다만 무료 요금제는 한 달 크레딧이 정해져 있고, **저장할 때마다(배포 1회) 크레딧이 차감**됩니다. 자주 고칠 예정이면 위의 GitHub Pages가 더 편합니다.

# ViewLab — 개인 프로필 포트폴리오

프론트엔드 개발자 ViewLab의 소개, 기술 스택, GitHub 프로젝트, 연락처를 한 페이지에서 확인할 수 있는 반응형 포트폴리오입니다.

## 미리보기

![ViewLab 포트폴리오 스크린샷](./docs/portfolio-screenshot.png)

## 주요 기능

- 모바일 메뉴, 부드러운 섹션 이동, 스크롤 탑 버튼
- 다크 모드 전환 및 `localStorage` 저장
- GitHub API 프로젝트 카드: 로딩, 성공, 오류/재시도, 빈 상태
- GitHub 토픽 `lang:en` / `lang:zh` 기반 프로젝트 필터
- Formspree 실제 이메일 전송, 제출 중·성공·실패 상태
- 이름·이메일·메시지 필수값 검증과 이메일 형식 검증
- 모바일 우선 반응형 레이아웃

## 사용 기술

- React 18, Vite
- JavaScript ES6+
- CSS 변수, Grid, Flexbox, 반응형 미디어 쿼리
- GitHub REST API
- Vitest, Testing Library
- GitHub Actions, GitHub Pages

## 배포

GitHub Pages 예상 주소: <https://viewlab2022.github.io/codespaces-react/>

`main` 브랜치에 푸시하면 GitHub Actions가 테스트와 빌드를 실행하고 GitHub Pages로 배포합니다. GitHub 저장소의 **Settings → Pages → Build and deployment**에서 배포 소스를 **GitHub Actions**로 설정해야 합니다. 저장소가 공개된 뒤 Actions 배포가 성공하면 위 주소에서 이용할 수 있습니다.

Vite의 배포 경로는 GitHub Actions의 `GITHUB_REPOSITORY` 값에서 자동으로 결정됩니다. 로컬에서는 루트 경로로 실행됩니다.

### Formspree 설정

Formspree에서 폼을 만든 뒤 `https://formspree.io/f/...` 엔드포인트를 설정하세요.

- 로컬: `.env.example`을 `.env.local`로 복사한 뒤 `VITE_FORMSPREE_ENDPOINT`를 실제 엔드포인트로 바꿉니다.
- GitHub Pages: 저장소 **Settings → Secrets and variables → Actions → Variables**에 `VITE_FORMSPREE_ENDPOINT` 변수를 추가합니다. 값은 사이트 빌드 시 정적 파일에 포함되므로 비밀 토큰을 넣지 마세요. 엔드포인트를 설정하지 않으면 폼은 전송하지 않고 설정 안내를 표시합니다.

```bash
cp .env.example .env.local
```

## 로컬 실행

```bash
npm ci
npm start
```

테스트와 프로덕션 빌드:

```bash
npm test -- --run
npm run build
```

## 인터랙션 기준

- 스크롤 탑 버튼: 300px 이상 스크롤 시 표시
- 네비게이션 배경: 60px 이상 스크롤 시 변경
- 스크롤 등장 애니메이션: `IntersectionObserver` threshold `0.2`

프로젝트 언어 필터를 사용하려면 각 GitHub 저장소에 `lang:en` 또는 `lang:zh` 토픽을 추가하세요. 토픽이 없는 저장소는 전체 목록에만 표시됩니다.

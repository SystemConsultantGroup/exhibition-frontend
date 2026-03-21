이 프로젝트는 [Next.js](https://nextjs.org/)로 부트스트랩된 전시회 웹사이트 프론트엔드입니다.

## 시작하기

### 1. 환경 변수 설정

프로젝트를 실행하기 전에, 프로젝트 루트 디렉터리에 `.env.local`등의 환경변수 파일을 생성해야 합니다. 이 파일에는 API 서버의 기본 URL이 포함되어야 합니다.

```
NEXT_PUBLIC_API_BASE_URL=http://example.apiserv.er/
NODE_TLS_REJECT_UNAUTHORIZED=0
NEXT_PUBLIC_KAKAO_CLIENT_ID=
NEXT_PUBLIC_KAKAO_REDIRECT_URI=
NEXT_PUBLIC_LOCALHOST=localhost:3000
NEXT_PUBLIC_PRODUCTION=exhibition.scg.sh
```

`NODE_TLS_REJECT_UNAUTHORIZED=0`는 개발환경에서 필요합니다.

### 2. 개발 서버 실행

환경 변수 설정이 완료되면, 의존성을 설치하고 개발 서버를 실행합니다.

```bash
npm install
npm run dev
# 또는
yarn
yarn dev
# 또는
pnpm install
pnpm dev
# 또는
bun install
bun dev
```

브라우저에서 http://localhost:3000을 열어 결과를 확인하세요.

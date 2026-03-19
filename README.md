# 🌌 Cosmic Weather CLI

NASA 우주 데이터와 지구 날씨를 결합한 터미널 대시보드입니다.

하나의 명령으로 오늘의 천문 사진(APOD), 근지구 소행성 정보, 현재 날씨를 한눈에 확인할 수 있습니다.

## 기능

- **🔭 Astronomy Picture of the Day** — NASA APOD API에서 매일 업데이트되는 천문 사진 정보
- **☄️ Near-Earth Asteroids** — 오늘 지구에 접근하는 소행성 목록 (거리, 속도, 크기, 위험도)
- **🌍 Current Weather** — Open-Meteo API를 사용한 전 세계 도시별 현재 날씨
- **🎨 Beautiful Terminal UI** — 색상, 박스, 이모지를 활용한 대시보드 렌더링

## 설치

```bash
npm install
npm run build
```

## 사용법

```bash
# 기본 (서울 날씨)
node dist/index.js

# 도시 지정
node dist/index.js --city Tokyo
node dist/index.js --city "New York"
node dist/index.js --city London

# 개발 모드 (tsx)
npm run dev
```

## NASA API 키

기본적으로 `DEMO_KEY`를 사용합니다 (시간당 30회, 일 50회 제한).

더 많은 요청이 필요하면 [NASA API](https://api.nasa.gov/)에서 무료 키를 발급받아 설정하세요:

```bash
export NASA_API_KEY=your_api_key_here
```

## API 출처

| API | 설명 | 인증 |
|-----|------|------|
| [NASA APOD](https://api.nasa.gov/) | 오늘의 천문 사진 | API Key (DEMO_KEY 가능) |
| [NASA NeoWs](https://api.nasa.gov/) | 근지구 소행성 데이터 | API Key (DEMO_KEY 가능) |
| [Open-Meteo](https://open-meteo.com/) | 날씨 및 지오코딩 | 불필요 (무료) |

## 기술 스택

- **TypeScript** — 타입 안전한 코드
- **Node.js** — 런타임
- **Zero dependencies** — 외부 라이브러리 없이 네이티브 `fetch` 사용

## 라이선스

MIT

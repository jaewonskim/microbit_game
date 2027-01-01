# 마이크로비트 레트로 아케이드 코딩 키트 작업 정리

다른 환경이나 다음 세션에서도 바로 이어서 작업할 수 있도록 현재 하드웨어 정보, 프로젝트 구조, 진행 상태를 정리한 문서입니다.

## 1. 하드웨어 & 연결 정보

- **제품**: 아이씨뱅큐(ICBANQ) 마이크로비트 레트로 아케이드 게임 코딩 키트 (micro:bit V2 전용, ELECFREAKS Retro Arcade 계열)
- **보드**: BBC micro:bit **V2.21** (시리얼 번호 `9906360200052820ef9a3965bbf483f5000000006e052820`)
- **USB 식별자**: `VID_0D28&PID_0204`
  - 대용량 저장장치(`MICROBIT` 드라이브): `I:\` (Windows USBSTOR)
  - 시리얼 포트: `COM3`
  - WebUSB / CMSIS-DAP v2 (`WINUSB`): 정상 인식 (웹 MakeCode Arcade에서 바로 페어링·다운로드 가능)
- **개발 플랫폼**: Microsoft MakeCode Arcade (`https://arcade.makecode.com/`)
- **타깃 하드웨어**: `hw---n3` (Nordic nRF52833, micro:bit V2용)

## 2. 로컬 개발 환경

- OS: Windows
- Node.js: `v24.21.0`
- npm: `12.2.0`
- Python: `3.13.11`
- 작업 폴더: `E:\프로그램\마이크로비트_코딩키트`

## 3. 현재 프로젝트: `space-dodge` (우주 피하기)

폴더: `space-dodge/`

| 파일 | 설명 |
| --- | --- |
| `space-dodge/pxt.json` | MakeCode Arcade 프로젝트 설정 (`supportedTargets: ["arcade"]`, `preferredEditor: "tsprj"`) |
| `space-dodge/mkc.json` | MakeCode CLI(`mkc`) 빌드 설정 (`targetWebsite: https://arcade.makecode.com/`, `hw: "n3"`) |
| `space-dodge/main.ts` | 게임 소스 코드 (TypeScript) |

### 게임 규칙 및 조작
- **이동**: 방향키(조이스틱)
- **레이저 발사**: `A` 버튼
- **점수**:
  - 레이저로 운석 파괴: `+2`점 (불꽃 효과 + 효과음)
  - 별 획득: `+1`점 (하트 효과 + 효과음)
- **목숨**: 3개 (운석과 충돌 시 화면 흔들림 + 목숨 `-1`)
- **난이도**: 점수에 따라 운석 낙하 속도가 최대 `110`까지 증가
- **배경/사운드**: 별빛 스크롤 배경(`effects.starField`) 및 내장 효과음 사용

## 4. 빌드 및 배포 방법

### 방법 A: MakeCode CLI (`mkc` / `makecode`)로 빌드 (로컬)
```powershell
cd E:\프로그램\마이크로비트_코딩키트\space-dodge
npx --yes makecode build --hw n3
```
빌드가 끝나면 생성된 `.hex` 파일(보통 `built/arcade.hex` 등)을 **`MICROBIT` 드라이브(`I:\`)** 로 복사합니다.

### 방법 B: MakeCode Arcade 웹 에디터 사용 (CLI 네트워크/빌드 실패 시 가장 간단)
1. 브라우저에서 [arcade.makecode.com](https://arcade.makecode.com/) 접속
2. **새 프로젝트(New Project)** 생성 후 상단에서 **JavaScript** 탭으로 전환
3. `space-dodge/main.ts` 내용을 그대로 붙여넣기
4. 하단 **다운로드(Download)** 버튼 클릭 → 하드웨어 선택 시 **micro:bit V2** 선택 (또는 WebUSB 페어링 후 바로 다운로드)
5. 다운로드된 `.hex` 파일을 `MICROBIT` 드라이브(`I:\`)에 드래그 앤 드롭

## 5. 진행 상태

- [x] USB 연결 및 micro:bit V2.21 인식 확인 (`VID_0D28&PID_0204`, `COM3`, `I:\`)
- [x] `space-dodge` 프로젝트 파일 생성 (`pxt.json`, `mkc.json`, `main.ts`)
- [ ] `npx makecode build --hw n3` 빌드 완료 확인 (샌드박스 네트워크 차단으로 중단됨 — 외부 네트워크가 있는 터미널에서 실행 필요)
- [ ] `.hex` 파일을 `MICROBIT` 드라이브(`I:\`)에 복사 및 실기기 동작 확인

## 6. 다음 작업 아이디어

- 게임 시작 화면(타이틀) / 게임 오버 후 최고 점수 표시
- `B` 버튼 기능 추가(예: 잠시 무적/보호막, 폭탄, 대시 등)
- 보스 운석이나 스테이지 시스템 추가
- 다른 게임 추가 (뱀 게임, 벽돌 깨기, 점프 플랫포머, 미로 등)

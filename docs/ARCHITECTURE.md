# 시스템 아키텍처와 기술 선택

[기획서](PRD.md) · [데이터 모델](ERD.md) · [문제 해결 기록](TROUBLESHOOTING.md)

## 실행 구조

```mermaid
flowchart LR
  U[PC 및 모바일 브라우저] --> S[Next.js App Router]
  S --> R[Server Components]
  R --> A[Supabase Auth]
  R --> Q[계정별 데이터 조회]
  Q --> P[(PostgreSQL 및 RLS)]
  R --> C[Client Components]
  C --> D[거래 집계와 예산 계산]
  C -->|계정 저장| W[Server Actions]
  W --> A
  W --> P
  C <-->|데모 저장과 조회| L[(브라우저 저장소)]
  W -->|저장 후 경로 갱신| R
```

데모와 계정 모드는 같은 계산 함수와 화면을 사용한다. 두 모드는 저장 위치가 다르다. [환경 설정](../src/lib/supabase/config.ts)에서 URL과 공개 키가 모두 비어 있으면 데모를 선택한다. 일부만 있거나 형식이 잘못된 설정은 오류로 처리한다.

## 요청이 처리되는 순서

### 홈을 열 때

1. [대시보드 레이아웃](../src/app/%28dashboard%29/layout.tsx)이 현재 사용자를 확인한다. 계정 모드에서 인증되지 않으면 로그인으로 이동한다.
2. [Ledger](../src/components/transactions/ledger.tsx)가 한국 기준 오늘과 조회 월을 정한다. [계정별 캐시](../src/lib/ledger-queries.ts)는 거래와 예산·고정비·사용자 설정을 병렬 조회한다. 급여 계획은 해당 화면에서만 요청한다.
3. [가계부 API](../src/app/api/ledger/route.ts)는 서버에서 지정 계정을 검사하고 그 계정의 데이터만 반환한다. 응답에는 `private, no-store`를 적용한다. [거래 조회](../src/lib/supabase/transactions.ts)는 이번 달을 기준으로 겹치지 않는 6개월 구간을 최대 500행씩 읽는다. 저장 후 해당 거래만 관련 캐시에 반영하며 탭 복귀와 재연결 시 활성 쿼리를 재조회한다.
4. [LedgerView](../src/components/transactions/ledger-view.tsx)는 계정 데이터 또는 데모 저장소를 읽어 화면에 전달한다. [Dashboard](../src/components/dashboard/dashboard.tsx)는 월별 예산과 기본 예산의 우선순위를 적용한다.
5. [dashboardMetrics와 dailyWallet](../src/lib/dashboard.ts)이 일정 매칭, 남은 생활비, 오늘의 한도를 계산한다. [거래 입력창](../src/components/transactions/entry-form.tsx)은 입력 중인 거래로 목록을 가상 교체해 같은 함수로 미리보기를 만든다.

### 결제를 완료할 때

```mermaid
sequenceDiagram
  actor User as 사용자
  participant UI as 결제 확인창
  participant Action as changeTransaction
  participant DB as PostgreSQL
  User->>UI: 실제 금액과 결제일 확인
  UI->>Action: 음수 금액과 고정지출 ID 전달
  Action->>Action: 로그인과 날짜 및 금액 검증
  Action->>DB: 본인 일정과 이번 달 거래 조회
  DB-->>Action: 일정 및 기존 결제 내역
  alt 이미 연결됐거나 일정 변경
    Action-->>UI: 등록 중단 및 재확인 안내
  else 등록 가능
    Action->>DB: 지출 등록
    alt 동일한 결제 동시 등록
      DB-->>Action: 고유 제약 위반 23505
      Action-->>UI: 중복 등록 안내
    else 성공
      DB-->>Action: 거래 ID
      Action-->>UI: 경로 갱신 후 합계 재계산
    end
  end
```

[거래 저장](../src/app/%28dashboard%29/transactions/actions.ts)은 화면의 확인 이후에도 서버에서 입력과 소유자를 검사한다. 되돌리기는 사용자가 확인한 원래 거래의 ID, 고정비 ID, 금액, 날짜, 제목, 메모, 분류가 일치해야 삭제한다. 일반 수정 전체에 동일한 충돌 검사가 적용되지는 않는다.

## 기술을 선택한 이유와 제약

| 선택 | 원스냅에서 얻는 효과 | 감수하는 제약 |
| --- | --- | --- |
| Next.js 16 App Router와 React 19 | 최초 인증·조회는 서버, 숫자 키패드·필터·대화상자는 클라이언트에서 처리 | 저장 후 서버 데이터와 열린 화면을 함께 갱신해야 한다. |
| TypeScript와 공통 계산 함수 | 홈과 지출 미리보기에서 같은 거래 타입과 한도 계산을 공유 | 브라우저 저장값과 외부 입력은 실행 시점에도 검증해야 한다. |
| Supabase Auth와 PostgreSQL | 사용자 확인, 소유자별 RLS, 동시 등록 제한을 구현 | 사용자 ID 검증, 외부 인증 제공자 설정, 마이그레이션 순서를 관리해야 한다. |
| Tailwind CSS와 공통 UI | 여백, 테마, 터치 영역, 날짜 선택을 여러 화면에서 공유 | 좁은 화면과 모바일 키보드는 실제 화면 점검도 필요하다. |
| 브라우저 데모 | 운영 계정 없이 가상 거래로 사용자 흐름을 재현 | 브라우저 간 동기화가 없고 사이트 데이터 삭제 시 기록이 사라진다. |

## 인증과 데이터 경계

- [서버 인증](../src/lib/supabase/server.ts)은 Supabase에서 확인한 사용자 ID와 지정 계정 UID를 비교한다. RLS는 DB에서 각 사용자의 행 접근을 제한한다. 두 검사는 역할이 다르며 앱은 현재 단일 계정 운영을 전제로 한다.
- [자동 로그인 쿠키](../src/lib/supabase/session-cookies.ts)는 선택 시 최대 30일의 남은 기간을 적용한다. 선택하지 않으면 세션 쿠키를 사용한다. [Google 콜백](../src/app/auth/callback/route.ts)도 계정 UID를 확인한다. 제공자 활성화는 별도 운영 설정이다.
- [예산 조회](../src/lib/supabase/budgets.ts)는 예산 테이블이 없을 때 계정별 브라우저 저장을 유지한다. 일반 조회 오류에는 저장 실패를 알린다. 테마는 브라우저 설정이며 계정 간 동기화 대상에서 제외한다.

## 운영 경로와 남은 위험

[GitHub Actions](../.github/workflows/ci.yml)는 `main` 대상 PR과 `main` 푸시에서 읽기 권한으로 소스를 가져와 단위 테스트, 타입 검사, 데모 빌드를 수행한다. Playwright는 이 빌드를 로컬에서 실행해 두 화면 크기로 하루 지갑을 검증한다. 운영 비밀값을 전달하지 않는다.

`main` 푸시는 CI와 별도로 Vercel 운영 배포를 시작한다. 커밋별 배포 상태와 [서비스 진입 화면](https://wonsnap.vercel.app/)을 함께 확인한다. 병합 전 필수 검사 지정, 운영 오류 추적과 자동 복구는 후속 과제다.

| 상황 | 현재 동작 | 다음 검증 |
| --- | --- | --- |
| 다른 기기에서 저장 | 새로고침 후 다시 조회 | 두 브라우저에서 예산 및 계획 충돌 재현 |
| 처음 설정 도중 실패 | 새 일정 추가 후 예산을 별도로 저장한다. 앞 단계만 성공할 수 있다. | 중간 실패 후 재시도 시 일정 개수와 기존 급여 확인 |
| 거래량 증가 | 조회 기간을 제한하고 페이지별로 가져온 후 합산 | 가상 데이터로 월별 응답 시간과 전달 크기를 측정한 뒤 서버 집계 검토 |

[실행과 환경 설정](../README.md#supabase-연결) · [테스트 계획](TEST_PLAN.md)

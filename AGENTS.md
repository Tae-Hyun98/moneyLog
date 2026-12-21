<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# MoneyLog 개발 지침

## 1. 프로젝트 개요

- 개인 자산 및 월별 지출을 관리하는 반응형 가계부 웹 애플리케이션이다.
- 사용자가 이번 달에 얼마를 더 사용할 수 있는지 직관적으로 파악하는 것이 핵심이다.
- 정확성, 사용 편의성, 유지보수성을 우선한다.
- 사용자와의 대화 및 작업 결과 보고는 한국어로 작성한다.

## 2. 기술 스택

- Next.js 16 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- Recharts
- Lucide React
- Pretendard
- Node.js 24 / npm

기존 기술 스택과 프로젝트 구조를 최대한 유지한다.
불필요한 외부 라이브러리를 추가하지 않는다.

## 3. 프로젝트 구조

- src/app : 페이지 및 라우팅
- src/components : 기능별 컴포넌트
- src/components/ui : 공통 UI 컴포넌트
- src/lib : 공통 함수 및 비즈니스 로직
- src/types : 공통 타입 정의

기존 폴더 구조와 파일 명명 규칙을 따른다.
공통으로 사용하는 계산 로직은 별도로 분리한다.

## 4. 개발 원칙

- 작업 전 관련 코드를 먼저 확인한다.
- 기존 기능과 디자인을 존중한다.
- 요청받은 작업 범위에 집중한다.
- 관계없는 코드를 임의로 리팩터링하지 않는다.
- 중복 코드를 최소화하고 기존 컴포넌트를 재사용한다.
- TypeScript의 any 사용을 지양한다.
- Server Component를 기본으로 사용한다.
- 상호작용이 필요한 부분만 Client Component로 작성한다.
- 불필요한 상태 관리와 과도한 추상화를 피한다.
- 임시방편보다 근본적인 원인을 해결한다.

## 5. 가계부 금액 계산 규칙

- 모든 금액은 원(KRW) 단위의 정수로 관리한다.
- 수입은 양수, 지출은 음수로 저장한다.
- 지출 합계는 계산 시 양수로 변환하여 사용한다.
- 금액은 천 단위 구분 기호를 적용한다.
- 금액 계산과 화면 표시용 포맷을 분리한다.
- 날짜는 대한민국 시간대(Asia/Seoul)를 기준으로 한다.
- 거래일과 예산 적용 월은 공통 DatePicker로 선택한다. 날짜는 YYYY-MM-DD, 월은 YYYY-MM 형식으로 저장한다.
- 월별 집계는 해당 월의 첫날부터 마지막 날까지 적용한다.

### 주요 계산 공식

- 총수입 = 양수 거래의 합계
- 총지출 = 음수 거래 합계의 절댓값
- 순수입 = 총수입 - 총지출
- 남은 예산 = 월 예산 - 총지출
- 예산 사용률 = 총지출 / 월 예산 × 100
- 초과 지출 = 총지출 - 월 예산 (초과한 경우)

### 예산 관리

- 월 예산과 수입은 독립적으로 관리한다.
- 특정 월의 예산을 기본 예산보다 우선 적용한다.
- 특정 월의 예산을 해제하면 기본 예산을 적용한다.
- 예산 미설정과 예산 초과 상태를 구분한다.
- 0으로 나누는 계산을 방지한다.
- 모든 화면에서 동일한 계산 결과를 유지한다.

## 6. UI/UX 디자인 원칙

- 깔끔하고 직관적인 금융 서비스 디자인을 지향한다.
- 모바일과 데스크톱을 모두 지원한다.
- 기존 디자인의 일관성을 유지한다.
- 라이트 모드와 다크 모드를 모두 고려한다.
- 불필요한 장식과 과도한 애니메이션을 피한다.
- 금액과 주요 정보를 한눈에 확인할 수 있도록 한다.
- 큰 금액이나 긴 텍스트가 레이아웃을 깨뜨리지 않도록 한다.
- 로딩, 빈 데이터, 오류 상태를 고려한다.
- 색상만으로 정보를 구분하지 않는다.
- 기존 공통 UI와 디자인 변수를 우선 사용한다.

### 예산 사용률 색상

- 80% 미만 : 파란색
- 80% 이상 100% 미만 : 주황색
- 100% 이상 : 빨간색

## 7. 데이터 관리 및 보안

- 기존 사용자 데이터를 임의로 삭제하거나 초기화하지 않는다.
- 데이터 저장 구조 변경 시 기존 데이터 호환성을 고려한다.
- 개인정보와 금융 정보를 로그에 출력하지 않는다.
- API 키, 비밀번호, 인증 정보를 코드에 직접 작성하지 않는다.
- 실제 사용자 데이터와 테스트 데이터를 구분한다.
- 샘플 데이터를 실제 저장 데이터로 취급하지 않는다.
- 입력값과 금액의 유효성을 검증한다.
- 향후 데이터베이스 도입 시 사용자별 데이터 접근 권한을 검증한다.

## 8. 현재 구현 상태

- 데모는 브라우저에 거래를 저장하며 예시 거래 표시 여부를 선택할 수 있다.
- 데모 예산과 테마는 브라우저에 저장한다. 로그인 계정의 기본·월별 예산은 public.budgets에서 관리한다.
- 급여·고정비 계획은 데모에서 브라우저에, 로그인 시 public.monthly_plans에 계정당 한 건씩 저장한다. 실제 거래와 예산 집계에서 제외한다.
- 대시보드의 하루 사용 가능 금액과 월말 예상 지출에는 미등록 고정비도 반영한다. 같은 달의 거래명과 금액이 일치하는 지출을 한 건씩 연결한다. 선택적 결제일 day는 1~31일이며 해당 일자가 없는 달은 말일로 표시한다.
- 급여는 2026년 하반기 일반 직장인 보험료 기준으로 추정한다. 소득세와 지방소득세는 사용자 입력값을 사용하며 미입력과 0원을 구분한다.
- Supabase 연결 시 로컬 개발 환경에서 지정된 단일 계정으로만 로그인한다. 아이디와 비밀번호는 서버 환경 변수로 관리하고 Supabase 사용자 UID를 검증한다.
- 회원가입 및 확인 메일 재발송은 중단했다. Supabase URL과 공개 키가 둘 다 비어 있으면 계정 없이 데모로 실행한다.
- 예산 테이블 생성 전에는 계정별 브라우저 저장을 유지한다. 기존 계정의 로컬 예산은 사용자가 선택한 경우에만 빈 기간으로 가져온다. 데모와 계정 데이터를 섞지 않는다.
- 거래 등록·수정·삭제를 두 모드 모두 지원한다. 거래 테이블과 RLS 정책은 supabase/migrations에 있다.

관련 기능을 실제로 구현하면 이 문서와 README를 갱신한다.
구현되지 않은 기능을 완료된 기능처럼 안내하지 않는다.

## 9. 작업 효율 및 사용량 관리

- 요청과 관련된 파일부터 선택적으로 확인한다.
- 프로젝트 전체를 불필요하게 반복 탐색하지 않는다.
- 이미 확인한 내용은 변경된 경우에만 다시 확인한다.
- 단순한 작업에 과도한 계획을 작성하지 않는다.
- 불필요한 파일 재작성과 반복 수정을 피한다.
- 독립적인 작업은 효율적으로 처리한다.
- 단순한 작업에 여러 에이전트를 사용하지 않는다.
- 검증은 변경 범위와 위험도에 맞게 수행한다.
- 답변은 핵심 위주로 간결하게 작성한다.
- 사용량 절약을 이유로 정확성과 필수 검증을 생략하지 않는다.

## 10. 작업 완료 전 검증

- 코드 변경 후 npm run typecheck를 실행한다.
- 빌드에 영향을 주는 변경은 npm run build로 검증한다.
- 금액 계산 변경 시 다음 상황을 확인한다.
  - 거래가 없는 경우
  - 수입만 있는 경우
  - 지출만 있는 경우
  - 예산 미설정
  - 예산 초과
  - 월 변경 및 연도 변경
- UI 변경 시 모바일과 데스크톱 화면을 확인한다.
- 기존 기능에 문제가 발생하지 않았는지 확인한다.
- 검증하지 못한 항목은 명확하게 보고한다.

## 11. Git 및 파일 관리

- 사용자가 작성한 기존 변경 사항을 보존한다.
- 요청 없이 커밋, 푸시, 배포하지 않는다.
- 불필요한 파일을 생성하지 않는다.
- 임시 작업 파일은 작업 완료 후 정리한다.
- 환경 변수 및 민감한 정보를 Git에 포함하지 않는다.

## 12. 작업 결과 보고

작업 완료 후 다음 항목을 간결하게 보고한다.

- 변경한 내용
- 주요 변경 파일
- 검증 결과
- 남은 문제 및 주의사항

사용자가 요청하지 않은 긴 코드 설명은 생략한다.

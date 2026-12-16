# MoneyLog

개인 가계부 UI 미리보기입니다. Node.js 24와 npm을 기준으로 구성했습니다.

## 실행

VS Code에서 이 폴더를 열고 터미널에서 실행합니다.

```powershell
npm.cmd ci
npm.cmd run dev
```

처음 의존성을 설치할 때만 ci가 필요합니다. [대시보드](http://localhost:3000/)에서 시작합니다. 포트가 사용 중이면 터미널에 표시된 주소를 사용하세요.

## 화면과 코드

| 주소                 | src/app 아래 경로                           |
| -------------------- | ------------------------------------------- |
| /login               | (auth)/login/page.tsx                       |
| /signup              | (auth)/signup/page.tsx                      |
| /                    | (dashboard)/page.tsx                        |
| /dashborad           | (dashboard)/dashborad/page.tsx              |
| /dashboard           | (dashboard)/dashboard/page.tsx              |
| /transactions        | (dashboard)/transactions/page.tsx           |
| /transactions/new    | (dashboard)/transactions/new/page.tsx       |
| /transactions/1/edit | (dashboard)/transactions/[id]/edit/page.tsx |
| /statistics          | (dashboard)/statistics/page.tsx             |
| /settings            | (dashboard)/settings/page.tsx               |

- src/components/layout 관리 항목은 공통 메뉴, 브랜드, 화면 제목, 테마 전환입니다.
- src/components/ui에는 shadcn/ui 구조에 맞춰 작성한 Card와 Input이 있습니다.
- src/app/globals.css에서 두 테마의 색상을 관리합니다.
- src/types/transaction.ts에서 거래 타입을 정의합니다.
- src/lib/demo.ts에는 이번 달 예시 거래와 이전 5개월 지출 합계가 있습니다. 순수입은 수입에서 지출을 뺀 금액이고, 남은 예산은 월 예산에서 지출을 뺀 금액입니다.
- 대시보드와 설정에서 기본 예산과 특정 월 예산을 관리합니다. 특정 월 예산을 우선 적용하며, 해제하면 기본 예산으로 돌아갑니다. 예산은 이 브라우저의 localStorage에만 저장됩니다.

테마는 브라우저에 저장됩니다. 거래 검색과 필터는 예시 데이터에만 적용됩니다. 로그인, 회원가입, 거래 저장은 비활성 상태입니다. Supabase 연결이나 환경변수 설정은 필요하지 않습니다.

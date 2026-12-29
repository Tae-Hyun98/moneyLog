# 원스냅 데이터 모델

[아키텍처](ARCHITECTURE.md) · [마이그레이션 목록](../README.md#1-전용-사용자와-거래-테이블-준비)

저장소의 SQL 5개를 순서대로 적용한 상태를 기준으로 한다. 운영 DB의 최신 스키마를 직접 조회한 결과는 아니다.

```mermaid
erDiagram
  AUTH_USERS ||--o{ TRANSACTIONS : owns
  AUTH_USERS ||--o{ BUDGETS : sets
  AUTH_USERS ||--o| MONTHLY_PLANS : keeps

  AUTH_USERS {
    uuid id PK
  }
  TRANSACTIONS {
    uuid id PK
    uuid user_id FK
    date date
    text title
    bigint amount
    text category
    text memo
    timestamptz created_at
    uuid fixed_expense_id "nullable"
  }
  BUDGETS {
    uuid user_id PK, FK
    text period PK
    bigint amount
  }
  MONTHLY_PLANS {
    uuid user_id PK, FK
    uuid revision
    bigint gross
    bigint exempt
    bigint income_tax "nullable"
    bigint local_tax "nullable"
    bigint other
    jsonb expenses
  }
```

`AUTH_USERS`는 Supabase의 `auth.users`를 가리킨다. 나머지 세 테이블은 `public`에 있다. 세 테이블의 사용자 외래 키에는 모두 사용자 삭제 시 연쇄 삭제가 설정돼 있다. 하루 한도와 표시 이름은 Auth 사용자 메타데이터에 저장한다.

## 테이블별 제약과 변경 방식

| 테이블 | 한 행의 의미 | 주요 규칙 |
| --- | --- | --- |
| [transactions](../supabase/migrations/202612190001_transactions.sql) | 한 번의 실제 수입 또는 지출 | 0원을 제외한 절댓값 최대 999,999,999,999원. 거래명 1~100자, 메모 최대 500자. 미래 날짜 제한은 앱과 서버에서 검사한다. |
| [budgets](../supabase/migrations/202612190002_budgets.sql) | 한 사용자의 기본 또는 특정 월 예산 | `(user_id, period)` 조합이 기본 키다. `default` 또는 `YYYY-MM`을 사용한다. 미설정은 행이 없는 상태다. |
| [monthly_plans](../supabase/migrations/202612210001_monthly_plans.sql) | 사용자의 최신 급여와 지출 계획 | 사용자당 최대 한 행이다. 급여 이력 테이블은 없다. 두 세금 필드의 NULL은 미입력이고 0은 공제 없음이다. |

### 일정과 거래의 연결

아래는 설명용 가상 데이터다. `monthly_plans.expenses`에는 최대 100개 항목을 담는다.

```json
[
  {"id":"00000000-0000-4000-8000-000000000001","title":"통신비","amount":-40000,"day":25},
  {"id":"00000000-0000-4000-8000-000000000002","title":"선물","amount":-50000,"month":"2026-12"}
]
```

- `month`가 없으면 매월 반복한다. `day`가 없으면 결제일 미정이다. 상세 항목의 값과 ID 중복 여부는 [계획 검증 함수](../src/lib/monthly-plan.ts)에서도 검사한다.
- 결제 시 `transactions.fixed_expense_id`에 항목의 UUID를 넣는다. JSON 내부 항목과의 논리적 연결이므로 ERD에 외래 키를 그리지 않았다. 일정이 삭제돼도 거래의 연결 ID는 남는다.
- [최종 마이그레이션](../supabase/migrations/202612210003_fixed_expense_ids.sql)은 본인 계획에 존재하는 ID로만 결제 거래를 추가하도록 INSERT 정책을 둔다. ID가 있으면 금액은 음수여야 한다.
- 같은 사용자·거래 월·고정지출 ID 조합을 부분 고유 인덱스가 한 건으로 제한한다. ID가 없는 일반 지출에는 이 제약을 적용하지 않는다. 월이 바뀌면 같은 일정을 다시 결제할 수 있다.

### 기존 데이터 호환

[이전 방식](../supabase/migrations/202612210002_fixed_payment_guard.sql)은 제목과 시스템 메모를 인덱스에 사용했다. 이관 SQL은 기존 일정에 ID를 부여하고 소유자, 제목, 자동 메모가 일치하는 거래만 연결한 뒤 해당 메모를 비운다. 마지막에 이전 인덱스를 제거한다.

화면 계산 시 직접 연결된 ID를 우선한다. 연결되지 않은 일정은 같은 달의 제목·금액이 일치하는 일반 지출을 한 건씩 사용한다. 우연히 조건이 맞을 가능성이 있으므로 이 방식으로 매칭한 거래는 결제 되돌리기 대상에서 제외한다.

## 동시 변경과 접근 제어

| 대상 | 보호 방식 | 한계 |
| --- | --- | --- |
| 세 테이블 | RLS에서 현재 사용자 ID와 행 소유자 비교 | 공개 가입을 열기 전 두 테스트 계정으로 별도 통합 검증 필요 |
| 예산 | [저장](../src/app/%28dashboard%29/budget-actions.ts) 시 이전 금액까지 비교. 신규 행은 기본 키 충돌 검사 | 같은 값으로 돌아온 중간 변경은 감지하지 못한다. |
| 급여·일정 | [저장](../src/app/%28dashboard%29/plan/actions.ts) 시 이전 revision 일치 여부 확인 후 새 UUID 발급 | 항목이 달라도 같은 계획을 동시에 편집하면 재확인이 필요하다. |
| 결제 | 서버의 등록 전 확인과 DB 고유 인덱스 병행 | 서로 다른 ID로 등록된 유사 일정은 별도 일정이다. |

현재 구조는 급여와 일정 전체를 한 번에 저장하기 쉽다. 일정별 변경 이력이나 월별 급여 이력이 필요해지면 별도 테이블과 기간별 보존 정책을 검토한다.

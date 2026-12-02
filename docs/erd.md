# CuBid 데이터베이스 설계

## 1. 설계 개요

- 관계형 데이터베이스 기반 데이터 관리
- 사용자, 기업, 역량 및 협업 요청 데이터 분리
- MVP 단계에서는 SQLite 사용
- better-sqlite3를 통한 데이터베이스 연결 및 관리
- 외래 키 제약조건을 통한 데이터 무결성 확보
- 트랜잭션을 통한 데이터 일관성 유지
- 추후 서비스 확장 시 PostgreSQL 등으로 전환 가능

## 2. 데이터베이스 환경

| 항목 | 내용 |
| --- | --- |
| DBMS | SQLite |
| Database Driver | better-sqlite3 |
| 데이터베이스 경로 | backend/data/cubid.db |
| Journal Mode | WAL |
| Foreign Keys | ON |
| 날짜 및 시간 | UTC |
| 초기화 방식 | 서버 실행 시 자동 초기화 |
| 초기 데이터 | 역량 분류 20개 자동 등록 |

데이터베이스 경로는 환경 변수 DATABASE_PATH를 통해 관리합니다.

실제 데이터베이스 파일은 Git 버전 관리 대상에서 제외합니다.

## 3. ERD

```mermaid
erDiagram
    USERS ||--o| COMPANIES : owns
    COMPANIES ||--o{ COMPANY_SKILLS : has
    SKILLS ||--o{ COMPANY_SKILLS : includes
    COMPANIES ||--o{ COLLABORATION_REQUESTS : sends
    COMPANIES ||--o{ COLLABORATION_REQUESTS : receives

    USERS {
        int id PK
        string email UK
        string password_hash
        datetime created_at
        datetime updated_at
    }

    COMPANIES {
        int id PK
        int user_id FK, UK
        string name
        string industry
        text description
        string collaboration_field
        string company_size
        string location
        string logo_url
        string website_url
        datetime created_at
        datetime updated_at
    }

    SKILLS {
        int id PK
        string name UK
        datetime created_at
    }

    COMPANY_SKILLS {
        int id PK
        int company_id FK
        int skill_id FK
        string type
    }

    COLLABORATION_REQUESTS {
        int id PK
        int sender_id FK
        int receiver_id FK
        text message
        string status
        datetime created_at
        datetime updated_at
    }
```

## 4. 테이블 명세

### 4-1. users

사용자 계정 및 인증 정보 관리

| Column | Type | Constraint | Description |
| --- | --- | --- | --- |
| id | INTEGER | PK, AUTOINCREMENT | 사용자 ID |
| email | TEXT | UNIQUE, NOT NULL, COLLATE NOCASE | 이메일 |
| password_hash | TEXT | NOT NULL | 해시 처리된 비밀번호 |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 생성 일시 |
| updated_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 수정 일시 |

주요 설계 사항

- 이메일을 사용자 식별 및 로그인에 사용
- 이메일 대소문자를 구분하지 않고 중복 검사
- 비밀번호는 bcryptjs를 사용하여 해시 처리
- 평문 비밀번호는 데이터베이스에 저장하지 않음

### 4-2. companies

기업 프로필 정보 관리

| Column | Type | Constraint | Description |
| --- | --- | --- | --- |
| id | INTEGER | PK, AUTOINCREMENT | 기업 ID |
| user_id | INTEGER | FK, UNIQUE, NOT NULL | 사용자 ID |
| name | TEXT | NOT NULL | 기업명 |
| industry | TEXT | NOT NULL | 산업 분야 |
| description | TEXT | NOT NULL | 기업 소개 |
| collaboration_field | TEXT | NULL | 희망 협업 분야 |
| company_size | TEXT | NULL | 기업 규모 |
| location | TEXT | NULL | 기업 소재지 |
| logo_url | TEXT | NULL | 기업 로고 URL |
| website_url | TEXT | NULL | 홈페이지 URL |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 생성 일시 |
| updated_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 수정 일시 |

외래 키

- user_id → users.id
- ON DELETE CASCADE

주요 설계 사항

- 사용자 계정당 최대 하나의 기업 프로필 등록 가능
- 기업명, 산업 분야, 기업 소개는 필수 입력 항목
- 나머지 기업 정보는 선택 입력 항목
- 기업 프로필 수정 시 updated_at 갱신
- 보유 역량 및 필요 역량은 company_skills에서 별도로 관리

### 4-3. skills

기업 역량의 공통 분류 관리

| Column | Type | Constraint | Description |
| --- | --- | --- | --- |
| id | INTEGER | PK, AUTOINCREMENT | 역량 ID |
| name | TEXT | UNIQUE, NOT NULL | 역량명 |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 생성 일시 |

주요 설계 사항

- 모든 기업이 공통 역량 분류를 사용
- 동일한 역량명 중복 등록 제한
- 서버 실행 시 초기 역량 데이터 자동 등록
- INSERT OR IGNORE를 통해 초기 데이터 중복 등록 방지

### 4-4. company_skills

기업의 보유 역량 및 필요 역량 관리

| Column | Type | Constraint | Description |
| --- | --- | --- | --- |
| id | INTEGER | PK, AUTOINCREMENT | 기업 역량 ID |
| company_id | INTEGER | FK, NOT NULL | 기업 ID |
| skill_id | INTEGER | FK, NOT NULL | 역량 ID |
| type | TEXT | NOT NULL, CHECK | 역량 유형 |

외래 키

- company_id → companies.id
- company_id: ON DELETE CASCADE
- skill_id → skills.id

제약조건

```sql
CHECK (type IN ('OFFERED', 'REQUIRED'))

UNIQUE (company_id, skill_id, type)
```

주요 설계 사항

- 기업과 역량 간 다대다 관계를 연결 테이블로 관리
- 보유 역량과 필요 역량을 type으로 구분
- 동일 기업의 동일 유형 역량 중복 등록 제한
- 동일한 역량을 보유 역량과 필요 역량으로 각각 등록 가능
- 기업 프로필 등록 및 수정 시 트랜잭션 적용

### 4-5. collaboration_requests

기업 간 협업 요청 및 매칭 상태 관리

| Column | Type | Constraint | Description |
| --- | --- | --- | --- |
| id | INTEGER | PK, AUTOINCREMENT | 협업 요청 ID |
| sender_id | INTEGER | FK, NOT NULL | 요청 기업 ID |
| receiver_id | INTEGER | FK, NOT NULL | 수신 기업 ID |
| message | TEXT | NULL | 협업 요청 메시지 |
| status | TEXT | NOT NULL, DEFAULT PENDING, CHECK | 요청 상태 |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 요청 생성 일시 |
| updated_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 상태 변경 일시 |

외래 키

- sender_id → companies.id
- receiver_id → companies.id
- 두 외래 키 모두 ON DELETE CASCADE 적용

제약조건

```sql
CHECK (
    status IN ('PENDING', 'ACCEPTED', 'REJECTED')
)

CHECK (sender_id != receiver_id)
```

주요 설계 사항

- 협업 요청 생성 시 기본 상태는 PENDING
- 본인 기업에 대한 협업 요청 제한
- 협업 요청 메시지는 선택 입력 항목
- 메시지 최대 1000자 제한은 애플리케이션에서 처리
- 협업 요청 상태 변경 시 updated_at 갱신
- 동일 기업 간 활성 협업 요청 중복 생성 제한
- 협업 요청 생성 및 상태 변경 시 트랜잭션 적용

## 5. 데이터 관계

| 관계 | 유형 | 설명 |
| --- | --- | --- |
| users - companies | 1 : 0..1 | 사용자당 최대 하나의 기업 |
| companies - company_skills | 1 : N | 기업의 보유 및 필요 역량 |
| skills - company_skills | 1 : N | 공통 역량 분류 참조 |
| companies - skills | N : M | company_skills를 통한 연결 |
| companies - collaboration_requests | 1 : N | 발신 협업 요청 |
| companies - collaboration_requests | 1 : N | 수신 협업 요청 |

## 6. 역량 분류

### 6-1. 역량 유형

| Type | Description |
| --- | --- |
| OFFERED | 기업이 보유한 역량 |
| REQUIRED | 기업이 필요로 하는 역량 |

### 6-2. 초기 역량 데이터

신규 데이터베이스 초기화 시 다음 순서로 역량을 등록합니다.

| ID | Name |
| --- | --- |
| 1 | 소프트웨어 개발 |
| 2 | 웹 개발 |
| 3 | 앱 개발 |
| 4 | UI/UX 디자인 |
| 5 | 마케팅 |
| 6 | 브랜딩 |
| 7 | 데이터 분석 |
| 8 | 제조 및 생산 |
| 9 | 물류 및 유통 |
| 10 | 영업 |
| 11 | 연구개발 |
| 12 | 콘텐츠 제작 |
| 13 | 영상 제작 |
| 14 | 사업 기획 |
| 15 | 제품 디자인 |
| 16 | 재무 및 회계 |
| 17 | 해외 진출 |
| 18 | 고객 관리 |
| 19 | 클라우드 및 인프라 |
| 20 | 정보 보안 |

위 ID는 신규 데이터베이스의 초기 등록 순서를 기준으로 합니다.

실제 역량 ID는 GET /api/skills API의 응답을 기준으로 사용합니다.

## 7. 협업 요청 상태

| Status | Description |
| --- | --- |
| PENDING | 상대 기업 응답 대기 |
| ACCEPTED | 협업 요청 수락 및 매칭 성사 |
| REJECTED | 협업 요청 거절 |

### 7-1. 상태 변경 흐름

```mermaid
stateDiagram-v2
    [*] --> PENDING : 협업 요청 생성

    PENDING --> ACCEPTED : 수신 기업 수락
    PENDING --> REJECTED : 수신 기업 거절

    ACCEPTED --> [*]
    REJECTED --> [*]
```

### 7-2. 상태 변경 규칙

- PENDING 상태에서만 수락 또는 거절 가능
- ACCEPTED 및 REJECTED 상태의 요청은 변경 불가
- 협업 요청을 받은 기업만 상태 변경 가능
- 거절 이후 재요청 시 기존 요청을 수정하지 않고 새로운 요청 생성
- 수락된 기업에 대한 추가 협업 요청 제한

## 8. 데이터베이스 인덱스

### 8-1. 일반 인덱스

| Table | Column | Purpose |
| --- | --- | --- |
| companies | industry | 산업 분야 필터링 |
| company_skills | skill_id, type | 역량 기반 기업 검색 |
| collaboration_requests | sender_id | 발신 요청 조회 |
| collaboration_requests | receiver_id | 수신 요청 조회 |

### 8-2. 활성 협업 요청 중복 방지

동일한 두 기업 사이에 PENDING 또는 ACCEPTED 상태의
협업 요청이 중복 생성되지 않도록 부분 UNIQUE 인덱스를 적용합니다.

```sql
CREATE UNIQUE INDEX IF NOT EXISTS
    idx_unique_active_request
ON collaboration_requests (
    MIN(sender_id, receiver_id),
    MAX(sender_id, receiver_id)
)
WHERE status IN ('PENDING', 'ACCEPTED');
```

위 SQL은 인덱스의 동작을 설명하기 위한 예시입니다.

MIN과 MAX를 사용하여 발신 기업과 수신 기업의 방향이
서로 달라도 동일한 기업 조합으로 처리합니다.

| 기존 요청 | 신규 요청 | 결과 |
| --- | --- | --- |
| A → B (PENDING) | A → B | 차단 |
| A → B (PENDING) | B → A | 차단 |
| A → B (ACCEPTED) | A → B | 차단 |
| A → B (ACCEPTED) | B → A | 차단 |
| A → B (REJECTED) | A → B | 허용 |
| A → B (REJECTED) | B → A | 허용 |

애플리케이션의 중복 검사와 데이터베이스 제약조건을
함께 적용하여 데이터 무결성을 확보합니다.

## 9. 데이터 무결성 규칙

### 9-1. 데이터베이스 수준

- 사용자 이메일 중복 제한
- 사용자당 하나의 기업 프로필 등록 제한
- 외래 키를 통한 참조 무결성 유지
- 동일 기업의 동일 유형 역량 중복 등록 제한
- 허용된 역량 유형만 저장 가능
- 허용된 협업 요청 상태만 저장 가능
- 본인 기업에 대한 협업 요청 제한
- 동일 기업 간 활성 협업 요청 중복 생성 제한

### 9-2. 애플리케이션 수준

- 기업 프로필 필수 입력값 검사
- 보유 역량과 필요 역량 각각 1개 이상 등록
- 보유 역량과 필요 역량 각각 최대 20개 등록
- 존재하는 역량 ID만 등록 가능
- 기업 프로필 소유자만 수정 가능
- 협업 요청 수신 기업만 상태 변경 가능
- PENDING 상태의 요청만 수락 또는 거절 가능
- 거절된 요청에 대한 새로운 협업 요청 허용
- 비밀번호 해시 처리
- Zod 기반 입력값 유효성 검사

## 10. 트랜잭션 관리

다음 작업에 데이터베이스 트랜잭션을 적용합니다.

| 작업 | 적용 목적 |
| --- | --- |
| 초기 역량 데이터 등록 | 초기 데이터 일관성 유지 |
| 기업 프로필 생성 | 기업 정보 및 역량 정보 동시 등록 |
| 기업 프로필 수정 | 기업 정보 및 역량 정보 일관성 유지 |
| 협업 요청 생성 | 중복 검사 및 요청 생성의 원자성 확보 |
| 협업 요청 상태 변경 | 권한 및 상태 검사와 변경의 일관성 유지 |

기업 프로필 생성 및 수정, 협업 요청 생성 및 상태 변경에는
IMMEDIATE 트랜잭션을 사용합니다.

트랜잭션 처리 중 오류가 발생하면 해당 작업을 롤백하여
일부 데이터만 저장되는 상황을 방지합니다.

## 11. 매칭 데이터 관리

별도의 매칭 테이블을 생성하지 않고,
collaboration_requests 테이블에서 ACCEPTED 상태인 데이터를
조회하여 매칭 내역으로 활용합니다.

### 매칭 조회 조건

```sql
SELECT *
FROM collaboration_requests
WHERE status = 'ACCEPTED'
  AND (sender_id = ? OR receiver_id = ?)
ORDER BY updated_at DESC, id DESC;
```

### 매칭 데이터 구성

| Field | Description |
| --- | --- |
| id | 수락된 협업 요청 ID |
| company | 상대 기업 프로필 |
| matchedAt | 협업 요청 수락 시 갱신된 updated_at |

### 설계 특징

- 협업 요청과 매칭 데이터의 중복 저장 방지
- 협업 요청 수락 즉시 매칭 내역 조회 가능
- 발신 기업과 수신 기업 모두 매칭 내역 조회 가능
- 별도의 매칭 테이블 관리 없이 MVP 구현 가능

## 12. 데이터베이스 초기화

서버 실행 시 다음 순서로 데이터베이스를 초기화합니다.

1. 환경 변수 검증
2. 데이터베이스 저장 경로 확인
3. SQLite 데이터베이스 연결
4. WAL 모드 및 외래 키 활성화
5. 테이블 및 인덱스 생성
6. 초기 역량 데이터 등록
7. API 서버 실행

테이블 생성에는 CREATE TABLE IF NOT EXISTS를 사용하고,
초기 역량 등록에는 INSERT OR IGNORE를 사용합니다.

기존 데이터베이스가 존재하는 경우 기존 데이터를 유지합니다.

현재 MVP에서는 별도의 데이터베이스 마이그레이션 도구를
사용하지 않으므로 추후 스키마 변경 시 마이그레이션 관리가 필요합니다.

## 13. 보안 및 데이터 관리

- 비밀번호는 해시 형태로 저장
- SQL 쿼리 파라미터 바인딩 적용
- 인증 정보를 기반으로 사용자 및 기업 식별
- 실제 환경 변수 파일 Git 관리 제외
- SQLite 데이터베이스 파일 Git 관리 제외
- SQLite WAL 및 SHM 파일 Git 관리 제외
- 환경 변수 예시 파일(.env.example) 제공

## 14. 확장 계획

MVP 구현 완료 후 필요에 따라 다음 테이블을 추가할 수 있습니다.

| Table | Description |
| --- | --- |
| favorites | 관심 기업 관리 |
| messages | 기업 간 채팅 관리 |
| meetings | 기업 간 미팅 일정 관리 |
| notifications | 알림 관리 |

서비스 규모 확대 시 다음 사항을 고려합니다.

- PostgreSQL 등 서버 기반 데이터베이스 전환
- 데이터베이스 마이그레이션 도구 도입
- 데이터베이스 백업 및 복구 정책 수립
- 검색 및 추천 기능의 쿼리 최적화
- 대규모 데이터 조회 성능 개선
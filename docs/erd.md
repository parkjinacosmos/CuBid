# CuBid 데이터베이스 설계

## 1. 설계 개요

- 관계형 데이터베이스 기반 데이터 관리
- 사용자, 기업, 역량 및 협업 요청 데이터 분리
- MVP 단계에서는 SQLite 사용
- 추후 서비스 확장 시 PostgreSQL 등으로 전환 가능

## 2. ERD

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
        int user_id FK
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

## 3. 테이블 명세

### 3-1. users

사용자 계정 및 인증 정보 관리

| Column | Type | Constraint | Description |
| --- | --- | --- | --- |
| id | INTEGER | PK | 사용자 ID |
| email | TEXT | UNIQUE, NOT NULL | 이메일 |
| password_hash | TEXT | NOT NULL | 해시 처리된 비밀번호 |
| created_at | DATETIME | NOT NULL | 생성 일시 |
| updated_at | DATETIME | NOT NULL | 수정 일시 |

### 3-2. companies

기업 프로필 정보 관리

| Column | Type | Constraint | Description |
| --- | --- | --- | --- |
| id | INTEGER | PK | 기업 ID |
| user_id | INTEGER | FK, UNIQUE, NOT NULL | 사용자 ID |
| name | TEXT | NOT NULL | 기업명 |
| industry | TEXT | NOT NULL | 산업 분야 |
| description | TEXT | NOT NULL | 기업 소개 |
| collaboration_field | TEXT | NULL | 희망 협업 분야 |
| company_size | TEXT | NULL | 기업 규모 |
| location | TEXT | NULL | 기업 소재지 |
| logo_url | TEXT | NULL | 기업 로고 URL |
| website_url | TEXT | NULL | 홈페이지 URL |
| created_at | DATETIME | NOT NULL | 생성 일시 |
| updated_at | DATETIME | NOT NULL | 수정 일시 |

### 3-3. skills

기업 역량의 공통 분류 관리

| Column | Type | Constraint | Description |
| --- | --- | --- | --- |
| id | INTEGER | PK | 역량 ID |
| name | TEXT | UNIQUE, NOT NULL | 역량명 |
| created_at | DATETIME | NOT NULL | 생성 일시 |

### 3-4. company_skills

기업의 보유 역량 및 필요 역량 관리

| Column | Type | Constraint | Description |
| --- | --- | --- | --- |
| id | INTEGER | PK | 기업 역량 ID |
| company_id | INTEGER | FK, NOT NULL | 기업 ID |
| skill_id | INTEGER | FK, NOT NULL | 역량 ID |
| type | TEXT | NOT NULL | OFFERED 또는 REQUIRED |

### 3-5. collaboration_requests

기업 간 협업 요청 및 매칭 상태 관리

| Column | Type | Constraint | Description |
| --- | --- | --- | --- |
| id | INTEGER | PK | 협업 요청 ID |
| sender_id | INTEGER | FK, NOT NULL | 요청 기업 ID |
| receiver_id | INTEGER | FK, NOT NULL | 수신 기업 ID |
| message | TEXT | NULL | 협업 요청 메시지 |
| status | TEXT | NOT NULL | 요청 상태 |
| created_at | DATETIME | NOT NULL | 요청 생성 일시 |
| updated_at | DATETIME | NOT NULL | 상태 변경 일시 |

## 4. 데이터 관계

| 관계 | 유형 |
| --- | --- |
| users - companies | 1 : 0..1 |
| companies - company_skills | 1 : N |
| skills - company_skills | 1 : N |
| companies - collaboration_requests | 1 : N |

## 5. 역량 분류

| Type | Description |
| --- | --- |
| OFFERED | 기업이 보유한 역량 |
| REQUIRED | 기업이 필요로 하는 역량 |

역량 분류 예시:

- 소프트웨어 개발
- 웹 및 앱 개발
- UI/UX 디자인
- 마케팅
- 브랜딩
- 데이터 분석
- 제조 및 생산
- 물류 및 유통
- 영업
- 연구개발

## 6. 협업 요청 상태

| Status | Description |
| --- | --- |
| PENDING | 상대 기업 응답 대기 |
| ACCEPTED | 협업 요청 수락 |
| REJECTED | 협업 요청 거절 |

## 7. 데이터 무결성 규칙

- 하나의 사용자 계정은 최대 하나의 기업 프로필을 등록할 수 있음
- 사용자 이메일은 중복될 수 없음
- 동일 기업의 동일 유형 역량 중복 등록 제한
- 기업 프로필 등록 시 보유 역량과 필요 역량을 각각 하나 이상 등록
- 본인 기업에 대한 협업 요청 제한
- 동일 기업 간 대기 중이거나 수락된 협업 요청 중복 생성 제한
- 중복 요청 제한은 발신 및 수신 방향을 모두 고려
- 거절된 요청은 추후 새로운 협업 요청 생성 가능
- PENDING 상태의 요청만 수락 또는 거절 가능
- 협업 요청의 수신 기업만 요청 상태 변경 가능
- 기업 프로필은 해당 기업 소유자만 수정 가능
- 비밀번호는 평문이 아닌 해시 형태로 저장

## 8. 매칭 데이터 관리

별도의 매칭 테이블을 생성하지 않고,
collaboration_requests 테이블에서 ACCEPTED 상태인 데이터를
조회하여 매칭 내역으로 활용합니다.

## 9. 확장 계획

MVP 구현 완료 후 필요에 따라 다음 테이블을 추가할 수 있습니다.

- favorites: 관심 기업 관리
- messages: 기업 간 채팅 관리
- meetings: 기업 간 미팅 일정 관리
- notifications: 알림 관리
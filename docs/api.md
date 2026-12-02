# CuBid API 명세서

## 1. API 개요

| 항목 | 내용 |
| --- | --- |
| API 방식 | REST API |
| Base URL | http://localhost:3000/api |
| 데이터 형식 | JSON |
| 인증 방식 | JWT Bearer Token |
| HTTP 통신 | GET, POST, PATCH |
| 백엔드 | Node.js, Express, TypeScript |
| 데이터베이스 | SQLite |

## 2. 공통 요청 및 응답

### 인증 헤더

인증이 필요한 API는 다음 헤더를 포함합니다.

```http
Authorization: Bearer <access_token>
```

JSON 요청 본문을 전송하는 경우 다음 헤더를 포함합니다.

```http
Content-Type: application/json
```

### 성공 응답

```json
{
  "success": true,
  "data": {},
  "message": "요청이 성공적으로 처리되었습니다."
}
```

data는 API에 따라 객체 또는 배열로 반환됩니다.

### 실패 응답

```json
{
  "success": false,
  "data": null,
  "message": "요청 처리 중 오류가 발생했습니다."
}
```

서버 상태 확인 API(/health)는 기존 초기 설정 응답 형식을 유지합니다.

### 날짜 형식

데이터베이스의 날짜 및 시간은 SQLite CURRENT_TIMESTAMP를
기준으로 저장하며 UTC 날짜 문자열로 반환합니다.

예시: 2026-12-02 12:00:00

프론트엔드에서는 필요한 경우 사용자 현지 시간으로 변환하여 표시합니다.

## 3. HTTP 상태 코드

| Status Code | Description |
| --- | --- |
| 200 | 요청 성공 |
| 201 | 데이터 생성 성공 |
| 400 | 잘못된 요청 및 유효성 검사 실패 |
| 401 | 인증 실패 |
| 403 | 접근 권한 없음 |
| 404 | 데이터 또는 경로 없음 |
| 409 | 데이터 중복 및 상태 충돌 |
| 500 | 서버 내부 오류 |

## 4. API 목록

### 4-1. 서버 상태

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| GET | /health | 서버 상태 확인 | X |

### 4-2. 인증

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| POST | /auth/signup | 회원가입 | X |
| POST | /auth/login | 로그인 | X |
| GET | /auth/me | 로그인 사용자 정보 조회 | O |

로그아웃은 클라이언트의 인증 토큰을 삭제하는 방식으로 처리합니다.

### 4-3. 기업 프로필

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| POST | /companies | 기업 프로필 등록 | O |
| GET | /companies | 기업 목록 조회 및 검색 | O |
| GET | /companies/me | 내 기업 프로필 조회 | O |
| PATCH | /companies/me | 내 기업 프로필 수정 | O |
| GET | /companies/:id | 기업 상세 조회 | O |
| GET | /companies/recommendations | 추천 기업 조회 | O |

### 4-4. 역량

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| GET | /skills | 역량 분류 목록 조회 | O |

### 4-5. 협업 요청

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| POST | /requests | 협업 요청 생성 | O |
| GET | /requests/sent | 발신 요청 조회 | O |
| GET | /requests/received | 수신 요청 조회 | O |
| PATCH | /requests/:id/accept | 협업 요청 수락 | O |
| PATCH | /requests/:id/reject | 협업 요청 거절 | O |

### 4-6. 매칭

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| GET | /matches | 매칭 내역 조회 | O |

## 5. 공통 데이터 타입

### 5-1. Skill

```typescript
interface Skill {
  id: number;
  name: string;
}
```

### 5-2. CompanyProfile

```typescript
interface CompanyProfile {
  id: number;
  name: string;
  industry: string;
  description: string;
  collaborationField: string | null;
  companySize: string | null;
  location: string | null;
  logoUrl: string | null;
  websiteUrl: string | null;
  offeredSkills: Skill[];
  requiredSkills: Skill[];
  createdAt: string;
  updatedAt: string;
}
```

기업의 보유 역량과 필요 역량은 문자열 배열이 아닌
역량 ID와 이름을 포함한 객체 배열로 반환됩니다.

### 5-3. RecommendedCompany

```typescript
interface RecommendedCompany extends CompanyProfile {
  matchScore: number;
  matchedOfferedSkills: string[];
  matchedRequiredSkills: string[];
}
```

- matchedOfferedSkills: 상대 기업의 보유 역량 중 내 기업에 필요한 역량
- matchedRequiredSkills: 상대 기업의 필요 역량 중 내 기업이 보유한 역량

### 5-4. RequestDetail

```typescript
type RequestStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED';

interface RequestDetail {
  id: number;
  sender: CompanyProfile;
  receiver: CompanyProfile;
  message: string | null;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}
```

### 5-5. Match

```typescript
interface Match {
  id: number;
  company: CompanyProfile;
  matchedAt: string;
}
```

매칭 ID는 수락된 협업 요청의 ID를 사용합니다.

## 6. API 상세 명세

### 6-1. 서버 상태 확인

GET /health

Response Body (200)

```json
{
  "status": "ok",
  "message": "CuBid API is running"
}
```

### 6-2. 회원가입

POST /auth/signup

Request Body

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Response Body (201)

```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com"
  },
  "message": "회원가입이 완료되었습니다."
}
```

유효성 검사

- 올바른 이메일 형식
- 이메일 앞뒤 공백 제거 및 소문자 변환
- 비밀번호 최소 8자
- 비밀번호 최대 72자 및 UTF-8 기준 72바이트 이하
- 중복 이메일 등록 불가

주요 오류

| Status | Description |
| --- | --- |
| 400 | 이메일 또는 비밀번호 형식 오류 |
| 409 | 이미 등록된 이메일 |

### 6-3. 로그인

POST /auth/login

Request Body

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Response Body (200)

```json
{
  "success": true,
  "data": {
    "accessToken": "jwt_access_token",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "hasCompanyProfile": true
    }
  },
  "message": "로그인에 성공했습니다."
}
```

- JWT 기본 만료 시간은 24시간입니다.
- hasCompanyProfile을 통해 기업 프로필 등록 여부를 확인합니다.
- 로그인 이후 인증이 필요한 요청에는 accessToken을 사용합니다.

주요 오류

| Status | Description |
| --- | --- |
| 400 | 입력값 유효성 검사 실패 |
| 401 | 이메일 또는 비밀번호 불일치 |

### 6-4. 로그인 사용자 정보 조회

GET /auth/me

Response Data (200)

```json
{
  "id": 1,
  "email": "user@example.com",
  "hasCompanyProfile": true
}
```

인증 토큰을 기준으로 현재 로그인한 사용자 정보를 반환합니다.

### 6-5. 기업 프로필 등록

POST /companies

Request Body

```json
{
  "name": "CuBid Studio",
  "industry": "IT",
  "description": "웹 서비스 개발 전문 기업입니다.",
  "offeredSkillIds": [2, 4],
  "requiredSkillIds": [5, 6],
  "collaborationField": "서비스 공동 개발",
  "companySize": "1~10명",
  "location": "대구",
  "logoUrl": null,
  "websiteUrl": "https://example.com"
}
```

Request Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| name | string | O | 기업명, 최대 100자 |
| industry | string | O | 산업 분야, 최대 100자 |
| description | string | O | 기업 소개, 최대 2000자 |
| offeredSkillIds | number[] | O | 보유 역량 ID |
| requiredSkillIds | number[] | O | 필요 역량 ID |
| collaborationField | string / null | X | 희망 협업 분야, 최대 200자 |
| companySize | string / null | X | 기업 규모, 최대 50자 |
| location | string / null | X | 소재지, 최대 100자 |
| logoUrl | string / null | X | 기업 로고 URL |
| websiteUrl | string / null | X | 홈페이지 URL |

Response Data (201): CompanyProfile

유효성 검사

- 사용자 계정당 하나의 기업 프로필만 등록 가능
- 보유 역량과 필요 역량은 각각 1개 이상, 최대 20개
- 동일 유형 내 중복 역량 ID 등록 불가
- 존재하는 역량 ID만 등록 가능
- URL은 HTTP 또는 HTTPS 형식만 허용

주요 오류

| Status | Description |
| --- | --- |
| 400 | 입력값 오류 또는 존재하지 않는 역량 |
| 401 | 인증 실패 |
| 409 | 이미 등록된 기업 프로필 존재 |

### 6-6. 내 기업 프로필 조회

GET /companies/me

Response Data (200): CompanyProfile

현재 로그인한 사용자의 기업 프로필을 반환합니다.

기업 프로필이 등록되지 않은 경우 404를 반환합니다.

### 6-7. 내 기업 프로필 수정

PATCH /companies/me

Request Body

```json
{
  "description": "웹 및 모바일 서비스 개발 전문 기업입니다.",
  "requiredSkillIds": [5, 6, 7]
}
```

Response Data (200): CompanyProfile

- 변경할 필드만 전달합니다.
- 전달하지 않은 필드는 기존 값을 유지합니다.
- 수정할 필드가 하나 이상 존재해야 합니다.
- 역량 배열을 전달하면 해당 유형의 역량 목록을 교체합니다.
- 선택 입력 필드는 null을 전달하여 값을 제거할 수 있습니다.
- 본인의 기업 프로필만 수정할 수 있습니다.

주요 오류

| Status | Description |
| --- | --- |
| 400 | 입력값 오류 |
| 401 | 인증 실패 |
| 404 | 기업 프로필 없음 |

### 6-8. 기업 목록 조회 및 검색

GET /companies

Query Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| keyword | string | - | 기업명 및 소개 검색 |
| industry | string | - | 산업 분야 필터 |
| skillId | number | - | 보유 역량 필터 |
| page | number | 1 | 페이지 번호 |
| limit | number | 10 | 페이지당 조회 개수 |

Request Example

```http
GET /api/companies?keyword=개발&industry=IT&page=1&limit=10
```

Response Data (200)

```typescript
{
  items: CompanyProfile[];
  page: number;
  limit: number;
  total: number;
}
```

조회 규칙

- 본인 기업은 목록에서 제외
- 기업명 및 기업 소개에 대한 키워드 검색
- 산업 분야는 정확히 일치하는 기업 조회
- skillId는 보유 역량(OFFERED)을 기준으로 필터링
- 여러 검색 조건을 동시에 적용 가능
- 기업 ID 내림차순 정렬
- 페이지당 최대 조회 개수는 100개
- 검색 결과가 없으면 빈 배열 반환

검색 결과가 없는 경우의 Response Data

```json
{
  "items": [],
  "page": 1,
  "limit": 10,
  "total": 0
}
```

### 6-9. 기업 상세 조회

GET /companies/:id

Response Data (200): CompanyProfile

기업 ID를 기준으로 상세 정보를 조회합니다.

존재하지 않는 기업 ID인 경우 404를 반환합니다.

### 6-10. 추천 기업 조회

GET /companies/recommendations

Response Data (200): RecommendedCompany[]

추천 결과의 주요 필드 예시

```json
{
  "id": 2,
  "name": "Brand Partners",
  "matchScore": 75,
  "matchedOfferedSkills": ["마케팅", "브랜딩"],
  "matchedRequiredSkills": ["웹 개발"]
}
```

위 예시는 주요 필드만 표시한 것으로,
실제 응답에는 CompanyProfile의 모든 필드가 포함됩니다.

- 본인 기업 프로필 등록 필요
- 본인 기업은 추천 대상에서 제외
- 매칭 점수 내림차순 정렬
- 동일 점수인 경우 기업 ID 오름차순 정렬
- 매칭 점수가 0점인 기업도 조회 대상에 포함

### 6-11. 역량 목록 조회

GET /skills

Response Data (200): Skill[]

응답 예시 (일부)

```json
[
  {
    "id": 1,
    "name": "소프트웨어 개발"
  },
  {
    "id": 2,
    "name": "웹 개발"
  },
  {
    "id": 3,
    "name": "앱 개발"
  }
]
```

초기 등록된 20개의 역량 목록을 ID 오름차순으로 반환합니다.

기업 프로필 등록 및 수정 시 역량 선택에 사용합니다.

### 6-12. 협업 요청 생성

POST /requests

Request Body

```json
{
  "receiverId": 2,
  "message": "서비스 공동 개발을 제안드립니다."
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| receiverId | number | O | 수신 기업 ID |
| message | string | X | 협업 요청 메시지, 최대 1000자 |

Response Data (201): RequestDetail

생성된 협업 요청의 초기 상태는 PENDING입니다.

발신 기업은 인증된 사용자 정보를 기준으로 확인하며,
클라이언트에서 senderId를 전달하지 않습니다.

주요 오류

| Status | Description |
| --- | --- |
| 400 | 잘못된 입력값 또는 본인 기업에 대한 요청 |
| 401 | 인증 실패 |
| 404 | 발신 또는 수신 기업이 존재하지 않음 |
| 409 | 진행 중인 협업 요청 또는 기존 매칭 존재 |

### 6-13. 보낸 협업 요청 조회

GET /requests/sent

Response Data (200): RequestDetail[]

- 본인 기업이 발신한 협업 요청 조회
- 모든 요청 상태 포함
- 요청 ID 내림차순 정렬
- 요청 내역이 없으면 빈 배열 반환

### 6-14. 받은 협업 요청 조회

GET /requests/received

Response Data (200): RequestDetail[]

- 본인 기업이 수신한 협업 요청 조회
- 모든 요청 상태 포함
- 요청 ID 내림차순 정렬
- 요청 내역이 없으면 빈 배열 반환

### 6-15. 협업 요청 수락

PATCH /requests/:id/accept

Request Body: 없음

Response Data (200): RequestDetail

- 요청 상태를 ACCEPTED로 변경
- 수신 기업만 처리 가능
- PENDING 상태에서만 수락 가능
- 수락된 요청은 양쪽 기업의 매칭 내역에 포함

주요 오류

| Status | Description |
| --- | --- |
| 400 | 잘못된 요청 ID |
| 401 | 인증 실패 |
| 403 | 협업 요청 처리 권한 없음 |
| 404 | 존재하지 않는 협업 요청 또는 기업 |
| 409 | 이미 처리된 협업 요청 |

### 6-16. 협업 요청 거절

PATCH /requests/:id/reject

Request Body: 없음

Response Data (200): RequestDetail

- 요청 상태를 REJECTED로 변경
- 수신 기업만 처리 가능
- PENDING 상태에서만 거절 가능
- 거절 이후 동일 기업에 새로운 협업 요청 가능
- 거절된 요청은 매칭 내역에 포함되지 않음

오류 상태 코드는 협업 요청 수락 API와 동일합니다.

### 6-17. 매칭 내역 조회

GET /matches

Response Data (200): Match[]

응답 구조

```typescript
[
  {
    id: number;
    company: CompanyProfile;
    matchedAt: string;
  }
]
```

조회 규칙

- 본인 기업이 발신 또는 수신한 요청 중 ACCEPTED 상태만 조회
- company에는 상대 기업의 전체 프로필 반환
- id는 수락된 협업 요청 ID
- matchedAt은 협업 요청 수락 시 갱신된 updated_at
- 매칭 일시 내림차순 정렬
- 동일 일시인 경우 요청 ID 내림차순 정렬
- 매칭 내역이 없으면 빈 배열 반환

## 7. 기업 추천 알고리즘

### 추천 방식

AI를 사용하지 않고 기업의 보유 역량 및 필요 역량을
비교하는 규칙 기반 매칭 알고리즘을 적용합니다.

### 매칭 점수 계산

- A: 내 기업의 필요 역량 중 상대 기업이 보유한 역량의 비율
- B: 상대 기업의 필요 역량 중 내 기업이 보유한 역량의 비율

최종 매칭 점수 = Math.round((A × 50) + (B × 50))

### 계산 규칙

- 매칭 점수 범위: 0~100점
- 매칭 점수는 정수로 반올림
- 역량 ID를 기준으로 일치 여부 판단
- 필요 역량이 없는 경우 해당 방향의 점수는 0점 처리
- 매칭 점수가 높은 기업부터 정렬
- 동일 점수일 경우 기업 ID 오름차순 정렬
- 본인 기업은 추천 대상에서 제외

### 계산 예시

내 기업: CuBid Studio

- 보유 역량: 웹 개발, UI/UX 디자인
- 필요 역량: 마케팅, 브랜딩

상대 기업: Brand Partners

- 보유 역량: 마케팅, 브랜딩
- 필요 역량: 웹 개발, 데이터 분석

A = 2 / 2 = 1.0

B = 1 / 2 = 0.5

최종 매칭 점수 = (1.0 × 50) + (0.5 × 50) = 75점

## 8. 보안 및 예외 처리

- bcryptjs 기반 비밀번호 해시 처리
- JWT 기반 사용자 인증
- JWT 만료 시간 설정
- JWT 서명 및 인증 토큰 유효성 검사
- 인증된 사용자 존재 여부 검사
- 기업 프로필 수정 권한 검사
- 협업 요청 처리 권한 검사
- 중복 및 교차 협업 요청 방지
- Zod 기반 입력 데이터 유효성 검사
- 데이터베이스 쿼리 파라미터 바인딩
- 공통 예외 처리 미들웨어 적용
- 서버 내부 오류 정보 외부 노출 방지
- 환경 변수를 통한 JWT 비밀 키 관리
- CORS 허용 출처 설정

## 9. 구현 참고 사항

- /companies/me 및 /companies/recommendations 경로는
  /companies/:id 경로보다 먼저 등록
- 기업 프로필 등록이 필요한 API는 프로필 등록 여부 검사
- 요청 기업 ID는 클라이언트 입력값이 아닌 인증 정보로 확인
- 매칭 내역은 ACCEPTED 상태의 협업 요청을 기준으로 조회
- 협업 요청 중복 검사 및 생성은 트랜잭션으로 처리
- 협업 요청 상태 변경은 PENDING 상태에서만 허용
- 기업 프로필 생성 및 수정은 트랜잭션으로 처리
- 서버 상태 확인 API는 기존 초기 설정 응답 형식을 유지
- 로그아웃은 클라이언트에서 인증 토큰을 삭제하는 방식으로 처리
- 관심 기업, 채팅, 미팅 기능은 MVP API 구현 범위에서 제외
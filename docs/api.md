# CuBid API 명세서

## 1. API 개요

| 항목 | 내용 |
| --- | --- |
| API 방식 | REST API |
| Base URL | http://localhost:3000/api |
| 데이터 형식 | JSON |
| 인증 방식 | JWT Bearer Token |
| HTTP 통신 | GET, POST, PATCH |

## 2. 공통 요청 및 응답

### 인증 헤더

인증이 필요한 API는 다음 헤더를 포함합니다.

```http
Authorization: Bearer <access_token>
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

### 실패 응답

```json
{
  "success": false,
  "data": null,
  "message": "요청 처리 중 오류가 발생했습니다."
}
```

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

로그아웃은 MVP 단계에서 클라이언트의 인증 토큰을
삭제하는 방식으로 처리합니다.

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

## 5. 주요 API 상세 명세

### 5-1. 회원가입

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

### 5-2. 로그인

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

### 5-3. 기업 프로필 등록

POST /companies

Request Body

```json
{
  "name": "CuBid Studio",
  "industry": "IT",
  "description": "웹 서비스 개발 전문 기업입니다.",
  "offeredSkillIds": [1, 2],
  "requiredSkillIds": [3, 4],
  "collaborationField": "서비스 공동 개발",
  "companySize": "1~10명",
  "location": "대구",
  "logoUrl": null,
  "websiteUrl": "https://example.com"
}
```

Response Body (201)

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "CuBid Studio"
  },
  "message": "기업 프로필이 등록되었습니다."
}
```

### 5-4. 기업 목록 조회 및 검색

GET /companies

Query Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| keyword | string | 기업명 및 소개 검색 |
| industry | string | 산업 분야 필터 |
| skillId | number | 보유 역량 필터 |
| page | number | 페이지 번호 |
| limit | number | 페이지당 조회 개수 |

Request Example

```http
GET /api/companies?keyword=개발&industry=IT&page=1&limit=10
```

Response Body (200)

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 2,
        "name": "Example Company",
        "industry": "IT",
        "description": "소프트웨어 개발 기업",
        "offeredSkills": ["웹 개발"],
        "requiredSkills": ["마케팅"]
      }
    ],
    "page": 1,
    "limit": 10,
    "total": 1
  },
  "message": "기업 목록 조회에 성공했습니다."
}
```

### 5-5. 추천 기업 조회

GET /companies/recommendations

Response Body (200)

```json
{
  "success": true,
  "data": [
    {
      "id": 2,
      "name": "Example Company",
      "industry": "IT",
      "matchScore": 75,
      "matchedOfferedSkills": ["마케팅"],
      "matchedRequiredSkills": ["웹 개발"]
    }
  ],
  "message": "추천 기업 조회에 성공했습니다."
}
```

### 5-6. 협업 요청 생성

POST /requests

Request Body

```json
{
  "receiverId": 2,
  "message": "서비스 공동 개발을 제안드립니다."
}
```

Response Body (201)

```json
{
  "success": true,
  "data": {
    "id": 1,
    "senderId": 1,
    "receiverId": 2,
    "status": "PENDING"
  },
  "message": "협업 요청이 전송되었습니다."
}
```

### 5-7. 협업 요청 수락

PATCH /requests/:id/accept

Response Body (200)

```json
{
  "success": true,
  "data": {
    "id": 1,
    "status": "ACCEPTED"
  },
  "message": "협업 요청을 수락했습니다."
}
```

### 5-8. 협업 요청 거절

PATCH /requests/:id/reject

Response Body (200)

```json
{
  "success": true,
  "data": {
    "id": 1,
    "status": "REJECTED"
  },
  "message": "협업 요청을 거절했습니다."
}
```

### 5-9. 매칭 내역 조회

GET /matches

Response Body (200)

```json
{
  "success": true,
  "data": [
    {
      "requestId": 1,
      "company": {
        "id": 2,
        "name": "Example Company",
        "industry": "IT"
      },
      "status": "ACCEPTED",
      "matchedAt": "2026-12-02T12:00:00Z"
    }
  ],
  "message": "매칭 내역 조회에 성공했습니다."
}
```

## 6. 기업 추천 알고리즘

### 추천 방식

AI를 사용하지 않고 기업의 보유 역량 및 필요 역량을
비교하는 규칙 기반 매칭 알고리즘을 적용합니다.

### 매칭 점수 계산

- A: 내 기업의 필요 역량 중 상대 기업이 보유한 역량의 비율
- B: 상대 기업의 필요 역량 중 내 기업이 보유한 역량의 비율

최종 매칭 점수 = (A × 50) + (B × 50)

### 계산 규칙

- 매칭 점수 범위: 0~100점
- 매칭 점수는 정수로 반올림
- 필요 역량이 없는 경우 해당 방향의 점수는 0점 처리
- 매칭 점수가 높은 기업부터 정렬
- 동일 점수일 경우 기업 ID 오름차순 정렬
- 본인 기업은 추천 대상에서 제외

### 계산 예시

내 기업:
- 보유 역량: 웹 개발, UI/UX 디자인
- 필요 역량: 마케팅, 브랜딩

상대 기업:
- 보유 역량: 마케팅, 브랜딩
- 필요 역량: 웹 개발, 데이터 분석

A = 2 / 2 = 1.0
B = 1 / 2 = 0.5

최종 매칭 점수 = (1.0 × 50) + (0.5 × 50) = 75점

## 7. 보안 및 예외 처리

- 비밀번호 해시 처리
- JWT 기반 사용자 인증
- JWT 만료 시간 설정
- 인증 토큰 유효성 검사
- 기업 프로필 수정 권한 검사
- 협업 요청 처리 권한 검사
- 중복 협업 요청 방지
- 입력 데이터 유효성 검사
- 데이터베이스 쿼리 파라미터 바인딩
- 서버 내부 오류 정보 외부 노출 방지

## 8. 구현 참고 사항

- /companies/me 및 /companies/recommendations 경로는
  /companies/:id 경로보다 먼저 등록
- 기업 프로필 등록이 필요한 API는 프로필 등록 여부 검사
- 요청 기업 ID는 클라이언트 입력값이 아닌 인증 정보로 확인
- 매칭 내역은 ACCEPTED 상태의 협업 요청을 기준으로 조회
- 협업 요청 중복 검사 및 생성은 트랜잭션으로 처리
- 협업 요청 상태 변경은 PENDING 상태에서만 허용
- 서버 상태 확인 API는 기존 초기 설정 응답 형식을 유지
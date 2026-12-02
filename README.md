# CuBid
B2B Matching Platform for Business Partnerships
## Commit Convention

CuBid 프로젝트는 Conventional Commits를 기반으로 커밋 메시지를 작성합니다.
커밋 타입은 영문 소문자로, 작업 내용은 한글로 작성합니다.

### 커밋 메시지 형식

```text
<type>: <작업 내용>
```

### 커밋 타입

| Type | Description |
| --- | --- |
| `feat` | 새로운 기능 추가 |
| `fix` | 버그 및 오류 수정 |
| `refactor` | 기능 변경 없는 코드 리팩토링 |
| `style` | 코드 포맷팅, 공백, 세미콜론 등 수정 |
| `design` | UI 및 디자인 변경 |
| `docs` | README 및 프로젝트 문서 작성·수정 |
| `test` | 테스트 코드 작성 및 수정 |
| `chore` | 개발 환경, 패키지 및 기타 설정 변경 |
| `ci` | CI/CD 환경 설정 및 수정 |
| `perf` | 성능 개선 |
| `rename` | 파일 및 디렉터리 이름·경로 변경 |
| `remove` | 불필요한 파일 및 코드 삭제 |

### 커밋 메시지 예시

```text
feat: 기업 프로필 등록 기능 구현
fix: 매칭 요청 중복 전송 오류 수정
refactor: 기업 검색 로직 개선
style: 코드 들여쓰기 및 공백 정리
design: 기업 프로필 카드 UI 수정
docs: 서비스 기능 명세서 작성
test: 기업 매칭 API 테스트 추가
chore: 프로젝트 초기 개발 환경 구축
ci: GitHub Actions 자동 빌드 검사 설정
perf: 기업 검색 응답 속도 개선
rename: 컴포넌트 파일 경로 변경
remove: 미사용 컴포넌트 삭제
```

### 커밋 작성 규칙

- 커밋 타입은 영문 소문자로 작성합니다.
- 작업 내용은 한글로 작성합니다.
- 작업 내용은 명확하고 간결하게 작성합니다.
- 커밋 메시지 끝에 마침표를 사용하지 않습니다.
- 하나의 커밋에는 하나의 작업 단위를 포함합니다.
- 서로 관련 없는 변경 사항은 별도의 커밋으로 분리합니다.

## Branch Strategy

CuBid 프로젝트는 `develop` 브랜치를 중심으로 개발을 진행합니다.

| Branch | Description |
| --- | --- |
| `main` | 최종 배포 및 안정화 브랜치 |
| `develop` | 기능 개발 및 코드 통합 브랜치 |
| `feat/*` | 새로운 기능 개발 |
| `fix/*` | 버그 및 오류 수정 |
| `refactor/*` | 코드 리팩토링 |
| `design/*` | UI 및 디자인 작업 |
| `docs/*` | 프로젝트 문서 작성 및 수정 |
| `chore/*` | 개발 환경 및 프로젝트 설정 |
| `test/*` | 테스트 코드 작성 및 수정 |
| `ci/*` | CI/CD 환경 설정 및 수정 |

### 브랜치 이름 예시

```text
feat/company-profile
feat/company-matching
fix/duplicate-request
design/company-card
docs/requirements
chore/project-setup
test/matching-api
ci/github-actions
```

### 브랜치 운영 규칙

- 모든 작업 브랜치는 `develop` 브랜치에서 분기합니다.
- 작업 완료 후 `develop` 브랜치를 대상으로 Pull Request를 생성합니다.
- CI 검사 통과 및 코드 검토 이후 Merge를 진행합니다.
- `main` 브랜치에는 직접 커밋하거나 Push하지 않습니다.
- 최종 배포 시 `develop` 브랜치를 `main` 브랜치에 병합합니다.

### 작업 순서

1. `develop` 브랜치로 이동
2. 최신 변경 사항 Pull
3. 작업 브랜치 생성
4. 기능 개발 및 테스트
5. Commit 및 Push
6. `develop` 브랜치 대상 Pull Request 생성
7. CI 검사 및 코드 검토
8. Merge

# 계획: 루트에 빈 test.txt 생성

## Context
사용자가 프로젝트 루트(`/Users/borapark/workspace/bucket-list-main`)에 내용이 없는 `test.txt` 파일을 만들어 달라고 요청했습니다.

## 작업
- `/Users/borapark/workspace/bucket-list-main/test.txt`를 빈 내용으로 생성합니다. (Write 도구, content는 빈 문자열)
- 같은 이름의 파일이 이미 있는지 먼저 확인합니다. 있으면 덮어쓰지 않고 사용자에게 알립니다.

## 검증
- `ls -l test.txt`로 파일이 존재하고 크기가 0바이트인지 확인합니다.

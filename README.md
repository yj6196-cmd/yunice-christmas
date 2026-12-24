# 🎄 유니스의 크리스마스 카드 — 세목골 친구들에게

유니스(이윤정)가 **세목골 친구들**에게 보내는 인터랙티브 크리스마스 깜짝 선물 카드입니다.

- **대표 주소 (Vercel)**: https://yunice-christmas.vercel.app/
- **백업 주소 (GitHub Pages)**: https://yj6196-cmd.github.io/yunice-christmas/

## 무엇이 있나요

| 단계 | 화면 | 동작 |
| --- | --- | --- |
| 1단계 | 어두운 겨울밤, 금빛 별만 반짝임 | “유니스가 세목골 친구들에게 크리스마스 깜짝 선물을 보냈어요” · 별을 눌러 트리에 불을 켜 보세요 |
| 2단계 | 오로라·달·산타 썰매·전나무 숲·오두막·불 켜진 트리 | 별을 누르는 순간 배경 음악 `musicbox.mp3`(직접 합성한 오르골 왈츠, 약 47.5초 루프) 재생 · 음소거 버튼 · 빨간 선물상자가 들썩이며 “선물 상자를 열어 보세요 🎁” |
| 3단계 | 선물상자 뚜껑이 열리고 금빛 반짝이와 함께 편지 카드가 펼쳐짐 | 메리 크리스마스 편지 · 세목골 친구들 단체 사진(폴라로이드) · Gmail 답장 버튼 · 메일 앱 · 카드 링크 복사 (상자 열 때 맑은 차임 효과음) |

- 모든 그림·코드·음악은 이 프로젝트를 위해 새로 만든 자체 제작물입니다 (바깥 소스 복사 없음).
- 공유 미리보기(`og.jpg`, 1200×630)에는 단체 사진을 넣지 않았습니다 — 친구들이 카드를 열었을 때만 마지막 깜짝 선물로 보입니다.
- 답장 연결: **yj6196@gmail.com** (Gmail 새 메일 · mailto · 링크 복사)

## 파일

```
index.html      카드 페이지 (OG/Twitter 메타태그 포함)
style.css       겨울밤 장면·카드 스타일
app.js          별/선물상자 인터랙션, 눈·별·반짝이 캔버스, 배경 음악 재생·음소거·차임 효과음
musicbox.mp3    배경 음악 — D장조 3/4 오르골 왈츠 A(10)–B(6)–A′(8), 47.52초 루프, 128kbps, −15.6 LUFS
og.jpg          1200×630 공유 미리보기 이미지
friends.jpg     세목골 친구들 단체 사진 (1080×1918, EXIF 제거·웹 최적화)
tree.webp       불 켜진 크리스마스 트리 (투명)
forest.webp     눈 덮인 전나무 숲
cabin.webp      겨울밤 오두막
sleigh.webp     산타 썰매 실루엣
favicon.svg     금빛 별 파비콘
```

`_src/`에는 제작에 쓴 원본 생성 이미지와 `build_assets.py`(WebP·JPG 가공, OG 이미지 합성), `shot.py`·`verify_audio.py`(헤드리스 브라우저 검증), `make_musicbox.py`(음악 합성: 오르골 멜로디·스트링 패드·슬레이벨·글로켄슈필·리버브), `master_musicbox.py`(리미터 + ffmpeg loudnorm 2-pass → MP3)가 로컬에만 있습니다(저장소에는 올리지 않음).

## 고치기

`main` 브랜치에 push하면 **Vercel과 GitHub Pages가 모두 자동으로 다시 배포**됩니다.
공유 미리보기의 `og:url`·`og:image`·`twitter:image`는 Vercel 주소(`https://yunice-christmas.vercel.app/`)를 가리킵니다.

---

© 2026 유니스 (이윤정)

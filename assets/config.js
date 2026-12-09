/*
 * 동산교회 홈페이지 설정 파일
 * 처음 한 번만 제작자가 채웁니다. 이후 일상적인 내용(소식·예배 시간·섬기는 분들·연혁)은
 * 담당자가 구글 시트에서 고치면 홈페이지에 자동 반영됩니다.
 * 시트 주소가 비어 있으면 아래 기본값(예시)이 보입니다.
 */
window.SITE = {
  churchName: '동산교회',
  churchNameEn: 'Dongsan Church',
  visionScript: '복의 근원',     // 첫 화면 제목 앞의 손글씨 부분 (글자를 바꾸면 index.html의 글꼴 주소 text=도 함께 바꿀 것)
  vision: '동산교회',
  visionVerse: '하나님을 기쁘시게! 성도를 행복하게!',

  // 교회 기본 정보 (예시 값 — 실제 정보로 바꿔 주세요)
  address: '서울특별시 강동구 천호옛12길 47. 2층 3층(성내동, 현대상가)',
  mapAddress: '서울특별시 강동구 천호옛12길 47',   // 지도 검색용 (층·괄호 없이)
  phone: '02-482-4047, 473-4047',   // 여러 번호는 쉼표로. 지역번호가 없으면 앞 번호의 지역번호로 전화 걸기
  email: 'church@example.com',
  parking: '교회 앞 주차장(20대), 만차 시 길 건너 공영주차장 이용',
  bus: '○○정류장 하차 후 도보 3분 (버스 1, 2, 3번)',

  // 유튜브: 채널 ID(UC로 시작)와 재생목록 ID(PL로 시작)
  youtube: {
    channelUrl: 'https://www.youtube.com/@복의근원동산교회',
    channelId: 'UCAkoJRuzBw8s9QNFiVi2mQg',           // 예: UCxxxxxxxxxxxxxxxxxxxxxx  (생중계 + 주일예배 칸의 최신 영상)
    playlists: {
      worship: 'PLe-ylnGG-da0', // 주일예배 재생목록 ID ('주일 오전예배', 12-09 연결) (비워 두면 채널의 최신 업로드 영상이 나옴)
      praiseWorship: '',       // 찬양예배 재생목록 ID (재생목록 설정에서 '새 동영상을 맨 위에 추가'를 켜면 최신 영상이 먼저 나옴)
      series: '',              // 설교 시리즈 재생목록 ID
      praise: '',              // 찬양 재생목록 ID
      friday: 'PLTqOVgW5zGkE'  // 금요심야기도회 재생목록 ID (홈 '금주 예배' 세 번째 칸에 최신 영상, 12-10 연결)
    }
  },

  // 구글 드라이브 '주보' 폴더 ID (폴더 주소 .../folders/여기부분)
  bulletinFolderId: '1hTSXC_Fg6naLwVcagRXI8BJ0_uqdhKHI',
  // 구글 드라이브 '선교사 소식' 폴더 ID (공개: 링크가 있는 모든 사용자 보기). 선교 편지 A4 사진을 여기에 올림
  missionFolderId: '1pgkBdbSckYnbnqZrkZYMAOZQXcKsiUzE',

  // 구글 드라이브 '홈페이지 사진' 폴더 ID — 공유: 링크가 있는 모든 사용자(뷰어)
  // 관리자 바로가기의 '사진 폴더 열기' 버튼에 쓰입니다.
  photoFolderId: '1CIS6K3HcYLSFiLKUwbtzmHbqErWU8mhX',

  /*
   * 구글 시트 '동산교회 홈페이지' 한 파일에 탭 4개를 만들고,
   * 파일 > 공유 > 웹에 게시 > 탭 선택 > CSV 로 나온 주소를 각각 넣습니다.
   *   소식       : 날짜 | 구분 | 제목 | 내용 | 사진
   *   예배시간   : 예배 | 시간 | 장소
   *   섬기는분들 : 구분 | 이름 | 직분 | 소개 | 사진
   *                (구분: 담임목사 / 교역자 / 장로·섬김이 / 선교사)
   *   연혁       : 연도 | 내용
   *   설교       : 날짜 | 제목 | 본문 | 설교자 | 영상 링크 | 시작 시간 | 끝 시간
   *                방법 A: 생중계 영상 링크 + 성경봉독 시작 시간(예: 41:46) + 설교 끝 시간(예: 1:22:10)
   *                        → 성경봉독부터 재생, 설교가 끝나면 5초 동안 소리·화면이 서서히 꺼지고 멈춤
   *                        (끝 시간을 비우면 시작 시간부터 끝까지 그대로 재생)
   *                방법 B: 스튜디오에서 잘라 낸 영상 링크, 시작 시간 비움 → 처음부터 재생
   *                탭이 비어 있으면 '설교 다시보기' 목록은 숨겨지고 재생목록만 보입니다.
   * '사진' 칸: 구글 드라이브 '홈페이지 사진' 폴더에 올린 사진의 공유 링크를 붙여 넣기 (비워도 됨)
   */
  sheets: {
    news: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQZHJe7WAmqKBXs1FUwlRUbhmFcFZ-h-MZOdfW-Ztl4sE1qfQwCcf3Yxy7g0Ma3k38VREI0gads2n8q/pub?single=true&output=csv&gid=933829443',
    worship: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQZHJe7WAmqKBXs1FUwlRUbhmFcFZ-h-MZOdfW-Ztl4sE1qfQwCcf3Yxy7g0Ma3k38VREI0gads2n8q/pub?single=true&output=csv&gid=1766066709',
    people: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQZHJe7WAmqKBXs1FUwlRUbhmFcFZ-h-MZOdfW-Ztl4sE1qfQwCcf3Yxy7g0Ma3k38VREI0gads2n8q/pub?single=true&output=csv&gid=1168855021',
    history: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQZHJe7WAmqKBXs1FUwlRUbhmFcFZ-h-MZOdfW-Ztl4sE1qfQwCcf3Yxy7g0Ma3k38VREI0gads2n8q/pub?single=true&output=csv&gid=257917584',
    // 12-10 설교 영상은 예배별 탭 3개: 날짜 | 제목 | 본문 | 설교자 | 영상 링크 | 시작 시간 | 끝 시간 | 예배(참고용)
    sermons: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQZHJe7WAmqKBXs1FUwlRUbhmFcFZ-h-MZOdfW-Ztl4sE1qfQwCcf3Yxy7g0Ma3k38VREI0gads2n8q/pub?single=true&output=csv&gid=1147320852',        // 탭 '주일오전예배' (예전 '설교' 탭)
    praiseSermons: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQZHJe7WAmqKBXs1FUwlRUbhmFcFZ-h-MZOdfW-Ztl4sE1qfQwCcf3Yxy7g0Ma3k38VREI0gads2n8q/pub?single=true&output=csv&gid=164148182',    // 탭 '주일오후찬양예배'
    fridaySermons: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQZHJe7WAmqKBXs1FUwlRUbhmFcFZ-h-MZOdfW-Ztl4sE1qfQwCcf3Yxy7g0Ma3k38VREI0gads2n8q/pub?single=true&output=csv&gid=529076368',    // 탭 '금요심야기도회'
    // 주보: 날짜 | 1쪽 | 2쪽  (각 칸에 '교회 주보' 폴더에 올린 JPG의 공유 링크. 가장 최근 날짜 줄이 홈페이지에 보임)
    bulletin: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQZHJe7WAmqKBXs1FUwlRUbhmFcFZ-h-MZOdfW-Ztl4sE1qfQwCcf3Yxy7g0Ma3k38VREI0gads2n8q/pub?single=true&output=csv&gid=496960107',
    // 선교사소식: 날짜 | 선교사 | 1쪽 | 2쪽 | 3쪽 | …  (A4 편지 한 통을 한 줄에, 쪽 순서대로 오른쪽 칸에 JPG 공유 링크. 쪽 수 제한 없음. 최근 4통이 소식·주보 페이지에 보임)
    // 앨범대표: 사진 (홈 '교회 앨범' 카드에 보일 대표 사진 3장의 드라이브 공유 링크)
    albumCover: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQZHJe7WAmqKBXs1FUwlRUbhmFcFZ-h-MZOdfW-Ztl4sE1qfQwCcf3Yxy7g0Ma3k38VREI0gads2n8q/pub?single=true&output=csv&gid=1739967281',
    missionNews: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQZHJe7WAmqKBXs1FUwlRUbhmFcFZ-h-MZOdfW-Ztl4sE1qfQwCcf3Yxy7g0Ma3k38VREI0gads2n8q/pub?single=true&output=csv&gid=1271216799'
  },

  // 관리자 바로가기(admin.html)에 쓰는 편집용 주소
  admin: {
    sheetEditUrl: 'https://docs.google.com/spreadsheets/d/1wh6BSCVW0b3n5jE5FyV4Pw959XvOIFm9tojqqfm9GyY/edit',          // 위 구글 시트의 편집 주소 (.../edit)
    formEditUrl: 'https://docs.google.com/forms/d/1I4-m_o7yuTZOZDSKl6DoyjqLHu__jimsqlo8DhcQ048/edit#responses',           // 새가족 구글 폼 편집 주소 (응답 탭에서 신청 확인)
    responsesSheetUrl: 'https://docs.google.com/spreadsheets/d/1YkSl5tKbTePsnazwnRJsjXVmT9yxlOJf-lJrD3E6qlk/edit'      // 새가족 응답이 모이는 시트 주소 (선택)
  },

  // 구글 폼 새가족 등록 신청서 주소 (성도용 링크)
  newFamilyFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdn9Fh91BAS4UA07C5fzPcYbOz9IMeNdqgDDHvDnBH7mevwxQ/viewform',   // 게시된 응답자용 주소

  // 구글 포토 공유 앨범 주소 (비워 두면 앨범 버튼이 비활성화됨)
  albumUrl: 'https://photos.app.goo.gl/fuYRtGNLBpKH6zEC8',

  // 구글 드라이브 '앨범' 폴더 ID — 공유: 링크가 있는 모든 사용자(뷰어)
  // 이 폴더에 넣은 사진이 '소식·앨범' 페이지에 바로 보입니다. (구글 포토 앨범은 홈페이지에 직접 띄울 수 없음)
  albumFolderId: '1lUI65vEtVXlvUYNja5moHwW63OvlSQ7E',

  /* ---------- 시트 연결 전 기본값 (예시) ---------- */
  defaults: {
    worship: [
      ['주일 1부 예배', '주일 오전 9:00', '본당'],
      ['주일 2부 예배', '주일 오전 11:00', '본당'],
      ['주일 오후 예배', '주일 오후 2:00', '본당'],
      ['수요 예배', '수요일 저녁 7:30', '본당'],
      ['금요 기도회', '금요일 저녁 8:30', '본당'],
      ['새벽 기도회', '화~토 오전 5:30', '소예배실']
    ],
    people: [
      ['담임목사', '○○○', '목사', '○○대학교, ○○신학대학원 졸업\n○○교회 부목사, 동산교회 담임 (예시)', ''],
      ['교역자', '○○○', '부목사', '교구·양육', ''],
      ['교역자', '○○○', '전도사', '교회학교', ''],
      ['교역자', '○○○', '전도사', '청년부', ''],
      ['교역자', '○○○', '간사', '찬양·미디어', ''],
      ['장로·섬김이', '장로', '', '○○○ 장로, ○○○ 장로, ○○○ 장로', ''],
      ['장로·섬김이', '안수집사·권사', '', '○○○, ○○○, ○○○, ○○○', ''],
      ['장로·섬김이', '부서장', '', '교회학교 ○○○ · 청년부 ○○○ · 찬양대 ○○○', ''],
      ['선교사', '○○○ 선교사', '', '○○국 · 교회 개척 (예시)', ''],
      ['선교사', '○○○ 선교사', '', '○○국 · 교육 선교 (예시)', ''],
      ['선교사', '○○○ 선교사', '', '국내 · 이주민 사역 (예시)', '']
    ],
    history: [
      ['0000', '동산교회 설립 (예시)'],
      ['0000', '현 예배당 입당'],
      ['0000', '○○○ 목사 담임목사 취임'],
      ['2027', '교회 홈페이지 개설']
    ],
    sermons: [
      ['2026-12-06', '빛으로 오신 예수 (예시)', '요한복음 1:1-14', '○○○ 목사', '', '42:10'],
      ['2026-11-29', '기다림의 신앙 (예시)', '이사야 40:27-31', '○○○ 목사', '', ''],
      ['2026-11-22', '감사의 제사 (예시)', '시편 50:14-23', '○○○ 목사', '', '38:45']
    ],
    news: [
      ['2026-12-06', '행사', '성탄 축하 발표회 안내', '12월 24일(목) 저녁 7시, 본당에서 교회학교 성탄 발표회가 열립니다.'],
      ['2026-11-29', '새가족', '새가족을 환영합니다', '김○○ 성도 가정이 우리 교회에 등록하셨습니다. 따뜻하게 맞아 주세요.'],
      ['2026-11-22', '성도 소식', '출산 소식', '이○○·박○○ 집사 가정에 건강한 첫아이가 태어났습니다.'],
      ['2026-11-15', '교회 소식', '추수감사주일 예배', '추수감사주일 예배와 애찬에 함께해 주신 모든 성도님께 감사드립니다.']
    ]
  }
};

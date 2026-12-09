/* 동산교회 홈페이지 공통 스크립트 */
(function () {
  var S = window.SITE || {};
  var D = S.defaults || {};

  var PAGES = [
    { href: 'index.html', label: '홈' },
    { href: 'about.html', label: '교회 소개' },
    { href: 'people.html', label: '섬기는 분들' },
    { href: 'sermons.html', label: '설교·영상' },
    { href: 'news.html', label: '소식·주보' }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function safeUrl(u) {
    u = String(u || '').trim();
    return /^https?:\/\//i.test(u) ? u : '';
  }

  function currentPage() {
    var p = location.pathname.split('/').pop();
    return p === '' ? 'index.html' : p;
  }

  function placeholder(title, desc) {
    return '<div class="placeholder"><div><strong>' + esc(title) + '</strong>' + esc(desc) + '</div></div>';
  }

  /* ---------- 구글 시트 (웹에 게시된 CSV) ---------- */
  function parseCSV(text) {
    var rows = [], row = [], field = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (c === '"') { q = false; }
        else { field += c; }
      } else if (c === '"') { q = true; }
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); rows.push(row); row = []; field = '';
      } else { field += c; }
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  var sheetCache = {};
  /* 결과: { rows: [...], sample: bool } — 시트 주소가 없으면 기본값(예시) */
  function loadSheet(key) {
    if (sheetCache[key]) return sheetCache[key];
    var url = S.sheets && S.sheets[key];
    var p = !url
      ? Promise.resolve({ rows: (D[key] || []).slice(), sample: true })
      // 12-08 주소 끝에 매번 다른 값을 붙여 구글이 저장해 둔 옛 사본 대신 최신 시트를 받게 함
      : fetch(url + (url.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' })
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
          .then(function (t) {
            var rows = parseCSV(t).slice(1).filter(function (r) {
              return r.some(function (c) { return String(c).trim() !== ''; });
            }).map(function (r) { return r.map(function (c) { return String(c).trim(); }); });
            return { rows: rows, sample: false };
          });
    sheetCache[key] = p;
    return p;
  }

  function sampleNote(what) {
    return '<p class="sample-note">※ 예시 ' + what + '입니다. 구글 시트를 연결하면 실제 내용으로 바뀝니다.</p>';
  }
  function loadError(el) {
    el.innerHTML = '<p class="lead">내용을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>';
  }

  /* ---------- 헤더·푸터 ---------- */
  function renderHeader() {
    var el = document.getElementById('site-header');
    if (!el) return;
    var cur = currentPage();
    var links = PAGES.map(function (p) {
      var active = p.href === cur ? ' class="active" aria-current="page"' : '';
      return '<a href="' + p.href + '"' + active + '>' + p.label + '</a>';
    }).join('');
    el.className = 'site-header';
    el.innerHTML =
      '<div class="container header-inner">' +
        '<a class="logo" href="index.html"><img class="logo-mark" src="assets/logo.png?v=2" alt=""><span class="logo-sub">복의근원</span><span class="logo-text"><img class="logo-name" src="assets/logo_dongsan.png" alt="' + esc(S.churchName) + '"></span></a>' +
        '<nav class="nav" id="nav">' + links + '</nav>' +
      '</div>';
    // 휴대폰에서 메뉴 줄이 옆으로 넘칠 때 현재 페이지 메뉴가 보이도록
    var act = el.querySelector('.nav a.active');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  // '02-482-4047, 473-4047' → 번호마다 전화 걸기 링크 (지역번호가 없으면 앞 번호의 지역번호를 붙여 걸기)
  function phoneLinks(v) {
    var area = '';
    return String(v || '').split(',').map(function (n) {
      n = n.trim();
      if (!n) return '';
      var m = n.match(/^(0\d{1,2})-/);
      if (m) area = m[1];
      var dial = (!m && area && /^\d{3,4}-\d{4}$/.test(n)) ? area + '-' + n : n;
      return '<a href="tel:' + esc(dial.replace(/[^\d+]/g, '')) + '">' + esc(n) + '</a>';
    }).filter(Boolean).join(', ');
  }

  function renderFooter() {
    var el = document.getElementById('site-footer');
    if (!el) return;
    var ytUrl = safeUrl(S.youtube && S.youtube.channelUrl);
    var yt = ytUrl ? '<a href="' + esc(ytUrl) + '" target="_blank" rel="noopener">유튜브 채널</a>' : '';
    el.className = 'site-footer';
    el.innerHTML =
      '<div class="container">' +
        '<div class="footer-inner">' +
          '<div>' +
            '<div class="footer-name"><span class="logo-sub">복의근원</span><img class="logo-name" src="assets/logo_dongsan.png" alt="' + esc(S.churchName) + '"></div>' +
            '<div>' + esc(S.address) + '</div>' +
            '<div>전화 ' + phoneLinks(S.phone) + (S.email ? ' · ' + esc(S.email) : '') + '</div>' +
          '</div>' +
          '<div class="footer-links">' +
            PAGES.slice(1).map(function (p) { return '<a href="' + p.href + '">' + p.label + '</a>'; }).join('') +
            yt +
          '</div>' +
        '</div>' +
        '<div class="copyright"><span>© ' + new Date().getFullYear() + ' ' + esc(S.churchName) + '. All rights reserved.</span>' +
        '<a href="admin.html" rel="nofollow">관리자</a></div>' +
      '</div>';
  }

  function fillText() {
    document.querySelectorAll('[data-site]').forEach(function (el) {
      var v = S[el.getAttribute('data-site')];
      if (v != null) el.textContent = v;
    });
  }

  /* ---------- 예배 시간 (시트: 예배 | 시간 | 장소) ---------- */
  function renderWorship() {
    var els = document.querySelectorAll('[data-worship]');
    if (!els.length) return;
    loadSheet('worship').then(function (res) {
      var rows = res.rows.map(function (w) {
        return '<tr><td>' + esc(w[0]) + '</td><td>' + esc(w[1]) + '</td><td>' + esc(w[2]) + '</td></tr>';
      }).join('');
      els.forEach(function (el) {
        el.innerHTML = '<table class="worship-table"><thead><tr><th>예배</th><th>시간</th><th>장소</th></tr></thead><tbody>' + rows + '</tbody></table>';
      });
    }).catch(function () { els.forEach(loadError); });
  }

  /* ---------- 연혁 (시트: 연도 | 내용) ---------- */
  function renderHistory() {
    var els = document.querySelectorAll('[data-history]');
    if (!els.length) return;
    loadSheet('history').then(function (res) {
      var html = '<ul class="timeline">' + res.rows.map(function (h) {
        return '<li><span class="year">' + esc(h[0]) + '</span>' + esc(h[1]) + '</li>';
      }).join('') + '</ul>';
      els.forEach(function (el) { el.innerHTML = html; });
    }).catch(function () { els.forEach(loadError); });
  }

  /* ---------- 사진 주소 ----------
   * 시트의 '사진' 칸에 넣을 수 있는 것
   *  1) 구글 드라이브 공유 링크 (https://drive.google.com/file/d/파일ID/view?usp=sharing 등)
   *  2) 그 밖의 https 이미지 주소
   *  3) assets/people/ 에 넣은 파일 이름 (예: pastor.jpg)
   * 드라이브 링크는 작은 크기(width)로 불러와 페이지가 느려지지 않게 합니다.
   */
  function driveId(u) {
    var m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?(?:.*&)?id=|uc\?(?:.*&)?id=|thumbnail\?(?:.*&)?id=)([\w-]{10,})/) ||
            u.match(/docs\.google\.com\/uc\?(?:.*&)?id=([\w-]{10,})/);
    return m ? m[1] : '';
  }

  function photoSrc(v, width) {
    v = String(v || '').trim();
    if (!v) return '';
    var id = driveId(v);
    if (id) return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + (width || 800);
    if (safeUrl(v)) return v;
    return /^[\w.\-]+$/.test(v) ? 'assets/people/' + v : '';   // 파일 이름만 쓴 경우
  }

  /* 사진을 못 불러오면(공유 안 됨, 링크 오류 등) 조용히 대체 표시 */
  function bindPhotoFallback(root) {
    root.querySelectorAll('img[data-fallback]').forEach(function (img) {
      img.addEventListener('error', function () {
        var mode = img.getAttribute('data-fallback');
        if (mode === 'hide') { (img.closest('.news-photo') || img.closest('.news-thumb-img') || img).remove(); return; }
        var d = document.createElement('div');
        d.className = img.className + (mode === 'person' ? ' avatar-person' : '');
        d.setAttribute('aria-hidden', 'true');
        if (mode === 'person') d.innerHTML = PERSON_SVG; else d.textContent = mode;
        img.replaceWith(d);
      }, { once: true });
    });
  }

  /* ---------- 섬기는 분들 (시트: 구분 | 이름 | 직분 | 소개 | 사진) ---------- */
  // 사진이 없거나 안 열리면 사람 모양 그림 (머리 + 어깨)
  var PERSON_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="33" r="16"/><path d="M20 82c0-17 13.5-28 30-28s30 11 30 28c0 2.2-1.8 4-4 4H24c-2.2 0-4-1.8-4-4z"/></svg>';   // 원 한가운데에 머리+어깨가 온전히 보이게
  function avatar(p, cls) {
    var src = photoSrc(p[4], 480);
    return src
      ? '<img class="avatar' + (cls || '') + '" src="' + esc(src) + '" alt="' + esc(p[1]) + '" loading="lazy" referrerpolicy="no-referrer" data-fallback="person">'
      : '<div class="avatar avatar-person' + (cls || '') + '" aria-hidden="true">' + PERSON_SVG + '</div>';
  }

  function renderPeople() {
    var root = document.querySelector('[data-people]');
    if (!root) return;
    loadSheet('people').then(function (res) {
      // 구분은 관리자가 시트에 적은 이름 그대로, 시트에 처음 나온 순서대로 한 묶음씩 보여 줌
      var by = {}, order = [], last = '';
      res.rows.forEach(function (r) {
        // 구분 칸이 비어 있으면 바로 위 줄과 같은 구분으로 봄 (선교사 여러 가정을 이어서 적을 때 등)
        var g = String(r[0] || '').trim() || last;
        if (!g || !(r[1] || r[3])) return;
        last = g;
        if (!by[g]) { by[g] = []; order.push(g); }
        by[g].push(r);
      });

      // 12-08 원로목사와 담임목사가 모두 있으면 한 줄에 나란히 (원로목사 왼쪽, 같은 큰 카드)
      var pair = by['원로목사'] && by['담임목사'];
      if (pair) order = order.filter(function (g) { return g !== '원로목사'; });

      var html = '';
      order.forEach(function (g, i) {
        var list = by[g], alt = i % 2 === 1, inner;
        if (pair && g === '담임목사') {
          html += '<section class="block' + (alt ? ' alt' : '') + '"><div class="container"><div class="pastor-pair">' +
            ['원로목사', '담임목사'].map(function (k) {
              return '<div><div class="section-head"><h2>' + k + '</h2></div>' + by[k].map(pastorCard).join('') + '</div>';
            }).join('') + '</div></div></section>';
          return;
        }
        var mis = g.indexOf('선교사') >= 0;   // 선교사 카드: 이름을 누르면 최근 소식지 (linkMissionCards)
        function mattr(p) { return mis ? ' data-mission="' + esc(p[1]) + '"' : ''; }
        if (g === '담임목사' || g === '원로목사') {
          // 담임목사·원로목사: 사진과 소개가 큰 카드
          inner = list.map(pastorCard).join('');
        } else if (list.some(function (p) { return p[2] || p[4]; })) {
          // 직분이나 사진이 있는 묶음(교역자 등): 사진 카드 4칸
          inner = '<div class="grid grid-4">' + list.map(function (p) {
            return '<div class="card person"' + mattr(p) + '>' + avatar(p) +
              '<h3>' + esc(p[1]) + (p[2] ? (mis ? '<br>' : ' ') + esc(p[2]) : '') + '</h3><p>' + esc(p[3]) + '</p></div>';   // 선교사는 이름 다음 줄에 직분
          }).join('') + '</div>';
        } else {
          // 이름과 소개만 있는 묶음(장로·선교사 등): 글 카드 3칸
          inner = '<div class="grid grid-3">' + list.map(function (p) {
            return '<div class="card"' + mattr(p) + '><h3>' + esc(p[1]) + '</h3><p>' + esc(p[3]) + '</p></div>';
          }).join('') + '</div>';
        }
        html += section(g, inner, alt);
      });

      if (res.sample) html += '<div class="container" style="padding-bottom:32px">' + sampleNote('내용') + '</div>';
      root.innerHTML = html || '<section class="block"><div class="container"><p class="lead">등록된 내용이 없습니다.</p></div></section>';
      bindPhotoFallback(root);
      linkMissionCards(root);
    }).catch(function () { loadError(root); });

    function pastorCard(p) {
      return '<div class="card pastor">' + avatar(p) +
        '<div>' +   // 12-04 이름 위 직함 줄은 뺌 (직분은 이름 뒤에 붙음)
        '<h3>' + esc(p[1]) + (p[2] ? ' ' + esc(p[2]) : '') + '</h3>' +
        '<p class="bio">' + esc(p[3]) + '</p></div></div>';
    }
    function section(title, inner, alt) {
      return '<section class="block' + (alt ? ' alt' : '') + '"><div class="container">' +
        '<div class="section-head"><h2>' + esc(title) + '</h2></div>' + inner + '</div></section>';
    }
  }

  /* ---------- 소식 (시트: 날짜 | 구분 | 제목 | 내용 | 사진) ---------- */
  // 소식 오른쪽 작은 그림: 사진이 있으면 사진, 없으면 분류에 맞는 그림 (12-04 C안)
  var NEWS_ICON = {
    '행사': '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    '새가족': '<path d="M12 20s-7-4.4-9.3-8.8C1 7.6 3.3 4.5 6.6 4.5c2 0 3.4 1.1 4.4 2.6 1-1.5 2.4-2.6 4.4-2.6 3.3 0 5.6 3.1 3.9 6.7C19 15.6 12 20 12 20z"/>',
    '성도 소식': '<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="8" r="3"/><path d="M2.5 20c0-3.2 2.5-5.5 5.5-5.5s5.5 2.3 5.5 5.5M12.5 15.2c1-.5 2.4-.7 4-.7 3 0 5 2.3 5 5.5"/>',
    '전도': '<path d="M3 10v4l11 4V6z"/><path d="M14 8.5c2.8.3 4.5 1.8 4.5 3.5s-1.7 3.2-4.5 3.5M6.5 15.3 7.5 20h3l-1-3.6"/>',
    '': '<path d="M12 2.5v5M9.5 4.8h5"/><path d="M4.5 21V11.5L12 7l7.5 4.5V21z"/><path d="M10 21v-4.5h4V21"/>'
  };
  // 제목에 이 낱말이 있으면 그 그림 (위에서부터 먼저 맞는 것). 없으면 구분별 그림(NEWS_ICON)
  var NEWS_WORD_ICON = [
    { words: ['장례', '소천', '천국환송', '별세', '발인'],
      svg: '<path d="M12 21v-8"/><path d="M8 5.5c0 4.2 1.8 7.5 4 7.5s4-3.3 4-7.5l-2 2-2-3-2 3z"/><path d="M12 17.5c-2.2 0-4.2-1-5.2-3 2.2 0 4.2 1 5.2 3zM12 18.5c2.2 0 4.2-1 5.2-3-2.2 0-4.2 1-5.2 3z"/>' },
    { words: ['성탄', '크리스마스', '대림'],
      svg: '<path d="M12 2.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/><path d="M12 8l-4.5 6h2.5l-4 5.5h12l-4-5.5h2.5z"/><path d="M12 19.5V22"/>' },
    { words: ['부활'],
      svg: '<path d="M3 20.5h18"/><path d="M5 20.5V14a7 7 0 0114 0v6.5"/><path d="M9.5 20.5V17a2.5 2.5 0 015 0v3.5"/><path d="M19.5 4.5l1-1M21 8h1.5M16 3V1.5"/>' },
    { words: ['추수감사', '감사절', '맥추'],
      svg: '<path d="M12 21.5V7"/><path d="M12 7c-1.8-1-2.8-2.8-2.8-4.8 1.8 1 2.8 2.8 2.8 4.8zM12 7c1.8-1 2.8-2.8 2.8-4.8-1.8 1-2.8 2.8-2.8 4.8z"/><path d="M12 12c-2.4-.8-3.9-2.6-3.9-4.8 2.4.8 3.9 2.6 3.9 4.8zM12 12c2.4-.8 3.9-2.6 3.9-4.8-2.4.8-3.9 2.6-3.9 4.8z"/><path d="M12 17c-2.4-.8-3.9-2.6-3.9-4.8 2.4.8 3.9 2.6 3.9 4.8zM12 17c2.4-.8 3.9-2.6 3.9-4.8-2.4.8-3.9 2.6-3.9 4.8z"/>' },
    { words: ['세례', '입교', '유아세례'],
      svg: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/><path d="M9 14.5a3 3 0 003 3"/>' },
    { words: ['결혼', '혼인', '약혼'],
      svg: '<circle cx="9" cy="14.5" r="5"/><circle cx="15" cy="14.5" r="5"/><path d="M10.5 5l1.5-2 1.5 2-1.5 2z"/>' },
    { words: ['출산', '백일', '돌잔치', '탄생', '득남', '득녀'],
      svg: '<path d="M4 11h12a6 6 0 01-12 0z"/><path d="M4 11a6 6 0 0111.5-2.3"/><path d="M16 11l2.5-4H21"/><circle cx="7" cy="19.5" r="1.6"/><circle cx="14" cy="19.5" r="1.6"/>' },
    { words: ['수련회', '캠프', '성경학교', '수양회', '야유회'],
      svg: '<path d="M2.5 20.5L12 4l9.5 16.5z"/><path d="M12 4v16.5"/><path d="M9 20.5l3-5.5 3 5.5"/>' },
    { words: ['기도회', '기도', '금식', '철야', '새벽기도'],
      svg: '<path d="M12 3.5v10"/><path d="M12 3.5c-1.2 0-2.2 1-2.4 2.6L9 12l-3.5 3.5v5"/><path d="M12 3.5c1.2 0 2.2 1 2.4 2.6L15 12l3.5 3.5v5"/>' },
    { words: ['바자', '나눔', '구제', '봉사', '섬김', '선물'],
      svg: '<path d="M4 10.5h16v10H4zM3 7.5h18v3H3zM12 7.5v13"/><path d="M12 7.5c-1.4-2.8-5-3-5-1.2S10 7.5 12 7.5zm0 0c1.4-2.8 5-3 5-1.2S14 7.5 12 7.5z"/>' },
    { words: ['모임', '구역', '소그룹', '목장', '셀', '친교', '교제', '식사', '회의'],
      svg: '<circle cx="6" cy="8" r="2.2"/><circle cx="12" cy="5.8" r="2.2"/><circle cx="18" cy="8" r="2.2"/><path d="M3 15h18"/><path d="M6.5 15v5.5M17.5 15v5.5"/><path d="M3.5 13c.4-1.4 1.3-2.2 2.5-2.2s2.1.8 2.5 2.2M9.5 12c.4-1.6 1.3-2.4 2.5-2.4s2.1.8 2.5 2.4M15.5 13c.4-1.4 1.3-2.2 2.5-2.2s2.1.8 2.5 2.2"/>' }
  ];
  function newsIcon(n) {
    var title = String(n[2] || '');
    for (var i = 0; i < NEWS_WORD_ICON.length; i++) {
      if (NEWS_WORD_ICON[i].words.some(function (w) { return title.indexOf(w) >= 0; })) return NEWS_WORD_ICON[i].svg;
    }
    return NEWS_ICON[n[1]] || NEWS_ICON[''];
  }
  function newsThumb(n) {
    var icon = newsIcon(n);
    var src = photoSrc(n[4], 400);
    return '<div class="news-thumb" data-tag="' + esc(n[1] || '') + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true">' + icon + '</svg>' +
      (src ? '<button type="button" class="news-thumb-img" data-news-photo="' + esc(photoSrc(n[4], 2000)) + '" data-news-title="' + esc(n[2]) + '" aria-label="' + esc(n[2]) + ' 사진 크게 보기"><img src="' + esc(src) + '" alt="" loading="lazy" referrerpolicy="no-referrer" data-fallback="hide"></button>' : '') +
    '</div>';
  }

  function renderNews() {
    var targets = document.querySelectorAll('[data-news]');
    if (!targets.length) return;
    loadSheet('news').then(function (res) {
      var items = res.rows
        .filter(function (r) { return r[2]; })
        .sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])); });
      targets.forEach(function (el) {
        var limit = parseInt(el.getAttribute('data-news'), 10) || items.length;
        el.innerHTML = items.length
          ? items.slice(0, limit).map(function (n) {
              return '<article class="news-item">' +
                '<div class="date">' + esc(String(n[0]).replace(/^\d{4}[-.\/]\s*/, '')) + '</div>' +
                '<div class="news-body">' + (n[1] ? '<span class="tag" data-tag="' + esc(n[1]) + '">' + esc(n[1]) + '</span>' : '') +
                '<h3>' + esc(n[2]) + '</h3><p>' + esc(n[3]) + '</p></div>' + newsThumb(n) +
              '</article>';
            }).join('')
          : '<p class="lead">아직 등록된 소식이 없습니다.</p>';
        if (res.sample) el.insertAdjacentHTML('beforeend', sampleNote('소식'));
        bindPhotoFallback(el);
        el.querySelectorAll('[data-news-photo]').forEach(function (b) {
          b.addEventListener('click', function () { openViewer(b.getAttribute('data-news-title'), [b.getAttribute('data-news-photo')]); });
        });
      });
    }).catch(function () { targets.forEach(loadError); });
  }

  /* ---------- 유튜브 ---------- */
  var YT_LABEL = { live: '생중계', worship: '주일오전예배', praiseWorship: '주일오후찬양예배', friday: '금요심야기도회', series: '설교 시리즈', praise: '찬양' };

  function ytSrc(kind) {
    var y = S.youtube || {};
    if (kind === 'live') return y.channelId ? 'https://www.youtube.com/embed/live_stream?channel=' + encodeURIComponent(y.channelId) : '';
    var id = y.playlists && y.playlists[kind];
    // 주일예배 재생목록이 없으면 채널 ID만으로 '채널의 최신 업로드 영상'을 보여 줌
    // (채널 ID 'UCxxxx'의 업로드 목록은 'UUxxxx')
    if (!id && kind === 'worship' && /^UC[\w-]{22}$/.test(y.channelId || '')) id = 'UU' + y.channelId.slice(2);
    return id ? 'https://www.youtube.com/embed/videoseries?list=' + encodeURIComponent(id) : '';
  }

  function setVideo(el, kind) {
    var src = ytSrc(kind);
    if (src) src += (src.indexOf('?') >= 0 ? '&' : '?') + 'enablejsapi=1&origin=' + encodeURIComponent(location.origin);
    el.innerHTML = src
      ? '<iframe src="' + esc(src) + '" title="' + esc(YT_LABEL[kind]) + ' 영상" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>'
      : placeholder(YT_LABEL[kind] + ' 영상 자리', '유튜브 채널을 연결하면 이곳에 자동으로 나타납니다.');
  }

  /* ---------- 설교 다시보기 (시트: 날짜 | 제목 | 본문 | 설교자 | 영상 링크 | 시작 시간 | 끝 시간) ----------
   * 끝 시간이 있으면 그 지점에서 소리·화면이 서서히 꺼지고 멈춤 (아래 playWithFade)
   * 방법 A: 생중계 영상 링크 + 설교 시작 시간 → 설교 부분부터 재생
   * 방법 B: 스튜디오에서 잘라 낸 영상 링크, 시작 시간 비움 → 처음부터 재생
   */
  function youtubeId(u) {
    u = String(u || '').trim();
    var m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
    if (m) return m[1];
    return /^[\w-]{11}$/.test(u) ? u : '';
  }

  /* '42:10', '1:02:30', '42분 10초', '1시간 2분', '2530'(초), 링크 안의 t=2530 / t=42m10s 모두 허용 */
  function toSeconds(v) {
    v = String(v || '').trim();
    if (!v) return 0;
    if (/^\d+$/.test(v)) return parseInt(v, 10);
    if (/^\d+(:\d{1,2}){1,2}$/.test(v)) {
      var parts = v.split(':').map(function (n) { return parseInt(n, 10); });
      // 시트가 '42:10'을 42시간 10분('42:10:00')으로 바꾼 경우: 예배 영상은 4시간을 넘지 않으므로 분:초로 봄
      if (parts.length === 3 && parts[0] >= 4 && parts[2] === 0) parts = [parts[0], parts[1]];
      return parts.reduce(function (acc, n) { return acc * 60 + n; }, 0);
    }
    var h = v.match(/(\d+)\s*(?:시간|h)/i), mi = v.match(/(\d+)\s*(?:분|m(?!s))/i), s = v.match(/(\d+)\s*(?:초|s)/i);
    if (h || mi || s) return (h ? +h[1] * 3600 : 0) + (mi ? +mi[1] * 60 : 0) + (s ? +s[1] : 0);
    return 0;
  }

  function startFromLink(u) {
    var m = String(u || '').match(/[?&#](?:t|start)=([\dhms]+)/i);
    return m ? toSeconds(m[1]) : 0;
  }

  function fmtTime(sec) {
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  }

  // 12-10 시트를 예배별 탭 3개로 나눔: 탭이 곧 예배 종류 (H열 '예배'는 참고용)
  var SERMON_TABS = [['sermons', 'worship'], ['praiseSermons', 'praiseWorship'], ['fridaySermons', 'friday']];
  function sermonRows() {
    return Promise.all(SERMON_TABS.map(function (t) {
      return loadSheet(t[0]).then(function (res) { res.kind = YT_LABEL[t[1]]; return res; })
        .catch(function () { return { rows: [], sample: false, kind: YT_LABEL[t[1]] }; });
    })).then(function (all) {
      var items = [];
      all.forEach(function (res) {
        if (res.sample) return;
        res.rows.filter(function (r) { return r[1] || youtubeId(r[4]); }).forEach(function (r) {
          items.push({
            date: r[0], title: r[1], text: r[2], preacher: r[3],
            id: youtubeId(r[4]),
            start: toSeconds(r[5]) || startFromLink(r[4]),
            end: toSeconds(r[6]),
            kind: res.kind
          });
        });
      });
      items.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      return { items: items, sample: all.every(function (r) { return r.sample; }) };
    });
  }

  function playSermon(el, s, autoplay) {
    if (!s.id) {
      el.innerHTML = placeholder(s.title, '시트에 유튜브 영상 링크를 넣으면 이곳에서 재생됩니다.');
      return;
    }
    // 12-10 시작 시간만 있어도 플레이어로 재생해 정확한 초로 맞춤 (유튜브 start 값은 가까운 장면 경계로 몇 초 어긋날 수 있음)
    // 12-10 모든 영상을 같은 플레이어로 재생 (시간 표시·시작/끝 시간 적용)
    playWithFade(el, s, autoplay);
  }

  function plainSermon(el, s, autoplay) {
    var src = 'https://www.youtube.com/embed/' + encodeURIComponent(s.id) + '?rel=0' +
      (s.start ? '&start=' + s.start : '') + (autoplay ? '&autoplay=1' : '');
    el.innerHTML = '<iframe src="' + esc(src) + '" title="' + esc(s.title) + ' 설교 영상" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
  }

  /* ---------- 설교 끝에서 페이드아웃 ----------
   * 시트의 '끝 시간'이 있으면 유튜브 플레이어 API로 재생 위치를 지켜보다가,
   * 끝나기 FADE_SEC초 전부터 소리를 줄이고 화면을 어둡게 한 뒤 멈추고 안내 카드를 띄움.
   * (아이폰은 브라우저에서 음량 조절이 막혀 있어 화면만 어두워짐)
   */
  var FADE_SEC = 5;
  var ytApi = null;
  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (!ytApi) {
      ytApi = new Promise(function (resolve, reject) {
        var prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = function () { if (prev) prev(); resolve(); };
        var tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.onerror = reject;
        document.head.appendChild(tag);
        setTimeout(reject, 10000);
      });
    }
    return ytApi;
  }

  function playWithFade(el, s, autoplay) {
    el.innerHTML =
      '<div class="yt-slot"></div>' +
      '<div class="yt-veil" aria-hidden="true"></div>' +
      '<div class="yt-clock" aria-hidden="true" hidden></div>' +
      '<div class="yt-endcard" hidden>' +
        '<p class="yt-end-title">설교가 끝났습니다</p>' +
        '<p class="yt-end-sub">' + esc(s.title) + '</p>' +
        '<div class="yt-end-btns">' +
          '<button type="button" class="btn btn-primary" data-replay>설교 다시 보기</button>' +
          '<a class="btn btn-outline" href="https://www.youtube.com/watch?v=' + encodeURIComponent(s.id) + '" target="_blank" rel="noopener">예배 전체 보기</a>' +
        '</div>' +
      '</div>';
    var slot = el.querySelector('.yt-slot'), veil = el.querySelector('.yt-veil'), card = el.querySelector('.yt-endcard');
    var clock = el.querySelector('.yt-clock');

    loadYouTubeApi().then(function () {
      var timer = null, fading = false, done = false, baseVol = 100, aligned = !s.start;
      var player = new window.YT.Player(slot, {
        videoId: s.id,
        playerVars: { start: s.start || 0, rel: 0, playsinline: 1, autoplay: autoplay ? 1 : 0 },
        events: {
          onStateChange: function (e) {
            if (e.data === window.YT.PlayerState.PLAYING) {
              // 처음 재생될 때 시작 시간과 1초 넘게 다르면 정확히 그 초로 옮김
              if (!aligned) { aligned = true; if (Math.abs(player.getCurrentTime() - s.start) > 1) player.seekTo(s.start, true); }
              if (!timer) timer = setInterval(tick, 200);
            }
            else if (timer && e.data !== window.YT.PlayerState.BUFFERING) { clearInterval(timer); timer = null; }
          }
        }
      });
      var frame = player.getIframe && player.getIframe();
      if (frame) frame.title = s.title + ' 설교 영상';
      // 12-10 재생 중 지금 시간 표시 (영상 전체 기준 시:분:초, 끝 시간이 있으면 함께)
      var clockTimer = setInterval(function () {
        var f = player.getIframe && player.getIframe();
        if (!f || !document.body.contains(f)) { clearInterval(clockTimer); return; }
        if (!player.getCurrentTime || !player.getPlayerState) return;
        var st = player.getPlayerState();
        if (st === -1 || st === 5) { clock.hidden = true; return; }   // 아직 재생 전
        var now = Math.floor(player.getCurrentTime());
        var tot = s.end > s.start ? s.end : Math.floor(player.getDuration ? player.getDuration() : 0);
        clock.textContent = fmtTime(now) + (tot ? ' / ' + fmtTime(tot) : '');
        clock.hidden = false;
      }, 500);

      function setVeil(o) { veil.style.opacity = String(o); }
      function tick() {
        // 다른 영상으로 바뀌어 이 플레이어가 화면에서 사라졌으면 감시 중지
        var f = player.getIframe && player.getIframe();
        if (!f || !document.body.contains(f)) { clearInterval(timer); timer = null; return; }
        if (done || !(s.end > s.start)) return;   // 끝 시간이 없으면 영상 끝까지
        var left = s.end - player.getCurrentTime();
        if (left <= 0) { finish(); return; }
        if (left <= FADE_SEC) {
          if (!fading) { fading = true; baseVol = player.getVolume() || 100; }
          var k = left / FADE_SEC;
          player.setVolume(Math.round(baseVol * k));
          setVeil(1 - k);
        } else if (fading) {            // 재생 막대를 앞으로 되돌린 경우
          fading = false; player.setVolume(baseVol); setVeil(0);
        }
      }
      function finish() {
        done = true;
        clearInterval(timer); timer = null;
        player.pauseVideo();
        setVeil(1);
        veil.classList.add('blocking');
        card.hidden = false;
      }
      card.querySelector('[data-replay]').addEventListener('click', function () {
        done = false; fading = false;
        card.hidden = true;
        veil.classList.remove('blocking');
        setVeil(0);
        player.setVolume(baseVol);
        player.seekTo(s.start || 0, true);
        player.playVideo();
      });
    }).catch(function () { plainSermon(el, s, autoplay); });
  }

  function sermonMeta(s) {
    return [s.date, s.text, s.preacher].filter(Boolean).map(esc).join(' · ');
  }

  /* ---------- 영상 아래 한 줄: 예배 종류 · 설교 제목 · 설교자 ----------
   * 시트 예배별 탭(주일오전예배·주일오후찬양예배·금요심야기도회)에 있는 영상이면 그 줄의 제목·설교자, 없으면 유튜브 영상 제목을 씀
   */
  // 예배 종류 · 설교제목(설교본문) · 설교자. 한 줄에 안 들어가면 fitCaption이 예배 종류 → 본문 순서로 뺌
  // 날짜 · 예배 종류 · 설교제목(설교본문) · 설교자. 한 줄에 안 들어가면 fitCaption이 예배 종류 → 본문 순서로 뺌 (날짜는 늘 보임)
  function capDate(d) {
    var m = String(d || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
    return m ? m[1] + '.' + ('0' + m[2]).slice(-2) + '.' + ('0' + m[3]).slice(-2) : '';
  }
  function capHTML(kind, title, text, preacher, date) {
    var d = capDate(date);
    return (d ? '<span class="cap-date">' + esc(d) + '</span> ' : '') +
      (kind ? '<span class="cap-kind">' + esc(kind) + (title || preacher ? ' · ' : '') + '</span>' : '') +
      (title ? '<b class="cap-title">' + esc(title) + '</b>' : '') +
      (title && text ? '<span class="cap-text">(' + esc(text) + ')</span>' : '') +
      (preacher ? '<span class="cap-who"> · ' + esc(preacher) + '</span>' : '');
  }
  function fitCaption(cap) {
    cap.classList.remove('no-kind', 'no-text');
    cap.title = cap.textContent;
    if (cap.scrollWidth <= cap.clientWidth + 1) return;
    if (cap.querySelector('.cap-title')) cap.classList.add('no-kind');
    if (cap.scrollWidth > cap.clientWidth + 1) cap.classList.add('no-text');
  }
  function setCaption(cap, kind, title, text, preacher, date) {
    cap.innerHTML = capHTML(kind, title, text, preacher, date);
    fitCaption(cap);
  }
  var capResize;
  window.addEventListener('resize', function () {
    clearTimeout(capResize);
    capResize = setTimeout(function () { document.querySelectorAll('.video-cap').forEach(fitCaption); }, 150);
  });
  function attachCaption(iframe, cap, kind) {
    if (!iframe || !cap) return;
    setCaption(cap, kind);
    Promise.all([loadYouTubeApi(), sermonRows().catch(function () { return { items: [] }; })]).then(function (res) {
      var items = res[1].items;
      var p = new YT.Player(iframe, { events: { onReady: function () {
        if (cap.getAttribute('data-cap-fixed')) return;
        var d = (p.getVideoData && p.getVideoData()) || {};
        if (!d.video_id) return;
        var s = items.filter(function (x) { return x.id === d.video_id; })[0];
        if (s && s.title) setCaption(cap, kind, s.title, s.text, s.preacher, s.date);
        else setCaption(cap, kind, d.title);
      } } });
    }).catch(function () {});
  }

  /* ---------- 영상 칸 = 대표 그림 + 오른쪽 아래 '재생' 표시 (12-10 B안) ----------
   * 유튜브 창을 바로 띄우면 채널 아이콘·제목·빨간 버튼·'다음에서 보기'가 그림 위에 겹침.
   * 처음엔 대표 그림만 보여 주고, 누르면 그 자리에서 유튜브가 재생됨. 페이지도 빨리 열림.
   */
  var plCache = {};
  function playlistIds(list) {          // 재생목록의 영상 ID 목록(위에서부터 순서대로)
    if (!plCache[list]) {
      plCache[list] = loadYouTubeApi().then(function () {
        return new Promise(function (resolve) {
          var box = document.createElement('div');
          box.style.cssText = 'position:absolute;left:-9999px;top:0;width:320px;height:180px;';
          var d = document.createElement('div');
          box.appendChild(d); document.body.appendChild(box);
          var done = false;
          function finish(ids) { if (done) return; done = true; try { p.destroy(); } catch (e) {} box.remove(); resolve(ids || []); }
          var p = new YT.Player(d, {
            playerVars: { listType: 'playlist', list: list },
            events: {
              onReady: function () {
                var ids = (p.getPlaylist && p.getPlaylist()) || [];
                var v = (p.getVideoData && p.getVideoData()) || {};
                finish(ids.length ? ids : (v.video_id ? [v.video_id] : []));
              },
              onError: function () { finish([]); }
            }
          });
          setTimeout(function () { finish([]); }, 20000);
        });
      }).catch(function () { return []; });
    }
    return plCache[list];
  }
  var titleCache = {};
  function ytTitle(id) {                // 유튜브 영상 제목 (oEmbed)
    if (!titleCache[id]) {
      titleCache[id] = fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id))
        .then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { return j.title || ''; })
        .catch(function () { return ''; });
    }
    return titleCache[id];
  }
  var sermonItemsP;
  function sermonItems() {              // 시트 예배별 탭 3개 (예시 줄이면 빈 목록)
    if (!sermonItemsP) sermonItemsP = sermonRows().then(function (r) { return r.sample ? [] : r.items; }).catch(function () { return []; });
    return sermonItemsP;
  }
  function mountFace(el, id, label, onPlay) {
    el.innerHTML = '<button type="button" class="yt-face" aria-label="' + esc(label || '영상') + ' 재생">' +
      '<img src="https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/hqdefault.jpg" alt="" loading="lazy"><span class="yt-play">재생</span></button>';
    el.querySelector('.yt-face').addEventListener('click', function () {
      if (onPlay) onPlay(); else plainSermon(el, { id: id, title: label, start: 0 }, true);
    });
  }
  // 영상 아래 한 줄: 시트에 같은 영상이 있으면 시트 제목·본문·설교자, 없으면 유튜브 제목
  function fillCaption(cap, kind, id, items) {
    if (!cap) return;
    var s = items.filter(function (x) { return x.id === id; })[0];
    if (s && s.title) { setCaption(cap, kind, s.title, s.text, s.preacher, s.date); return; }
    setCaption(cap, kind, '', '', '', s && s.date);
    ytTitle(id).then(function (t) { if (t) setCaption(cap, kind, t); });   // 유튜브 제목에는 날짜가 들어 있음
  }
  // 재생목록의 n번째(0부터) 영상을 그림 칸으로. 시트에 시작·끝 시간이 있으면 누를 때 설교 부분만
  function faceFromPlaylist(el, cap, kind, list, n) {
    if (cap) cap.setAttribute('data-cap-fixed', '1');
    return Promise.all([playlistIds(list), sermonItems()]).then(function (res) {
      var id = res[0][n];
      if (!id) return false;
      var items = res[1];
      var s = items.filter(function (x) { return x.id === id; })[0] || { id: id, start: 0, end: 0 };
      mountFace(el, id, YT_LABEL[kind], function () { playSermon(el, s, true); });
      fillCaption(cap, YT_LABEL[kind], id, items);
      return true;
    });
  }

  /* 홈 주일오전예배 칸: '주일 오전예배' 재생목록의 최신 영상. 시트 예배별 탭에 같은 영상 링크가 있으면
   * 누를 때 그 줄의 시작·끝 시간으로 설교 부분만 재생(끝 5초 페이드). 없으면 영상 처음부터. */
  function renderLatestWorship(homeEl, list) {
    var cap = document.querySelector('[data-latest-sermon-caption]');
    faceFromPlaylist(homeEl, cap, 'worship', list, 0).then(function (ok) {
      if (!ok) setVideo(homeEl, 'worship');
    });
  }

  /* ---------- 관리자: 설교 시간 기록 도우미 (12-10) ----------
   * 재생목록의 최근 영상을 골라 보면서 '지금이 설교 시작/끝'을 누르면 시간이 적히고,
   * '한 줄 복사'를 눌러 시트의 그 예배 탭 맨 아래 빈 줄 A칸에 붙여 넣으면 됨.
   * 그 뒤로 홈·설교·영상의 그 영상 칸은 설교 부분만 재생(생중계 제외).
   */
  var TIMER_LISTS = ['worship', 'praiseWorship', 'friday'];
  function dateFromTitle(t) {
    var m = String(t || '').match(/(\d{4})\s*\.\s*(\d{1,2})\s*\.\s*(\d{1,2})/);
    return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : '';
  }
  function hms(sec) {                   // 시트용 0:42:10 (42:10은 시트가 42시간으로 바꿈)
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), x = sec % 60;
    return h + ':' + ('0' + m).slice(-2) + ':' + ('0' + x).slice(-2);
  }
  function renderSermonTimer() {
    var box = document.querySelector('[data-sermon-timer]');
    if (!box) return;
    var sel = box.querySelector('[data-t-video]'), link = box.querySelector('[data-t-link]');
    var stage = box.querySelector('[data-t-player]'), msg = box.querySelector('[data-t-msg]');
    var f = {}; ['date', 'title', 'text', 'preacher', 'start', 'end', 'kind'].forEach(function (k) { f[k] = box.querySelector('[data-t-' + k + ']'); });
    var player = null, curId = '', items = [];
    function say(t) { msg.textContent = t; }

    function load(id, kind, title) {
      curId = id;
      var s = items.filter(function (x) { return x.id === id; })[0];
      f.kind.value = (s && s.kind) || YT_LABEL[kind] || f.kind.value || YT_LABEL.worship;
      f.date.value = (s && s.date) || dateFromTitle(title) || '';
      f.title.value = (s && s.title) || ''; f.text.value = (s && s.text) || ''; f.preacher.value = (s && s.preacher) || '';
      f.start.value = s && s.start ? fmtTime(s.start) : ''; f.end.value = s && s.end ? fmtTime(s.end) : '';
      say(s ? '이미 시트에 기록된 영상입니다. 고치려면 시트의 그 줄을 고치세요.' : '영상을 보며 설교가 시작하는 곳에서 ‘지금이 설교 시작’을 누르세요.');
      stage.innerHTML = '<div></div>';
      loadYouTubeApi().then(function () {
        player = new YT.Player(stage.firstChild, { videoId: id, playerVars: { rel: 0, playsinline: 1, start: s && s.start ? s.start : 0 } });
      });
    }
    Promise.all([sermonItems()].concat(TIMER_LISTS.map(function (k) {
      var pl = S.youtube && S.youtube.playlists && S.youtube.playlists[k];
      return pl ? playlistIds(pl).then(function (ids) { return { kind: k, ids: ids.slice(0, 8) }; }) : { kind: k, ids: [] };
    }))).then(function (res) {
      items = res[0];
      var groups = res.slice(1).filter(function (g) { return g.ids.length; });
      return Promise.all(groups.map(function (g) {
        return Promise.all(g.ids.map(ytTitle)).then(function (titles) {
          return '<optgroup label="' + esc(YT_LABEL[g.kind]) + '">' + g.ids.map(function (id, i) {
            var done = items.some(function (x) { return x.id === id && x.start; });
            return '<option value="' + esc(id) + '" data-kind="' + g.kind + '" data-title="' + esc(titles[i]) + '">' + (done ? '✓ ' : '') + esc(titles[i] || id) + '</option>';
          }).join('') + '</optgroup>';
        });
      }));
    }).then(function (opts) {
      sel.innerHTML = '<option value="">— 영상을 고르세요 (✓ = 이미 기록됨) —</option>' + opts.join('');
    });

    sel.addEventListener('change', function () {
      var o = sel.selectedOptions[0];
      if (!o || !o.value) return;
      link.value = '';
      load(o.value, o.getAttribute('data-kind'), o.getAttribute('data-title'));
    });
    link.addEventListener('change', function () {
      var id = youtubeId(link.value);
      if (!id) { say('유튜브 영상 링크를 확인해 주세요.'); return; }
      sel.value = '';
      ytTitle(id).then(function (t) { load(id, '', t); });
    });
    function now() { return player && player.getCurrentTime ? Math.floor(player.getCurrentTime()) : 0; }
    box.querySelector('[data-t-mark-start]').addEventListener('click', function () {
      if (!curId) { say('먼저 영상을 고르세요.'); return; }
      f.start.value = fmtTime(now()); say('시작 ' + f.start.value + ' 기록. 설교가 끝나는 곳에서 ‘지금이 설교 끝’을 누르세요.');
    });
    box.querySelector('[data-t-mark-end]').addEventListener('click', function () {
      if (!curId) { say('먼저 영상을 고르세요.'); return; }
      f.end.value = fmtTime(now()); say('끝 ' + f.end.value + ' 기록. 아래 ‘시트에 붙일 한 줄 복사’를 누르세요.');
    });
    box.querySelectorAll('[data-t-seek]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!player || !player.seekTo) return;
        var v = b.getAttribute('data-t-seek');
        var to = v === 'start' ? toSeconds(f.start.value) : v === 'end' ? Math.max(0, toSeconds(f.end.value) - 10) : now() + (+v);
        player.seekTo(Math.max(0, to), true); player.playVideo();
      });
    });
    box.querySelector('[data-t-copy]').addEventListener('click', function () {
      if (!curId) { say('먼저 영상을 고르세요.'); return; }
      var st = toSeconds(f.start.value), en = toSeconds(f.end.value);
      if (!st) { say('설교 시작 시간을 먼저 기록하세요.'); return; }
      if (en && en <= st) { say('끝 시간이 시작 시간보다 뒤여야 합니다.'); return; }
      var row = [f.date.value, f.title.value, f.text.value, f.preacher.value, 'https://youtu.be/' + curId,
        hms(st), en ? hms(en) : '', f.kind.value].map(function (v) { return String(v).replace(/[\t\n]/g, ' '); }).join('\t');
      function ok() { say('복사했습니다. 시트 ‘' + f.kind.value + '’ 탭 맨 아래 빈 줄의 A칸을 누르고 붙여 넣기(⌘V 또는 Ctrl+V) 하세요. 이미 그 영상 줄이 있으면 그 줄의 시작·끝 칸만 고치세요.'); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(row).then(ok, fallback); else fallback();
      function fallback() {
        var ta = document.createElement('textarea'); ta.value = row; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); ok(); } catch (e) { say('복사가 안 되면 이 글을 직접 복사하세요: ' + row); }
        ta.remove();
      }
    });
  }

  function renderSermons() {
    // 홈: 설교 탭에 내용이 있으면 '최근 주일예배' 자리에 최신 설교(설교 부분부터)
    var homeEl = document.querySelector('[data-latest-sermon]');
    // 설교 페이지: 설교 다시보기 목록
    var listEl = document.querySelector('[data-sermon-list]');
    if (!homeEl && !listEl) return;

    sermonRows().then(function (res) {
      var items = res.items;
      var wl = (S.youtube && S.youtube.playlists && S.youtube.playlists.worship) || '';
      if (homeEl && wl) {
        // 재생목록이 있으면 renderVideos의 renderLatestWorship이 처리
      } else if (homeEl && items.length && !res.sample) {
        playSermon(homeEl, items[0], false);
        var cap = document.querySelector('[data-latest-sermon-caption]');
        if (cap) { cap.setAttribute('data-cap-fixed', '1'); setCaption(cap, items[0].kind, items[0].title, items[0].text, items[0].preacher, items[0].date); }
      }
      if (!listEl) return;
      var section = listEl.closest('[data-sermon-section]');
      if (!items.length) { if (section) section.style.display = 'none'; return; }

      var player = document.getElementById(listEl.getAttribute('data-sermon-list'));
      listEl.innerHTML = items.map(function (s, i) {
        return '<button type="button" class="sermon-item" data-i="' + i + '">' +
          '<span class="sermon-title">' + esc(s.title) + '</span>' +
          '<span class="sermon-meta">' + sermonMeta(s) + '</span>' +
          (s.start || s.end > s.start ? '<span class="sermon-start">▶ ' + fmtTime(s.start || 0) +
            (s.end > s.start ? ' ~ ' + fmtTime(s.end) : '부터') + '</span>' : '') +
        '</button>';
      }).join('') + (res.sample ? sampleNote('설교 목록') : '');

      listEl.querySelectorAll('.sermon-item').forEach(function (b) {
        b.addEventListener('click', function () {
          var s = items[+b.getAttribute('data-i')];
          document.querySelectorAll('[data-video-tabs] .tab').forEach(function (t) { t.setAttribute('aria-selected', 'false'); });
          listEl.querySelectorAll('.sermon-item').forEach(function (o) { o.classList.toggle('active', o === b); });
          player.hidden = false;
          playSermon(player, s, true);
          player.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      });
    }).catch(function () { if (listEl) loadError(listEl); });
  }

  /* ---------- 생중계: 방송 중일 때만 홈 맨 위에 크게 ----------
   * 채널의 live_stream 주소를 숨겨 둔 채 불러 보고, 영상이 잡히면(방송 중) 보여 줌.
   * 방송이 없으면 숨긴 채로 3분마다 다시 확인.
   * 주의: 유튜브에 '예약된 생방송'이 있으면 대기 화면이 잡혀 미리 나타날 수 있음.
   */
  var LIVE_RECHECK_MS = 3 * 60 * 1000;
  var LIVE_RETRY_MS = 30 * 1000;
  function renderLive() {
    var wrap = document.querySelector('[data-live-wrap]');
    var onAirs = document.querySelectorAll('[data-on-air]');
    var ch = (S.youtube || {}).channelId || '';
    if ((!wrap && !onAirs.length) || !/^UC[\w-]{22}$/.test(ch)) return;
    // 생중계 창이 없는 페이지(설교·영상)는 ON AIR 표시만 바꾸도록 화면 밖에서 확인만 함
    var probeOnly = !wrap;
    if (probeOnly) {
      wrap = document.createElement('div');
      wrap.className = 'live-wrap is-off';
      wrap.setAttribute('aria-hidden', 'true');
      wrap.innerHTML = '<div class="video" data-live-player></div>';
      document.body.appendChild(wrap);
    }
    var box = wrap.querySelector('[data-live-player]');
    // 생중계 창 대신 버튼+큰 화면이 든 영역(설교·영상): 확인은 화면 밖에서 하고, 방송 중이면 영역을 보이며 ON AIR 버튼을 누름
    var liveTab = !box && document.querySelector('[data-video-tabs] .tab[data-kind="live"]');
    var liveShown = false;
    var probing = false, nextCheck = null;
    if (!box) {
      var probeBox = document.createElement('div');
      probeBox.className = 'live-wrap is-off';
      probeBox.setAttribute('aria-hidden', 'true');
      probeBox.innerHTML = '<div class="video" data-live-player></div>';
      document.body.appendChild(probeBox);
      box = probeBox.querySelector('[data-live-player]');
    }
    function setOnAir(live) {
      onAirs.forEach(function (el) {
        el.classList.toggle('is-live', live);
        el.title = live ? '지금 생중계 중입니다' : '생중계 중이 아닙니다';
      });
    }
    function probe() {
      if (probing) return;
      probing = true;
      clearTimeout(nextCheck);
      loadYouTubeApi().then(function () {
        box.innerHTML = '<iframe src="https://www.youtube.com/embed/live_stream?channel=' + encodeURIComponent(ch) +
          '&enablejsapi=1&playsinline=1&rel=0&origin=' + encodeURIComponent(location.origin) +
          '" title="생중계 영상" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
        var settled = false, player;
        function result(live, retrySoon) {
          if (settled) return;
          settled = true;
          probing = false;
          if (live) {
            if (!probeOnly) { wrap.classList.remove('is-off'); wrap.removeAttribute('aria-hidden'); }
            if (liveTab) liveTab.click();
            liveShown = true;
            setOnAir(true);
            // 방송이 끝나면(재생 상태 '종료') 다시 숨김
            var watch = setInterval(function () {
              var st = player.getPlayerState ? player.getPlayerState() : -1;
              if (st === 0) { clearInterval(watch); hide(); }
            }, 30000);
            return;
          }
          hide(retrySoon);
        }
        function hide(retrySoon) {
          setOnAir(false);
          if (!liveTab) { wrap.classList.add('is-off'); wrap.setAttribute('aria-hidden', 'true'); }
          else if (liveShown && liveTab.getAttribute('aria-selected') === 'true') {
            // 설교·영상: 생중계를 보던 큰 화면만 닫음 (다른 버튼으로 보던 영상은 그대로)
            wrap.classList.add('is-off'); wrap.setAttribute('aria-hidden', 'true');
            document.getElementById('tabplayer').innerHTML = '';
            liveTab.setAttribute('aria-selected', 'false');
          }
          liveShown = false;
          try { player.destroy(); } catch (e) {}
          box.innerHTML = '';
          // 응답이 늦어 확인을 못 한 경우(휴대폰 느린 망 등)는 30초 뒤 다시, 방송이 없으면 3분 뒤 다시
          nextCheck = setTimeout(probe, retrySoon ? LIVE_RETRY_MS : LIVE_RECHECK_MS);
        }
        player = new YT.Player(box.firstChild, {
          events: {
            onReady: function () {
              setTimeout(function () {
                // 방송이 없으면 onError(150)가 오고, 방송 중이면 영상 ID가 잡힘
                var d = (player.getVideoData && player.getVideoData()) || {};
                result(!!d.video_id && !d.errorCode);
              }, 1500);
            },
            onError: function () { result(false); }
          }
        });
        setTimeout(function () { result(false, true); }, 25000);
      }).catch(function () {
        // API를 못 불러오면 생중계 칸은 숨긴 채로 두고 잠시 뒤 다시 시도
        probing = false;
        ytApi = null;
        nextCheck = setTimeout(probe, LIVE_RETRY_MS);
      });
    }
    // 휴대폰은 화면을 끄거나 다른 앱을 보는 동안 확인이 멈추므로, 다시 볼 때 바로 확인
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && !liveShown) probe();
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted && !liveShown) probe(); });
    probe();
  }

  /* ---------- 설교·영상: 재생목록의 최근 영상 3개를 한 줄로 ----------
   * 재생목록(없으면 채널 업로드 목록)의 1·2·3번째 영상을 각각 띄움.
   */
  var ROW_COUNT = 3;
  function renderVideoRows() {
    document.querySelectorAll('[data-yt-row]').forEach(function (row) {
      var kind = row.getAttribute('data-yt-row');
      var count = +row.getAttribute('data-count') || ROW_COUNT;
      var src = ytSrc(kind);
      if (!src) {
        row.classList.add('is-empty');
        row.innerHTML = '<div class="video">' + placeholder(YT_LABEL[kind] + ' 영상 자리', '유튜브 재생목록을 연결하면 최근 영상 ' + count + '개가 이곳에 나타납니다.') + '</div>';
        return;
      }
      var plist = S.youtube && S.youtube.playlists && S.youtube.playlists[kind];
      var list = plist || (src.match(/[?&]list=([^&]+)/) || [])[1];
      function iframeRow() {
        // videoseries 주소는 index를 무시하므로 listType=playlist 주소로 n번째 영상을 띄움
        var html = '';
        for (var i = 1; i <= count; i++) {
          html += '<div class="sermon-cell"><div class="video"><iframe src="' + esc('https://www.youtube.com/embed?listType=playlist&list=' + list + '&index=' + i + '&enablejsapi=1&origin=' + encodeURIComponent(location.origin)) + '" title="' + esc(YT_LABEL[kind]) + ' 최근 영상 ' + i + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>' +
            '<p class="video-cap"></p></div>';
        }
        row.innerHTML = html;
        row.querySelectorAll('.sermon-cell').forEach(function (cell) {
          attachCaption(cell.querySelector('iframe'), cell.querySelector('.video-cap'), YT_LABEL[kind]);
        });
      }
      if (!plist) { iframeRow(); return; }
      // 재생목록이 있으면 최근 영상 count개를 대표 그림 칸으로 (누르면 재생)
      var cells = '';
      for (var j = 0; j < count; j++) cells += '<div class="sermon-cell"><div class="video"></div><p class="video-cap"></p></div>';
      row.innerHTML = cells;
      playlistIds(plist).then(function (ids) {
        if (!ids.length) { iframeRow(); return; }
        row.querySelectorAll('.sermon-cell').forEach(function (cell, i) {
          if (!ids[i]) { cell.remove(); return; }
          faceFromPlaylist(cell.querySelector('.video'), cell.querySelector('.video-cap'), kind, plist, i);
        });
      });
    });
  }

  /* ---------- 설교 시리즈: 시트 '설교' 탭의 최근 설교 n개를 설교 부분만 ---------- */
  function renderSermonGrid() {
    var grid = document.querySelector('[data-sermon-grid]');
    if (!grid) return;
    var count = +grid.getAttribute('data-count') || 6;
    sermonRows().then(function (res) {
      var items = res.items.slice(0, count);
      if (!items.length) {
        grid.classList.add('is-empty');
        grid.innerHTML = '<div class="video">' + placeholder('설교 영상 자리', '시트 ‘설교’ 탭에 영상 링크와 시작·끝 시간을 넣으면 설교 부분만 이곳에 나타납니다.') + '</div>';
        return;
      }
      grid.innerHTML = items.map(function (s, i) {
        return '<div class="sermon-cell"><div class="video" data-sermon-cell="' + i + '"></div>' +
          '<p class="video-cap">' + capHTML(s.kind, s.title, s.text, s.preacher, s.date) + '</p></div>';
      }).join('') + (res.sample ? '<div class="sermon-sample">' + sampleNote('설교') + '</div>' : '');
      items.forEach(function (s, i) { playSermon(grid.querySelector('[data-sermon-cell="' + i + '"]'), s, false); });
      grid.querySelectorAll('.video-cap').forEach(fitCaption);
    }).catch(function () { loadError(grid); });
  }

  function renderVideos() {
    document.querySelectorAll('[data-youtube]').forEach(function (el) {
      var kind = el.getAttribute('data-youtube');
      var plist = kind !== 'live' && S.youtube && S.youtube.playlists && S.youtube.playlists[kind];
      if (plist) {                       // 재생목록 최신 영상을 대표 그림 칸으로 (12-10 B안)
        if (el.hasAttribute('data-latest-sermon') && kind === 'worship') { renderLatestWorship(el, plist); return; }
        var fcap = el.parentNode.querySelector('[data-yt-caption]');
        faceFromPlaylist(el, fcap, kind, plist, 0).then(function (ok) {
          if (ok) return;
          setVideo(el, kind);
          if (fcap) { fcap.removeAttribute('data-cap-fixed'); attachCaption(el.querySelector('iframe'), fcap, YT_LABEL[kind]); }
        });
        return;
      }
      setVideo(el, kind);
      var cap = el.parentNode.querySelector('[data-yt-caption]');
      if (cap) attachCaption(el.querySelector('iframe'), cap, YT_LABEL[kind]);
    });
    document.querySelectorAll('[data-video-tabs]').forEach(function (group) {
      var target = document.getElementById(group.getAttribute('data-video-tabs'));
      var tabs = group.querySelectorAll('.tab');
      tabs.forEach(function (t) {
        t.addEventListener('click', function () {
          tabs.forEach(function (o) { o.setAttribute('aria-selected', o === t ? 'true' : 'false'); });
          var lw = target.closest('[data-live-wrap]');   // 숨겨 둔 큰 화면이면 버튼을 누를 때 나타남
          if (lw) { lw.classList.remove('is-off'); lw.removeAttribute('aria-hidden'); }
          var tk = t.getAttribute('data-kind');
          var tpl = tk !== 'live' && S.youtube && S.youtube.playlists && S.youtube.playlists[tk];
          if (tpl) {                     // 12-10 재생목록 최신 영상을 설교 부분만 (시트에 시간이 있으면)
            target.innerHTML = '';
            Promise.all([playlistIds(tpl), sermonItems()]).then(function (res) {
              if (t.getAttribute('aria-selected') !== 'true') return;   // 그사이 다른 버튼을 눌렀으면 그만
              var id = res[0][0];
              if (!id) { setVideo(target, tk); return; }
              var s = res[1].filter(function (x) { return x.id === id; })[0] || { id: id, start: 0, end: 0 };
              playSermon(target, s, true);
            });
          } else setVideo(target, tk);
          if (history.replaceState) history.replaceState(null, '', '#' + t.getAttribute('data-kind'));
        });
      });
      if (group.hasAttribute('data-no-autostart')) return;   // 처음엔 큰 화면 없이 (생중계 때 renderLive가 ON AIR를 누름)
      var hash = location.hash.replace('#', '');
      var start = group.querySelector('.tab[data-kind="' + hash + '"]') || tabs[0];
      if (start) start.click();
    });
  }

  /* ---------- 주보 (구글 드라이브 폴더) ---------- */
  function bulletinUrl() {
    return S.bulletinFolderId ? 'https://drive.google.com/drive/folders/' + encodeURIComponent(S.bulletinFolderId) : '';
  }

  /* ---------- 주보 ----------
   * 시트 '주보' 탭(날짜 | 1쪽 | 2쪽 | …)의 가장 최근 줄의 사진들을 위아래로 꽉 차게 보여 줌.
   * 각 칸에는 '교회 주보' 폴더에 올린 JPG의 공유 링크를 붙여 넣음.
   * 탭이 비어 있으면 폴더 목록(바둑판)을 대신 보여 줌.
   */
  function renderBulletin() {
    var boxes = document.querySelectorAll('[data-bulletin]');
    if (!boxes.length) return;
    function folderView(el) {
      el.innerHTML = S.bulletinFolderId
        ? '<iframe src="https://drive.google.com/embeddedfolderview?id=' + encodeURIComponent(S.bulletinFolderId) + '#grid" title="주보 모음" loading="lazy"></iframe>'
        : placeholder('주보 모음 자리', '구글 드라이브 ‘주보’ 폴더를 연결하면, 폴더에 넣은 주보가 이곳에 바로 보입니다.');
    }
    var p = (S.sheets && S.sheets.bulletin) ? loadSheet('bulletin') : Promise.resolve({ rows: [] });
    p.then(function (res) {
      var rows = res.rows.filter(function (r) { return r.slice(1).some(Boolean); })
        .sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])); });
      boxes.forEach(function (el) {
        if (!rows.length) { folderView(el); return; }
        var r = rows[0];
        var pages = r.slice(1).map(function (v) { return photoSrc(v, 2000); }).filter(Boolean);
        el.classList.add('bulletin-pages');
        el.innerHTML = '<p class="bulletin-date">' + esc(r[0]) + ' 주보</p>' +
          pages.map(function (src, i) {
            return '<a href="' + esc(src) + '" target="_blank" rel="noopener" title="크게 보기">' +
              '<img src="' + esc(src) + '" alt="' + esc(r[0]) + ' 주보 ' + (i + 1) + '쪽" referrerpolicy="no-referrer"></a>';
          }).join('');
      });
    }).catch(function () { boxes.forEach(folderView); });
  }


  /* 섬기는 분들의 선교사 카드: 소식지가 있으면 이름을 눌러 최근 소식지를 크게 (바깥을 누르면 닫힘) */
  function latestLetter(rows, name) {
    var key = firstName(name);
    return key ? rows.filter(function (x) { return nameKey(x[1]).indexOf(key) >= 0; })[0] : null;
  }
  function linkMissionCards(root) {
    var cards = root.querySelectorAll('[data-mission]');
    if (!cards.length || !(S.sheets && S.sheets.missionNews)) return;
    loadSheet('missionNews').then(function (res) {
      var rows = res.rows.filter(function (r) { return r.slice(2).some(Boolean); })
        .sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])); });
      cards.forEach(function (card) {
        var name = card.getAttribute('data-mission');
        var r = latestLetter(rows, name);
        if (!r) return;
        var pages = r.slice(2).map(function (v) { return photoSrc(v, 2000); }).filter(Boolean);
        if (!pages.length) return;
        var h = card.querySelector('h3');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mission-name';
        btn.innerHTML = h.innerHTML;   // 12-04 '소식지 보기' 문구는 빼고 이름만 (누르면 열림)
        btn.setAttribute('aria-label', name + ' 최근 소식지 크게 보기');
        h.innerHTML = '';
        h.appendChild(btn);
        btn.addEventListener('click', function () {
          openViewer(String(name).replace(/\s*선교사\s*$/, '') + ' 선교사 · ' + r[0], pages);
        });
      });
    }).catch(function () {});
  }

  /* ---------- 선교사 소식 ----------
   * 박스: 시트 '섬기는분들'에서 구분이 '선교사'인 가정마다 하나 (이름 · 소개=사역지)
   * 소식: 시트 '선교사소식'(날짜 | 선교사 | 1쪽 | 2쪽 | …)에서 그 가정 이름이 들어간 가장 최근 줄
   * 박스에는 1쪽을 작게, 누르면 모든 쪽을 크게 (openViewer)
   */
  function nameKey(v) { return String(v || '').replace(/선교사|\s/g, ''); }
  function firstName(v) { return nameKey(String(v || '').split(/[\/,·&]/)[0]); }
  function renderMissionNews() {
    var boxes = document.querySelectorAll('[data-mission-news]');
    if (!boxes.length) return;
    var letters = (S.sheets && S.sheets.missionNews) ? loadSheet('missionNews') : Promise.resolve({ rows: [] });
    Promise.all([loadSheet('people'), letters]).then(function (res) {
      // 섬기는분들: 구분이 비면 위 줄과 같은 구분
      var last = '', families = [];
      res[0].rows.forEach(function (r) {
        var g = String(r[0] || '').trim() || last;
        if (!(r[1] || r[3])) return;
        last = g;
        if (g.indexOf('선교사') >= 0) families.push({ name: r[1], where: r[3] });
      });
      var rows = res[1].rows.filter(function (r) { return r.slice(2).some(Boolean); })
        .sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])); });
      // 섬기는분들에 선교사가 없으면 소식 시트의 이름으로 박스를 만듦
      if (!families.length) {
        rows.forEach(function (r) {
          if (!families.some(function (f) { return firstName(f.name) === firstName(r[1]); })) families.push({ name: r[1], where: '' });
        });
      }
      boxes.forEach(function (el) {
        if (!families.length) {
          el.innerHTML = placeholder('선교사 소식 자리', '시트 ‘섬기는분들’에 선교사를, ‘선교사소식’ 탭에 소식지 사진 링크를 넣으면 이곳에 보입니다.');
          return;
        }
        el.className = 'mission-grid';
        el.innerHTML = families.map(function (f, i) {
          var key = firstName(f.name);
          var r = rows.filter(function (x) { return key && nameKey(x[1]).indexOf(key) >= 0; })[0];
          var pages = r ? r.slice(2).map(function (v) { return photoSrc(v, 2000); }).filter(Boolean) : [];
          var head = '<h3>' + esc(String(f.name).replace(/\s*선교사\s*$/, '')) + ' 선교사</h3>' +
            (f.where ? '<p class="mission-where">' + esc(f.where) + '</p>' : '');
          if (!pages.length) {
            return '<div class="card mission-card">' + head + '<div class="mission-thumb is-empty">아직 올라온 소식이 없습니다</div></div>';
          }
          return '<div class="card mission-card">' + head +
            '<button type="button" class="mission-thumb" data-mission-open="' + i + '" aria-label="' + esc(f.name) + ' 소식지 크게 보기">' +
              '<img src="' + esc(pages[0]) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' +
              '<span class="mission-meta">' + esc(r[0]) + ' 소식 · ' + pages.length + '쪽 · 크게 보기</span>' +
            '</button></div>';
        }).join('');
        el.querySelectorAll('[data-mission-open]').forEach(function (b) {
          b.addEventListener('click', function () {
            var f = families[+b.getAttribute('data-mission-open')];
            var key = firstName(f.name);
            var r = rows.filter(function (x) { return nameKey(x[1]).indexOf(key) >= 0; })[0];
            openViewer(String(f.name).replace(/\s*선교사\s*$/, '') + ' 선교사 · ' + r[0],
              r.slice(2).map(function (v) { return photoSrc(v, 2000); }).filter(Boolean));
          });
        });
      });
    }).catch(function () { boxes.forEach(loadError); });
  }

  /* 사진 여러 장을 화면 가득 위아래로 보여 주는 창 (닫기: × 버튼, 바깥 누르기, Esc) */
  function openViewer(title, pages) {
    var v = document.createElement('div');
    v.className = 'viewer';
    v.setAttribute('role', 'dialog');
    v.setAttribute('aria-modal', 'true');
    v.setAttribute('aria-label', title);
    v.innerHTML = '<div class="viewer-bar"><span>' + esc(title) + '</span><button type="button" class="viewer-close" aria-label="닫기">×</button></div>' +
      '<div class="viewer-body">' + pages.map(function (src, i) {
        return '<img src="' + esc(src) + '" alt="' + esc(title) + ' ' + (i + 1) + '쪽" referrerpolicy="no-referrer">';
      }).join('') + '</div>';
    function close() { v.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    v.addEventListener('click', function (e) { if (e.target.tagName !== 'IMG' && e.target.tagName !== 'A') close(); });   // 소식지 그림 말고 여백(위 막대 포함)을 누르면 닫힘
    v.querySelector('.viewer-close').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    document.body.appendChild(v);
    v.querySelector('.viewer-close').focus();
    // 12-08 드라이브 파일이 PDF면 그 칸을 드라이브 보기 창으로 바꿈 → 여러 쪽이 순서대로 위아래로 보임
    v.querySelectorAll('.viewer-body img').forEach(function (img) {
      var m = /[?&]id=([\w-]+)/.exec(img.getAttribute('src') || '');
      if (!m || img.src.indexOf('drive.google.com/thumbnail') < 0) return;
      var id = decodeURIComponent(m[1]);
      isDrivePdf(id).then(function (pdf) {
        if (!pdf || !img.parentNode) return;
        var f = document.createElement('iframe');
        f.className = 'viewer-pdf';
        f.src = 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/preview';
        f.title = img.alt;
        f.setAttribute('allow', 'autoplay');
        var a = document.createElement('a');   // 보기 창이 안 열릴 때를 위한 바로가기
        a.className = 'viewer-pdf-link';
        a.href = 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/view';
        a.target = '_blank'; a.rel = 'noopener';
        a.textContent = 'PDF가 안 보이면 드라이브에서 열기';
        img.parentNode.insertBefore(a, img.nextSibling);
        img.parentNode.replaceChild(f, img);
      });
    });
  }
  // 드라이브 보기 페이지에 적힌 파일 종류로 PDF인지 확인 (한 번 확인한 파일은 기억)
  var pdfCheck = {};
  function isDrivePdf(id) {
    if (!pdfCheck[id]) {
      pdfCheck[id] = fetch('https://drive.google.com/file/d/' + encodeURIComponent(id) + '/preview')
        .then(function (r) { return r.ok ? r.text() : ''; })
        .then(function (t) { return t.indexOf('application/pdf') >= 0; })
        .catch(function () { return false; });
    }
    return pdfCheck[id];
  }

  /* ---------- 홈 아래 세 카드의 미리보기 그림 ----------
   * 주보: 시트 '주보' 최근 줄의 1쪽 / 앨범: 시트 '앨범대표'의 사진 3장 / 오시는 길: 작은 지도
   */
  function renderCardThumbs() {
    var boxes = document.querySelectorAll('[data-card-thumb]');
    if (!boxes.length) return;
    function img(src) { return '<img src="' + esc(src) + '" alt="" loading="lazy" referrerpolicy="no-referrer">'; }
    boxes.forEach(function (el) {
      var kind = el.getAttribute('data-card-thumb');
      if (kind === 'map') {
        var q = encodeURIComponent(S.mapAddress || S.address || '');
        if (q) el.innerHTML = '<iframe src="https://maps.google.com/maps?q=' + q + '&z=15&output=embed" title="" tabindex="-1" loading="lazy"></iframe>';
        return;
      }
      var key = kind === 'bulletin' ? 'bulletin' : 'albumCover';
      if (!(S.sheets && S.sheets[key])) return;
      loadSheet(key).then(function (res) {
        var rows = res.rows.filter(function (r) { return r.some(Boolean); });
        if (kind === 'bulletin') {
          var r = rows.slice().sort(function (a, b) { return String(b[0]).localeCompare(String(a[0])); })[0];
          var src = r && photoSrc(r[1], 800);
          if (src) el.innerHTML = img(src);
        } else {
          var srcs = rows.map(function (r) { return photoSrc(r[0], 600); }).filter(Boolean).slice(0, 3);
          if (srcs.length) { el.classList.add('is-trio'); el.innerHTML = srcs.map(img).join(''); }
        }
      }).catch(function () {});
    });
  }

  /* ---------- 교회 앨범: 구글 드라이브 '앨범' 폴더의 사진을 바로 보여 줌 ---------- */
  function renderAlbum() {
    document.querySelectorAll('[data-album]').forEach(function (el) {
      el.innerHTML = S.albumFolderId
        ? '<iframe src="https://drive.google.com/embeddedfolderview?id=' + encodeURIComponent(S.albumFolderId) + '#grid" title="교회 앨범" loading="lazy"></iframe>'
        : placeholder('교회 앨범 자리', '구글 드라이브 ‘앨범’ 폴더를 연결하면, 폴더에 넣은 사진이 이곳에 바로 보입니다.');
    });
  }

  /* ---------- 링크 연결 ---------- */
  function linkValue(key) {
    // 'list:재생목록이름' → 그 재생목록 페이지, 없으면 채널의 동영상 목록 (각 줄의 '더 보기')
    if (key.indexOf('list:') === 0) {
      var y = S.youtube || {}, pl = y.playlists && y.playlists[key.slice(5)];
      if (pl) return 'https://www.youtube.com/playlist?list=' + encodeURIComponent(pl);
      var ch = safeUrl(y.channelUrl);
      return ch ? ch.replace(/\/+$/, '') + '/videos' : '';
    }
    switch (key) {
      case 'bulletinFolder': return bulletinUrl();
      case 'missionFolder': return S.missionFolderId ? 'https://drive.google.com/drive/folders/' + encodeURIComponent(S.missionFolderId) : '';
      case 'photoFolder': return S.photoFolderId ? 'https://drive.google.com/drive/folders/' + encodeURIComponent(S.photoFolderId) : '';
      case 'sheetEdit': return safeUrl(S.admin && S.admin.sheetEditUrl);
      case 'formEdit': return safeUrl(S.admin && S.admin.formEditUrl);
      case 'responsesSheet': return safeUrl(S.admin && S.admin.responsesSheetUrl) || safeUrl(S.admin && S.admin.formEditUrl);
      case 'youtubeStudio': return 'https://studio.youtube.com/';
      case 'youtubeChannel': return safeUrl(S.youtube && S.youtube.channelUrl);
      default: return safeUrl(S[key]);
    }
  }

  function renderLinks() {
    document.querySelectorAll('[data-link]').forEach(function (a) {
      var url = linkValue(a.getAttribute('data-link'));
      if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.removeAttribute('aria-disabled'); }
      else {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled', 'true');
        a.title = '연결 준비 중';
        if (a.hasAttribute('data-hide-empty')) a.style.display = 'none';
      }
    });

    var addr = encodeURIComponent(S.mapAddress || S.address || '');
    document.querySelectorAll('[data-map]').forEach(function (el) {
      el.innerHTML = '<iframe src="https://maps.google.com/maps?q=' + addr + '&z=16&output=embed" title="교회 위치 지도" loading="lazy"></iframe>';
    });
    document.querySelectorAll('[data-naver-map]').forEach(function (a) { a.href = 'https://map.naver.com/p/search/' + addr; });
    document.querySelectorAll('[data-kakao-map]').forEach(function (a) { a.href = 'https://map.kakao.com/?q=' + addr; });
  }

  /* ---------- 첫 화면: 시편 23편 화면과 비전 그림을 5초마다 돌아가며 ---------- */
  var HERO_SEC = 5;
  function initHeroSlides() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var slides = hero.querySelectorAll('.hero-slide');
    if (!slides.length) return;
    var total = slides.length + 1, cur = 0, timer;
    var dots = document.createElement('div');
    dots.className = 'hero-dots';
    for (var i = 0; i < total; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', (i + 1) + '번째 화면');
      b.addEventListener('click', (function (n) { return function () { show(n); start(); }; })(i));
      dots.appendChild(b);
    }
    hero.appendChild(dots);
    function show(n) {
      cur = n;
      slides.forEach(function (el, k) { el.classList.toggle('is-on', k + 1 === n); });
      Array.prototype.forEach.call(dots.children, function (b, k) { b.setAttribute('aria-current', k === n ? 'true' : 'false'); });
    }
    function start() {
      clearInterval(timer);
      timer = setInterval(function () { show((cur + 1) % total); }, HERO_SEC * 1000);
    }
    show(0);
    start();
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderHeader();
    renderFooter();
    fillText();
    initHeroSlides();
    renderWorship();
    renderHistory();
    renderPeople();
    renderNews();
    renderVideos();
    renderVideoRows();
    renderSermonGrid();
    renderLive();
    renderSermons();
    renderSermonTimer();
    renderBulletin();
    renderMissionNews();
    renderCardThumbs();
    renderAlbum();
    renderLinks();
  });
})();

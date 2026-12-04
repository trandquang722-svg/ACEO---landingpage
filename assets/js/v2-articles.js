/* ==========================================================================
   ACEO v2 — Authentic Articles, Press & Partners Dataset + Shared Renderers
   Used by both `gioi-thieu.html` and `index.html`.
   Exposes:
     - window.ACEO_ARTICLES (12 verified authentic ACEO articles & media)
     - window.ACEO_ARTICLE_CATEGORIES
     - window.ACEO_PARTNERS (19 verified institutions & enterprises)
     - window.renderAceoArticles(containerOrId, opts)
     - window.renderAceoPartners(containerOrId, opts)
   ========================================================================== */

(function (global) {
  'use strict';

  var ARTICLE_CATEGORIES = [
    { id: 'all', label: 'Tất cả' },
    { id: 'hoat-dong', label: 'Tin hoạt động' },
    { id: 'kien-thuc', label: 'Kiến thức quản trị' },
    { id: 'video', label: 'Video' }
  ];

  var ARTICLES = [
    {
      id: 'vawr-tap-huan',
      category: 'hoat-dong',
      categoryLabel: 'Tin hoạt động',
      source: 'Triển khai thực tế · Viện KHTL Việt Nam',
      date: '12/10/2022',
      title: 'Tập huấn sử dụng phần mềm ACEO tại các đơn vị trực thuộc Viện Khoa học Thủy lợi Việt Nam',
      summary: 'Chương trình đào tạo và triển khai đồng bộ nền tảng điều hành số giúp các viện nghiên cứu chuẩn hóa xử lý văn bản, giao việc và lịch công tác tuần trên cả máy tính lẫn di động.',
      image: 'assets/images/media/training-vawr.png',
      imageAlt: 'Buổi tập huấn sử dụng phần mềm quản trị ACEO tại các đơn vị trực thuộc Viện Khoa học Thủy lợi Việt Nam',
      url: 'https://aceo.com.vn/tin-tuc/tin-hoat-dong/tap-huan-su-dung-phan-mem-aceo-tai-cac-don-vi-truc-thuoc-vien-khoa-hoc-thuy-loi-viet-nam',
      ctaLabel: 'Đọc bài viết',
      featured: true
    },
    {
      id: 'tan-hoang-phat',
      category: 'hoat-dong',
      categoryLabel: 'Tin hoạt động',
      source: 'Câu chuyện khách hàng · Ngành Xây dựng',
      date: '14/10/2022',
      title: 'Công ty Thiết kế & Đầu tư Xây dựng Tân Hoàng Phát ứng dụng phần mềm quản trị ACEO',
      summary: 'Hợp nhất tiến độ công trình, hồ sơ hợp đồng thi công và tài liệu thiết kế trên ACEO giúp Tân Hoàng Phát chấm dứt thất lạc hồ sơ giữa văn phòng và công trường.',
      image: 'assets/images/media/client-tan-hoang-phat.png',
      imageAlt: 'Công ty TNHH Thiết kế và Đầu tư Xây dựng Tân Hoàng Phát triển khai phần mềm ACEO',
      url: 'https://aceo.com.vn/tin-tuc/tin-hoat-dong/cong-ty-tnhh-thiet-ke-va-dau-tu-xay-dung-tan-hoang-phat-ung-dung-phan-mem-quan-tri-doanh-nghiep-thong-minh-aceo',
      ctaLabel: 'Đọc bài viết',
      featured: true
    },
    {
      id: 'bni-dragon-titan',
      category: 'hoat-dong',
      categoryLabel: 'Tin hoạt động',
      source: 'Sự kiện kết nối · BNI Dragon',
      date: '28/03/2023',
      title: 'ACEO đồng hành Nhà tài trợ Titan tại Ngày hội kết nối kinh doanh BNI Dragon',
      summary: 'Tại diễn đàn doanh nhân BNI Dragon, đội ngũ ACEO chia sẻ bài toán giải phóng lãnh đạo khỏi vận hành thủ công thông qua lộ trình chuẩn hóa quy trình trước khi số hóa.',
      image: 'assets/images/media/event-bni-keynote.png',
      imageAlt: 'TS. Nguyễn Quốc Hiệp chia sẻ chuyên đề Giải phóng lãnh đạo tại sự kiện BNI Dragon',
      url: 'https://aceo.com.vn/tin-tuc/tin-hoat-dong/aceo-han-hanh-la-nha-tai-tro-titan---su-kien-bni-dragon---ngay-hoi-ket-noi-kinh-doanh-ngay-28-03-2023',
      ctaLabel: 'Đọc bài viết',
      featured: true
    },
    {
      id: 'luat-phan-anh',
      category: 'hoat-dong',
      categoryLabel: 'Tin hoạt động',
      source: 'Chuyển đổi số · Ngành Luật',
      date: '20/06/2023',
      title: 'Luật Phan Anh ứng dụng công nghệ nắm bắt cơ hội chuyển đổi số ngành luật cùng ACEO',
      summary: 'Đáp ứng yêu cầu chặt chẽ về bảo mật và tiến độ pháp lý, Công ty Luật Phan Anh chuẩn hóa lưu trữ hồ sơ vụ việc, điều phối lịch làm việc và phân công luật sư trên ACEO.',
      image: 'assets/images/media/news-luat-phan-anh.png',
      imageAlt: 'Công ty Luật Phan Anh chuyển đổi số quản trị hồ sơ pháp lý cùng phần mềm ACEO',
      url: 'https://aceo.com.vn/tin-tuc/tin-hoat-dong/luat-phan-anh-ung-dung-cong-nghe-de-nam-bat-co-hoi-chuyen-doi-so-nganh-luat',
      ctaLabel: 'Đọc bài viết',
      featured: true
    },
    {
      id: 'email-ten-mien',
      category: 'kien-thuc',
      categoryLabel: 'Kiến thức quản trị',
      source: 'Kiến thức quản trị · Email doanh nghiệp',
      date: '20/02/2023',
      title: 'Tại sao Email theo tên miền thương hiệu lại quan trọng đối với doanh nghiệp?',
      summary: 'Phân tích giá trị của hệ thống Email tên miền riêng đối với uy tín giao dịch, bảo mật thông tin nội bộ và khả năng kế thừa dữ liệu xuyên suốt khi thay đổi nhân sự.',
      image: 'assets/images/media/news-email-ten-mien.jpg',
      imageAlt: 'Hệ thống Email tên miền riêng và lưu trữ đám mây bảo mật của ACEO',
      url: 'https://aceo.com.vn/tin-tuc/kien-thuc-quan-tri/tai-sao-email-theo-ten-mien-thuong-hieu-lai-quan-trong-doi-voi-doanh-nghiep',
      ctaLabel: 'Đọc bài viết',
      featured: true
    },
    {
      id: 'youtube-aceovn',
      category: 'video',
      categoryLabel: 'Video',
      source: 'Phóng sự VTC10 & YouTube @ACEOVN',
      date: 'Kênh chính thức',
      title: 'Hệ thống phóng sự truyền thông và video hướng dẫn nghiệp vụ vận hành phần mềm ACEO',
      summary: 'Tổng hợp phóng sự truyền hình, chuyên đề chia sẻ từ chuyên gia quản trị, câu chuyện triển khai khách hàng và hướng dẫn thao tác chi tiết trọn bộ 15 phân hệ ACEO.',
      image: 'assets/images/media/event-showcase.png',
      imageAlt: 'Đại diện Công ty Cổ phần Công nghệ ACEO trả lời phỏng vấn trên truyền hình VTC10',
      url: 'https://www.youtube.com/@ACEOVN',
      ctaLabel: 'Xem kênh Video',
      featured: true
    },
    {
      id: 'chuyen-doi-so-doanh-nghiep',
      category: 'kien-thuc',
      categoryLabel: 'Kiến thức quản trị',
      source: 'Kiến thức quản trị · Chuyển đổi số',
      date: '11/06/2023',
      title: 'Chuyển đổi số trong doanh nghiệp quan trọng như thế nào?',
      summary: 'Hợp nhất thông tin và nguồn lực vận hành vào một nền tảng duy nhất thay vì phần mềm rời rạc giúp doanh nghiệp minh bạch số liệu và ra quyết định nhanh hơn.',
      image: 'assets/images/media/news-chuyen-doi-so.png',
      imageAlt: 'Minh họa chuyển đổi số doanh nghiệp hợp nhất trên nền tảng ACEO',
      url: 'https://aceo.com.vn/tin-tuc/kien-thuc-quan-tri/chuyen-doi-so-trong-doanh-nghiep-nam-2023-quan-trong-nhu-the-nao-',
      ctaLabel: 'Đọc bài viết',
      featured: false
    },
    {
      id: 'tu-tai-lieu-truc-tuyen',
      category: 'kien-thuc',
      categoryLabel: 'Kiến thức quản trị',
      source: 'Kiến thức quản trị · Tủ tài liệu số',
      date: '28/05/2023',
      title: 'Gia tăng nhu cầu sử dụng phần mềm quản lý Tủ tài liệu trực tuyến',
      summary: 'Vì sao doanh nghiệp và tổ chức hiện đại chuyển dịch từ sổ sách giấy sang kho tài liệu điện tử tập trung, phân quyền chặt chẽ và tra cứu tức thời trên mọi thiết bị.',
      image: 'assets/images/media/news-tu-tai-lieu.png',
      imageAlt: 'Hệ thống quản lý tủ tài liệu điện tử trực tuyến bảo mật cho doanh nghiệp',
      url: 'https://aceo.com.vn/tin-tuc/kien-thuc-quan-tri/gia-tang-nhu-cau-su-dung-phan-mem-quan-ly-tu-tai-lieu-truc-tuyen',
      ctaLabel: 'Đọc bài viết',
      featured: false
    },
    {
      id: 'giao-tiep-doanh-nghiep',
      category: 'kien-thuc',
      categoryLabel: 'Kiến thức quản trị',
      source: 'Kiến thức quản trị · Phối hợp nhóm',
      date: '20/05/2023',
      title: 'Phần mềm cải thiện hoạt động giao tiếp và phối hợp công việc doanh nghiệp',
      summary: 'Gắn trực tiếp trao đổi công việc, tệp đính kèm và mốc hoàn thành vào từng đầu việc cụ thể giúp loại bỏ trôi thông tin và nâng cao trách nhiệm liên phòng ban.',
      image: 'assets/images/media/news-giao-tiep.png',
      imageAlt: 'Cải thiện giao tiếp và phối hợp công việc nội bộ trong doanh nghiệp',
      url: 'https://aceo.com.vn/tin-tuc/kien-thuc-quan-tri/phan-mem-cai-thien-hoat-dong-giao-tiep-doanh-nghiep',
      ctaLabel: 'Đọc bài viết',
      featured: false
    },
    {
      id: 'meo-quan-ly-thoi-gian',
      category: 'kien-thuc',
      categoryLabel: 'Kiến thức quản trị',
      source: 'Kiến thức quản trị · Năng suất',
      date: '21/04/2023',
      title: '3 mẹo để sử dụng hiệu quả quỹ thời gian làm việc',
      summary: 'Phương pháp sắp xếp ưu tiên nhiệm vụ, thiết lập lịch làm việc khoa học và theo dõi hạn chót rõ ràng giúp đội ngũ làm việc chủ động và giảm áp lực tăng ca.',
      image: 'assets/images/media/news-thoi-gian.png',
      imageAlt: 'Ba phương pháp quản lý quỹ thời gian làm việc hiệu quả cho đội ngũ doanh nghiệp',
      url: 'https://aceo.com.vn/tin-tuc/kien-thuc-quan-tri/3-meo-de-su-dung-hieu-qua-quy-thoi-gian-lam-viec',
      ctaLabel: 'Đọc bài viết',
      featured: false
    },
    {
      id: 'quy-trinh-tu-ho-so',
      category: 'kien-thuc',
      categoryLabel: 'Kiến thức quản trị',
      source: 'Kiến thức quản trị · Quy trình hồ sơ',
      date: '13/04/2023',
      title: 'Quy trình quản lý tài liệu trên Tủ hồ sơ điện tử tối ưu nhất hiện nay',
      summary: 'Hướng dẫn tổ chức cây thư mục theo cơ quan – phòng ban – dự án, thiết lập quyền xem sửa và lưu vết cập nhật giúp quản lý hồ sơ doanh nghiệp khoa học, bảo mật.',
      image: 'assets/images/media/news-quy-trinh-ho-so.png',
      imageAlt: 'Quy trình chuẩn hóa quản lý hồ sơ trên Tủ tài liệu điện tử ACEO',
      url: 'https://aceo.com.vn/tin-tuc/kien-thuc-quan-tri/quy-trinh-quan-ly-tai-lieu-tren-tu-ho-so-dien-tu-toi-uu-nhat-hien-nay',
      ctaLabel: 'Đọc bài viết',
      featured: false
    },
    {
      id: 'ctv-kinh-doanh',
      category: 'hoat-dong',
      categoryLabel: 'Tin hoạt động',
      source: 'Mạng lưới đối tác · ACEO',
      date: '22/06/2022',
      title: 'Mở rộng mạng lưới Cộng tác viên & Đối tác kinh doanh phần mềm ACEO toàn quốc',
      summary: 'Công ty Cổ phần Công nghệ ACEO phát triển mạng lưới đối tác và cộng tác viên triển khai nhằm lan tỏa giải pháp quản trị doanh nghiệp đồng bộ tới cộng đồng SME Việt Nam.',
      image: 'assets/images/media/team-aceo.png',
      imageAlt: 'Đội ngũ chuyên gia và đối tác triển khai của Công ty Cổ phần Công nghệ ACEO',
      url: 'https://aceo.com.vn/tin-tuc/tin-tuyen-dung/tuyen-dung-cong-tac-vien-kinh-doanh-phan-mem-aceo',
      ctaLabel: 'Đọc bài viết',
      featured: false
    }
  ];

  var PARTNERS = [
    { name: 'Viện Khoa học Thủy lợi Việt Nam', group: 'Viện nghiên cứu', logo: 'assets/images/partners/vien-khoa-hoc-thuy-loi-viet-nam.png' },
    { name: 'Hội Đập lớn và Phát triển Nguồn nước VN', group: 'Hiệp hội chuyên ngành', logo: 'assets/images/partners/hoi-dap-lon-viet-nam.png' },
    { name: 'Phòng TN Trọng điểm Quốc gia Sông biển', group: 'Viện nghiên cứu', logo: 'assets/images/partners/phong-thi-nghiem-trong-diem-qg.png' },
    { name: 'Viện Thủy Công', group: 'Viện nghiên cứu', logo: 'assets/images/partners/vien-thuy-cong.png' },
    { name: 'Viện Kỹ thuật Biển', group: 'Viện nghiên cứu', logo: 'assets/images/partners/vien-ky-thuat-bien.png' },
    { name: 'Viện Khoa học Thủy lợi Miền Nam', group: 'Viện nghiên cứu', logo: 'assets/images/partners/vien-khtl-mien-nam.png' },
    { name: 'Viện Bơm và Thiết bị Thủy lợi', group: 'Viện nghiên cứu', logo: 'assets/images/partners/vien-bom-thiet-bi-thuy-loi.png' },
    { name: 'Viện Kinh tế và Quản lý Thủy lợi', group: 'Viện nghiên cứu', logo: 'assets/images/partners/vien-kinh-te-ql-thuy-loi.png' },
    { name: 'Viện Nước, Tưới tiêu và Môi trường', group: 'Viện nghiên cứu', logo: 'assets/images/partners/vien-nuoc-tuoi-tieu-moi-truong.png' },
    { name: 'Viện Thủy điện và Năng lượng Tái tạo', group: 'Viện nghiên cứu', logo: 'assets/images/partners/vien-thuy-dien-nltt.png' },
    { name: 'Viện Sinh thái và Bảo vệ Công trình', group: 'Viện nghiên cứu', logo: 'assets/images/partners/vien-sinh-thai-bvct.png' },
    { name: 'Trung tâm Công nghệ Phần mềm Thủy lợi', group: 'Trung tâm công nghệ', logo: 'assets/images/partners/tt-cnpm-thuy-loi.png' },
    { name: 'Trung tâm Tư vấn Quản lý Thủy nông', group: 'Trung tâm tư vấn', logo: 'assets/images/partners/tt-tu-van-thuy-nong.png' },
    { name: 'Công ty Xây dựng Tân Hoàng Phát', group: 'Doanh nghiệp', logo: 'assets/images/partners/tan-hoang-phat.png' },
    { name: 'Công ty Xây dựng và Thiết kế Luxhouse', group: 'Doanh nghiệp', logo: 'assets/images/partners/luxhouse.png' },
    { name: 'Autech Việt Nam', group: 'Doanh nghiệp', logo: 'assets/images/partners/autech.png' },
    { name: 'Công ty TNHH Lamore', group: 'Doanh nghiệp', logo: 'assets/images/partners/lamore.png' },
    { name: 'Công ty TNHH Hiroshu Sport', group: 'Doanh nghiệp', logo: 'assets/images/partners/hiroshu.png' },
    { name: 'Đơn vị Quản lý và Khai thác Cửa Đạt', group: 'Đơn vị vận hành', logo: 'assets/images/partners/cua-dat.png' }
  ];

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolveContainer(containerOrId) {
    if (!containerOrId) return null;
    if (typeof containerOrId === 'string') {
      var selector = containerOrId.charAt(0) === '#' ? containerOrId.slice(1) : containerOrId;
      return document.getElementById(selector) || document.querySelector(containerOrId);
    }
    return containerOrId;
  }

  function countByCategory(catId) {
    if (catId === 'all') return ARTICLES.length;
    var count = 0;
    for (var i = 0; i < ARTICLES.length; i++) {
      if (ARTICLES[i].category === catId) count++;
    }
    return count;
  }

  function renderArticleCard(item) {
    var isVideo = item.category === 'video';
    var playOverlay = isVideo
      ? '<span class="v2-press-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="8 5 19 12 8 19 8 5"/></svg></span>'
      : '';
    var arrowSvg = '<svg class="v2-press-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 11.5 11.5 4.5"/><path d="M6 4.5h5.5V10"/></svg>';

    return (
      '<article class="v2-press-card" data-category="' + escapeHtml(item.category) + '">' +
        '<a class="v2-press-card__link" href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener noreferrer">' +
          '<div class="v2-press-card__media">' +
            '<img class="v2-press-card__img" src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.imageAlt || item.title) + '" loading="lazy" width="500" height="343">' +
            '<span class="v2-press-badge v2-press-badge--' + escapeHtml(item.category) + '">' + escapeHtml(item.categoryLabel) + '</span>' +
            playOverlay +
          '</div>' +
          '<div class="v2-press-card__body">' +
            '<div class="v2-press-card__meta">' +
              '<span class="v2-press-card__source">' + escapeHtml(item.source) + '</span>' +
              '<span class="v2-press-card__date mono">' + escapeHtml(item.date) + '</span>' +
            '</div>' +
            '<h3 class="v2-press-card__title">' + escapeHtml(item.title) + '</h3>' +
            '<p class="v2-press-card__summary">' + escapeHtml(item.summary) + '</p>' +
            '<div class="v2-press-card__foot">' +
              '<span class="v2-press-card__cta">' + escapeHtml(item.ctaLabel || 'Đọc bài viết') + arrowSvg + '</span>' +
            '</div>' +
          '</div>' +
        '</a>' +
      '</article>'
    );
  }

  function renderAceoArticles(containerOrId, opts) {
    var root = resolveContainer(containerOrId);
    if (!root) return null;

    var options = opts || {};
    var showFilters = options.showFilters !== false;
    var showCount = options.showCount !== false;
    var activeCategory = options.initialCategory || 'all';
    var limit = typeof options.limit === 'number' && options.limit > 0 ? options.limit : null;

    function getFiltered(catId) {
      var list = catId === 'all'
        ? ARTICLES.slice()
        : ARTICLES.filter(function (a) { return a.category === catId; });
      if (limit && catId === 'all') {
        return list.slice(0, limit);
      }
      return list;
    }

    function paint() {
      var list = getFiltered(activeCategory);
      var filterHtml = '';

      if (showFilters) {
        var buttons = ARTICLE_CATEGORIES.map(function (cat) {
          var isActive = cat.id === activeCategory;
          var cnt = countByCategory(cat.id);
          return (
            '<button type="button" class="v2-press-pill' + (isActive ? ' is-active' : '') + '" ' +
              'data-press-filter="' + escapeHtml(cat.id) + '" ' +
              'aria-pressed="' + (isActive ? 'true' : 'false') + '">' +
              escapeHtml(cat.label) + ' <span class="v2-press-pill__count">(' + cnt + ')</span>' +
            '</button>'
          );
        }).join('');

        var countText = 'Hiển thị ' + list.length + ' / ' + ARTICLES.length + ' bài viết chính thức';
        filterHtml =
          '<div class="v2-press-toolbar">' +
            '<div class="v2-press-filters" role="group" aria-label="Lọc danh mục bài viết về ACEO">' +
              buttons +
            '</div>' +
            (showCount ? '<span class="v2-press-count mono" data-press-count>' + escapeHtml(countText) + '</span>' : '') +
          '</div>';
      }

      var cardsHtml = list.map(renderArticleCard).join('');
      root.innerHTML =
        filterHtml +
        '<div class="v2-press-grid" data-press-grid>' + cardsHtml + '</div>';

      root.dataset.aceoMounted = '1';

      if (showFilters) {
        var btns = root.querySelectorAll('[data-press-filter]');
        for (var i = 0; i < btns.length; i++) {
          btns[i].addEventListener('click', function (ev) {
            var target = ev.currentTarget;
            var nextCat = target.getAttribute('data-press-filter') || 'all';
            if (nextCat === activeCategory) return;
            activeCategory = nextCat;
            paint();
          });
        }
      }
    }

    paint();
    return {
      count: ARTICLES.length,
      setCategory: function (catId) {
        activeCategory = catId || 'all';
        paint();
      }
    };
  }

  function renderAceoPartners(containerOrId, opts) {
    var root = resolveContainer(containerOrId);
    if (!root) return null;

    var options = opts || {};
    var showSummary = options.showSummary !== false;

    var researchCount = 0;
    var businessCount = 0;
    for (var i = 0; i < PARTNERS.length; i++) {
      if (PARTNERS[i].group === 'Doanh nghiệp' || PARTNERS[i].group === 'Đơn vị vận hành') {
        businessCount++;
      } else {
        researchCount++;
      }
    }

    var summaryHtml = showSummary
      ? '<div class="v2-partners-bar">' +
          '<span class="v2-partners-stat"><strong>' + PARTNERS.length + '</strong> cơ quan, viện nghiên cứu &amp; doanh nghiệp tiêu biểu</span>' +
          '<div class="v2-partners-chips">' +
            '<span class="v2-partner-chip v2-partner-chip--inst">' + researchCount + ' Viện &amp; Trung tâm nghiên cứu</span>' +
            '<span class="v2-partner-chip v2-partner-chip--biz">' + businessCount + ' Doanh nghiệp &amp; Đơn vị vận hành</span>' +
          '</div>' +
        '</div>'
      : '';

    var itemsHtml = PARTNERS.map(function (p) {
      var isBiz = p.group === 'Doanh nghiệp' || p.group === 'Đơn vị vận hành';
      return (
        '<figure class="v2-partner-card">' +
          '<div class="v2-partner-card__logo-wrap">' +
            '<img class="v2-partner-card__logo" src="' + escapeHtml(p.logo) + '" alt="Logo ' + escapeHtml(p.name) + '" loading="lazy" width="120" height="56">' +
          '</div>' +
          '<figcaption class="v2-partner-card__cap">' +
            '<span class="v2-partner-card__tag ' + (isBiz ? 'is-biz' : 'is-inst') + '">' + escapeHtml(p.group) + '</span>' +
            '<span class="v2-partner-card__name">' + escapeHtml(p.name) + '</span>' +
          '</figcaption>' +
        '</figure>'
      );
    }).join('');

    root.innerHTML =
      summaryHtml +
      '<div class="v2-partners-grid">' + itemsHtml + '</div>';

    root.dataset.aceoMounted = '1';
    return { count: PARTNERS.length };
  }

  function autoMount() {
    var articleNodes = document.querySelectorAll('[data-aceo-articles]');
    for (var i = 0; i < articleNodes.length; i++) {
      var el = articleNodes[i];
      if (el.dataset.aceoMounted === '1') continue;
      var limitAttr = parseInt(el.getAttribute('data-limit') || '', 10);
      renderAceoArticles(el, {
        showFilters: el.getAttribute('data-show-filters') !== 'false',
        initialCategory: el.getAttribute('data-category') || 'all',
        limit: isNaN(limitAttr) ? null : limitAttr
      });
    }

    var partnerNodes = document.querySelectorAll('[data-aceo-partners]');
    for (var j = 0; j < partnerNodes.length; j++) {
      var pel = partnerNodes[j];
      if (pel.dataset.aceoMounted === '1') continue;
      renderAceoPartners(pel, {
        showSummary: pel.getAttribute('data-show-summary') !== 'false'
      });
    }
  }

  global.ACEO_ARTICLES = ARTICLES;
  global.ACEO_ARTICLE_CATEGORIES = ARTICLE_CATEGORIES;
  global.ACEO_PARTNERS = PARTNERS;
  global.renderAceoArticles = renderAceoArticles;
  global.renderAceoPartners = renderAceoPartners;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoMount);
  } else {
    autoMount();
  }
})(window);

import { create } from "zustand";

export type Language = "vi" | "en";

export const translations = {
  vi: {
    // Navigation
    home: "Trang chủ",
    analysis: "Phân tích tôm",
    techConsulting: "Tư vấn kỹ thuật",
    history: "Lịch sử",
    ponds: "Quản lý ao",
    products: "Sản phẩm",
    matchingProducts: "Xem sản phẩm theo kết quả",
    about: "Giới thiệu",
    admin: "Quản trị",
    startAnalysis: "Bắt đầu phân tích",
    profile: "Hồ sơ",
    security: "Bảo mật",
    logout: "Đăng xuất",
    userRole: "Người dùng",
    adminRole: "Quản trị viên",
    darkTheme: "Tối",
    lightTheme: "Sáng",
    adminPortal: "Admin Portal ↗",
    openMenu: "Mở menu",

    // Dashboard Hero & Stats
    heroBadge: "Nhận diện từ ảnh",
    heroTitle: "Tư vấn, Phân Tích nhận diện tôm và quản lý, nhật ký nuôi tôm",
    heroSubtitle: "Tải ảnh để nhận gợi ý loài tôm, hỏi trợ lý AI về kết quả và lưu ảnh vào hồ sơ vụ nuôi.",
    scanNowBtn: "Phân tích ảnh tôm",
    viewHistoryBtn: "Xem lịch sử phân tích",
    supportedSpeciesTitle: "Các nhóm tôm được hỗ trợ",
    supportedSpeciesSubtitle: "Xem các nhóm tôm hệ thống có thể gợi ý từ ảnh.",
    recentScansTitle: "Phân tích gần đây",
    noHistoryText: "Chưa có lượt quét nào. Hãy bấm 'Bắt đầu phân tích' để thử ngay!",
    timeJustNow: "vừa xong",
    accuracyTop: "Tính từ các lượt phân tích đã lưu",
    liveCameraReady: "Sẵn sàng quét qua Camera",
    fastInference: "Phản hồi dưới 0.1s",

    // Dashboard Features Section
    featuresBadge: "TÍNH NĂNG NỔI BẬT",
    featuresTitle: "Từ ảnh tôm đến nhật ký ao nuôi",
    featuresSubtitle: "Xem kết quả nhận diện, trao đổi với trợ lý và theo dõi từng vụ nuôi.",
    feat1Title: "Nhận diện tôm từ ảnh",
    feat1Desc: "Xem loài gợi ý và điểm phân loại. Hệ thống báo chưa xác định khi thông tin từ ảnh chưa đủ.",
    feat2Title: "Hỏi Trợ lý AI",
    feat2Desc: "Mở cuộc trò chuyện từ kết quả phân tích và gửi kèm ảnh đã lưu để hỏi về đặc điểm nhìn thấy.",
    feat3Title: "Quản lý ao và nhật ký nuôi",
    feat3Desc: "Liên kết kết quả đã lưu vào vụ nuôi mới và ghi nhật ký cho ăn, chăm sóc và chất lượng nước.",

    // Dashboard Live Demo & Steps
    demoBadge: "TRẢI NGHIỆM NGAY",
    demoTitle: "Thử phân tích ảnh tôm",
    demoSubtitle: "Chọn ảnh tôm rõ nét để xem hệ thống gợi ý loài nào.",
    demoDrag: "Kéo thả ảnh vào đây",
    demoOr: "hoặc",
    demoChoose: "Chọn ảnh từ máy",
    demoFormats: "Hỗ trợ: JPG, PNG, WEBP | Dung lượng tối đa: 10MB",
    analysisInfo: "Thông tin phân tích",
    shrimpSpecies: "Loài tôm",
    analysisTime: "Thời gian phân tích",
    imageSize: "Kích thước ảnh",
    demoNote:
      "Kết quả được dựa trên mô hình AI và có thể thay đổi tùy theo chất lượng hình ảnh.",
    stepsBadge: "QUY TRÌNH HOẠT ĐỘNG",
    stepsTitle: "Chỉ 3 bước đơn giản",
    stepsSubtitle: "Tải ảnh, xem kết quả và chọn việc cần làm tiếp.",
    step1Badge: "Tải dữ liệu",
    step1Title: "1. Tải ảnh tôm",
    step1Desc:
      "Tải lên ảnh chụp rõ nét tôm thương phẩm hoặc chụp trực tiếp tại bờ ao bằng camera di động.",
    step1Ready: "Sẵn sàng",
    step1Action: "Trải nghiệm tải ảnh ngay",
    step2Badge: "Phân tích ảnh",
    step2Title: "2. AI phân tích",
    step2Desc: "Hệ thống kiểm tra ảnh có tôm hay không và gợi ý nhóm tôm khi đủ căn cứ.",
    step2Action: "Xem mô phỏng quét AI",
    step3Badge: "Kết quả phân tích",
    step3Title: "3. Nhận kết quả",
    step3Desc: "Xem gợi ý của hệ thống, hỏi trợ lý hoặc dùng kết quả đã lưu để mở vụ nuôi.",
    step3Action: "Xem chi tiết báo cáo",

    // Analysis Modal (Scanner)
    scannerTitle: "Nhận diện tôm qua ảnh",
    scannerSubtitle: "Tải ảnh lên hoặc chụp ảnh tôm để phân tích.",
    uploadTab: "Tải ảnh lên",
    cameraTab: "Chụp từ Camera",
    quickSamples: "Hoặc chọn ảnh mẫu thử nghiệm nhanh:",
    dragDropText: "Kéo thả ảnh vào đây, hoặc",
    browseFile: "duyệt file từ máy",
    analyzing: "Đang phân tích ảnh tôm…",
    startScanBtn: "Phân tích ảnh",
    groupSpeciesLegend: "Số đếm theo giống và khung hiển thị",
    groupSpeciesCount: "Số đếm theo giống",
    groupNoDetections: "Chưa nhận diện được giống tôm nào trong ảnh.",
    groupNoSelection: "Chưa chọn giống tôm nào.",
    groupEstimatedCount: "Kết quả ước tính",
    groupHistorySaveFailed: "Chưa lưu được kết quả nhóm vào Lịch sử.",
    groupReviewedCount: "Số đếm sau chỉnh sửa",
    groupLabeledCount: "Có nhãn",
    groupUnidentifiedCount: "Chưa xác định giống",
    groupUnknownSpecies: "Chưa rõ giống",
    groupVisibleCount: "Đang hiện",
    groupReviewBoxes: "Rà soát khung",
    groupFinishReview: "Xong",
    groupBoxToReview: "Khung cần sửa",
    groupBoxSpecies: "Giống tôm",
    groupChooseSpecies: "Chọn giống tôm",
    groupRemoveBox: "Bỏ khung",
    groupAddBox: "Thêm khung",
    groupCancelAdd: "Hủy thêm",
    groupFirstCorner: "Chọn giống rồi bấm vào góc đầu tiên của khung quanh con tôm.",
    groupSecondCorner: "Bấm góc đối diện để hoàn tất khung.",
    scanImageAlt: "Ảnh tôm đã tải lên",
    scanImageTooLarge: "Ảnh vượt quá 15 MB. Hãy chọn ảnh nhỏ hơn hoặc chụp ở độ phân giải thấp hơn.",
    changeImage: "Đổi ảnh khác",
    resultTitle: "Kết quả phân tích ảnh",
    confidence: "Độ tin cậy",
    scientificName: "Tên khoa học",
    commercialGrade: "Chuẩn phân loại",
    sizeEstimate: "Kích cỡ ước tính",
    biologicalDescription: "Đặc điểm sinh học nhận dạng",
    reScan: "Quét ảnh khác",
    saveHistory: "Đã lưu vào lịch sử",
    capturePhoto: "Chụp ảnh này",
    switchCamera: "Đổi Camera",
    switchToRearCamera: "Chuyển sang camera sau",
    switchToFrontCamera: "Chuyển sang camera trước",
    cameraSwitchUnavailable: "Không đổi được camera. Bạn vẫn có thể chụp bằng camera hiện tại.",
    cameraPermissionErr:
      "Không thể truy cập camera. Vui lòng cấp quyền máy ảnh trên trình duyệt.",

    // Chat Page
    chatTitle: "Trợ lý AI Thủy sản",
    chatSubtitle:
      "Tư vấn kỹ thuật nuôi, nhận dạng giống và bệnh lý trên tôm 24/7",
    chatPlaceholder:
      "Hỏi trợ lý AI về kỹ thuật nuôi, nhận biết giống tôm, dịch bệnh...",
    sendBtn: "Gửi",
    clearChat: "Làm mới hội thoại",
    botWelcome:
      "Xin chào! Tôi là Trợ lý AI chuyên ngành tôm thủy sản. Bạn cần hỗ trợ gì về kỹ thuật nuôi, môi trường nước hay nhận dạng giống tôm hôm nay?",

    // Auth Pages
    loginTitle: "Đăng nhập",
    loginSubtitle: "Truy cập tài khoản để sử dụng đầy đủ tính năng của hệ thống shrimpAI",
    emailLabel: "Email",
    passwordLabel: "Mật khẩu",
    loginBtn: "Đăng nhập",
    registerTitle: "Đăng ký",
    registerSubtitle: "Tạo tài khoản mới để bắt đầu sử dụng hệ thống shrimpAI",
    nameLabel: "Họ và tên",
    registerBtn: "Đăng ký tài khoản",
    hasAccount: "Đã có tài khoản?",
    noAccount: "Chưa có tài khoản?",
    signInNow: "Đăng nhập ngay",
    registerNow: "Đăng ký ngay",
    orSocial: "HOẶC ĐĂNG NHẬP BẰNG",
    authHeroTitle1: "Đăng nhập để",
    authHeroTitle2: "trải nghiệm ",
    authHeroTitleSystem: "hệ thống",
    registerHeroTitle1: "Đăng ký để",
    authHeroDesc:
      "Đăng nhập để nhận gợi ý loài tôm từ ảnh, hỏi trợ lý AI và quản lý nhật ký ao nuôi.",
    featAiScan: "Nhận dạng tôm bằng AI",
    featAccuracy: "Tư vấn qua ảnh",
    featFastEasy: "Nhật ký ao nuôi",
    loginCardSubtitle:
      "Truy cập tài khoản để sử dụng đầy đủ tính năng của hệ thống shrimpAI",
    registerCardSubtitle:
      "Tạo tài khoản mới để bắt đầu sử dụng hệ thống shrimpAI",
    forgotPassword: "Quên mật khẩu?",
    securityNoticeTitle: "An toàn & bảo mật",
    securityNoticeDesc:
      "Tài khoản của bạn chỉ hoạt động trên một thiết bị tại một thời điểm. Đăng nhập thiết bị mới sẽ tự động đăng xuất các thiết bị còn lại.",
    passwordPlaceholder: "Nhập mật khẩu của bạn",
    emailPlaceholder: "ban@example.com",
    namePlaceholder: "Nhập họ và tên của bạn",
    confirmPasswordLabel: "Xác nhận mật khẩu",
    confirmPasswordPlaceholder: "Nhập lại mật khẩu",
    brandSub: "Nhận diện tôm và quản lý ao nuôi",

    // Profile & Security
    profileTitle: "Hồ sơ cá nhân",
    profileSubtitle: "Quản lý thông tin tài khoản và tùy chọn cá nhân",
    saveChanges: "Lưu thay đổi",
    securityTitle: "Bảo mật & Phiên đăng nhập",
    securitySubtitle: "Cấu hình xác thực 2 bước (2FA) và quản lý thiết bị",
    twoFactorStatus: "Xác thực hai yếu tố (2FA)",
    activeSessions: "Các thiết bị đang đăng nhập",

    // About Us Page
    aboutHeroBadge: "GIỚI THIỆU shrimpAI",
    aboutHeroTitle: "Nhận diện tôm qua ảnh và theo dõi vụ nuôi",
    aboutHeroSubtitle: "shrimpAI giúp người nuôi xem gợi ý loài tôm, hỏi trợ lý AI và lưu kết quả vào nhật ký ao nuôi.",
    aboutExploreBtn: "Trải nghiệm phân tích tôm",
    aboutBackHome: "Về Trang chủ",
    aboutProjectSignificance: "CÁCH SỬ DỤNG",
    aboutSignificanceTitle: "Dùng kết quả nhận diện trong hồ sơ vụ nuôi",
    aboutSignificanceP1: "Tải ảnh tôm từ điện thoại hoặc máy tính. Kết quả cho biết loài gợi ý và điểm phân loại, hoặc báo chưa xác định nếu ảnh chưa đủ rõ.",
    aboutSignificanceQuote: "Bạn có thể gửi ảnh đã phân tích cùng câu hỏi cho trợ lý để trao đổi về đặc điểm nhìn thấy.",
    aboutSignificanceAuthor: "Trợ lý AI",
    aboutSignificanceP2: "Khi mở vụ, bạn xác nhận loài và có thể đính kèm kết quả phân tích. Nhật ký lưu các bản ghi cho ăn, chăm sóc, số đo nước và sự cố theo từng vụ.",
    aboutTechPlatform: "TÍNH NĂNG",
    aboutPillarsTitle: "Nhận diện, tư vấn và quản lý vụ nuôi",
    aboutPillarsSubtitle: "Các chức năng từ lúc tải ảnh đến khi ghi nhật ký vụ nuôi.",
    aboutCriteriaBadge: "KẾT QUẢ PHÂN TÍCH",
    aboutCriteriaTitle: "Thông tin hiển thị sau khi phân tích",
    aboutCriteriaTag: "Tùy theo ảnh và kết quả",
    aboutAppsBadge: "TÌNH HUỐNG SỬ DỤNG",
    aboutAppsTitle: "Dùng shrimpAI khi nào?",
    aboutAppsSubtitle: "Nhận diện ảnh mẫu, trao đổi về kết quả và theo dõi công việc tại ao.",
    aboutCtaBadge: "Sẵn sàng thử nghiệm",
    aboutCtaTitle: "Thử nhận diện tôm từ ảnh",
    aboutCtaSubtitle: "Tải ảnh lên hoặc dùng ảnh mẫu có sẵn để xem kết quả.",
    aboutCtaBtn: "Phân tích tôm ngay",

    // Stats Bar
    statVisionTitle: "Nhận diện tôm",
    statVisionDesc: "Gợi ý nhóm tôm từ ảnh",
    statConfidenceTitle: "Trợ lý AI",
    statConfidenceDesc: "Trao đổi về kết quả nhận diện",
    statAnalysisTitle: "Lịch sử phân tích",
    statAnalysisDesc: "Xem lại ảnh và kết quả đã lưu",
    statInstantTitle: "Nhật ký ao nuôi",
    statInstantDesc: "Theo dõi từng vụ nuôi",

    // Dashboard Extras
    identifiedStatus: "Đã nhận dạng",
    uploadShrimpSample: "Tải ảnh",
    dragOrUpload: "Kéo thả hoặc tải từ máy",
    demoSampleTime: "12.4 giây",
    footerDesc: "Nhận diện tôm qua ảnh, tư vấn và nhật ký ao nuôi",
    footerCopyright: "© 2026 shrimpAI Team. All rights reserved.",

    // About Scanner Card
    scannerCardActive: "Ảnh minh họa",
    previousShrimpSample: "Ảnh tôm trước",
    nextShrimpSample: "Ảnh tôm tiếp theo",
    scannerTarget: "Mẫu ảnh",
    modelLabel: "Đầu vào",
    modelVal: "Ảnh tôm",
    speedLabel: "Kết quả",
    speedVal: "Nhóm tôm gợi ý",
    deviceLabel: "Sử dụng trên",
    deviceVal: "Trình duyệt web",

    // About Pillars Detail
    pillar1Badge: "ẢNH TÔM",
    pillar1Title: "Nhận diện tôm từ ảnh",
    pillar1Desc: "Tải ảnh để kiểm tra ảnh có tôm và xem gợi ý nhóm tôm nếu đủ căn cứ.",
    pillar1H1: "Tải ảnh hoặc chụp từ camera",
    pillar1H2: "Xem điểm phân loại",
    pillar1H3: "Hiển thị trạng thái chưa xác định",

    pillar2Badge: "TRỢ LÝ AI",
    pillar2Title: "Trao đổi về ảnh đã phân tích",
    pillar2Desc: "Mở chat từ kết quả và gửi kèm ảnh để hỏi về đặc điểm nhìn thấy hoặc lưu ý theo loài.",
    pillar2H1: "Điền sẵn câu hỏi theo kết quả",
    pillar2H2: "Đính kèm ảnh đã lưu",
    pillar2H3: "Sửa câu hỏi trước khi gửi",

    pillar3Badge: "AO NUÔI",
    pillar3Title: "Quản lý ao và vụ nuôi",
    pillar3Desc: "Mở và kết thúc vụ theo từng ao. Xem lại bản ghi cho ăn, chăm sóc, số đo nước và sự cố.",
    pillar3H1: "Gắn kết quả nhận diện vào vụ",
    pillar3H2: "Nhập số đo nước tùy chọn",
    pillar3H3: "Xem lại nhật ký các vụ đã kết thúc",

    pillar4Badge: "LỊCH SỬ",
    pillar4Title: "Tra cứu kết quả phân tích",
    pillar4Desc: "Xem lại ảnh và kết quả nhận diện đã lưu trong tài khoản.",
    pillar4H1: "Tìm kết quả đã lưu",
    pillar4H2: "Xem chi tiết từng ảnh",
    pillar4H3: "Mở tư vấn từ lịch sử",

    // About Criteria Detail
    crit1Name: "Gợi ý loài tôm",
    crit1Detail: "Hiển thị tên nhóm tôm, tên khoa học và điểm phân loại khi đủ căn cứ.",
    crit1Status: "Kết quả tham khảo",

    crit2Name: "Trạng thái nhận diện",
    crit2Detail: "Hệ thống có thể báo chưa xác định loài hoặc chưa xác nhận được ảnh có tôm.",
    crit2Status: "Tùy theo ảnh",

    crit3Name: "Màu sắc vỏ",
    crit3Detail: "Quan sát màu sắc vỏ khi hình ảnh có đủ điều kiện để đánh giá.",
    crit3Status: "Khi có kết quả quan sát",


    crit5Name: "Dấu hiệu nhìn thấy ở tôm sú",
    crit5Detail: "Có thể hiển thị một số dấu hiệu bên ngoài khi ảnh tôm sú đủ điều kiện phân tích.",
    crit5Status: "Thông tin tham khảo",
    crit5Conf: "Báo cáo tức thì",

    critSampleBadge: "ẢNH MẪU",
    critSampleBtn: "Kiểm tra thử ngay",
    mechanismLabel: "Cơ chế:",

    // About Applications
    app1Title: "Ghi chép tại ao nuôi",
    app1Desc: "Ghi lượng thức ăn, công việc chăm sóc, số đo nước và sự cố vào nhật ký vụ.",
    app1Tag: "Nhật ký nuôi",

    app2Title: "Kiểm tra ảnh tôm",
    app2Desc: "Tải ảnh rõ nét để xem nhóm tôm hệ thống gợi ý.",
    app2Tag: "Nhận diện từ ảnh",

    app3Title: "Mở vụ nuôi mới",
    app3Desc: "Chọn ao, xác nhận loài nuôi và đính kèm kết quả phân tích nếu có.",
    app3Tag: "Hồ sơ vụ nuôi",

    app4Title: "Tìm hiểu kết quả nhận diện",
    app4Desc: "Gửi ảnh đã phân tích và câu hỏi cho trợ lý để trao đổi thêm về đặc điểm của tôm.",
    app4Tag: "Tư vấn kỹ thuật",

    // Species
    the_chan_trang: "Tôm thẻ chân trắng",
    tom_su: "Tôm sú",
    tom_cang_xanh: "Tôm càng xanh",
    tom_hum: "Tôm hùm",

    // History Page
    historyPageTitle: "Lịch sử phân tích ảnh tôm",
    historyPageSummary: "Trang {page} / {pages} (Tổng số {total} mẫu)",
    historyImagesPerPage: "Ảnh mỗi trang",
    historyPagination: "Phân trang lịch sử",
    historyPageNumber: "Trang",
    historyPageSubtitle: "Quản lý toàn bộ hình ảnh và kết quả phân tích AI đã thực hiện",
    totalScans: "Tổng số mẫu đã phân tích",
    healthySamples: "Mẫu khỏe mạnh",
    warningSamples: "Cần lưu ý",
    avgConfidence: "Độ tin cậy trung bình",
    searchHistoryPlaceholder: "Tìm kiếm theo loài, tên file, tình trạng...",
    filterAllSpecies: "Tất cả giống loài",
    filterAllStatus: "Tất cả trạng thái",
    filterHealthy: "Khỏe mạnh",
    filterWarning: "Cần lưu ý",
    clearAllHistoryBtn: "Xóa toàn bộ lịch sử",
    confirmClearAll: "Bạn có chắc chắn muốn xóa toàn bộ lịch sử phân tích không? Hành động này không thể hoàn tác.",
    confirmDeleteOne: "Bạn có chắc muốn xóa mẫu giám định này khỏi lịch sử?",
    emptyHistoryTitle: "Chưa có mẫu nào trong lịch sử",
    emptyHistoryDesc: "Hình ảnh sau khi phân tích/huấn luyện sẽ được lưu tại đây để tra cứu và theo dõi.",
    startFirstScan: "Bắt đầu phân tích mẫu đầu tiên",
    viewDetail: "Xem chi tiết",
    consultAiBtn: "Hỏi chuyên gia AI về mẫu này",
    deleteBtn: "Xóa",
    sampleImage: "Hình ảnh mẫu",
    morphometrics: "Chỉ số kích thước & Khối lượng",
    pathologyScreening: "Tầm soát bệnh học & Bất thường",
    colorProfile: "Đặc tính màu sắc & Vỏ",
    scanDate: "Thời gian",
    statusCol: "Trạng thái",
    confidenceCol: "Độ tin cậy",
    speciesCol: "Giống loài",
    actionsCol: "Thao tác",
    gridView: "Dạng lưới thẻ",
    tableView: "Dạng bảng",
    exportData: "Xuất dữ liệu",
  },

  en: {
    // Navigation
    home: "Home",
    analysis: "Shrimp Analysis",
    techConsulting: "Technical Advisory",
    history: "History",
    ponds: "Ponds",
    products: "Products",
    matchingProducts: "View matching products",
    about: "About Us",
    admin: "Admin",
    startAnalysis: "Start Analysis",
    profile: "Profile",
    security: "Security",
    logout: "Sign Out",
    userRole: "User",
    adminRole: "Administrator",
    darkTheme: "Dark",
    lightTheme: "Light",
    adminPortal: "Admin Portal ↗",
    openMenu: "Open menu",

    // Dashboard Hero & Stats
    heroBadge: "Photo identification",
    heroTitle: "Shrimp guidance, photo identification, pond management, and farming logs",
    heroSubtitle: "Upload a photo for a species suggestion, ask the AI assistant about the result, and link the photo to a pond cycle.",
    scanNowBtn: "Analyze a shrimp photo",
    viewHistoryBtn: "View History",
    supportedSpeciesTitle: "Supported shrimp groups",
    supportedSpeciesSubtitle: "See which shrimp groups the system can suggest from a photo.",
    recentScansTitle: "Recent analyses",
    noHistoryText: "No scan history yet. Click 'Start Analysis' to try now!",
    timeJustNow: "just now",
    accuracyTop: "Based on saved analyses",
    liveCameraReady: "Live Camera Scanning Ready",
    fastInference: "Sub-0.1s Response",

    // Dashboard Features Section
    featuresBadge: "KEY FEATURES",
    featuresTitle: "From shrimp photos to pond records",
    featuresSubtitle: "Review identification results, ask the assistant, and keep records for each cycle.",
    feat1Title: "Identify shrimp from photos",
    feat1Desc: "See the suggested group and classification score. The system reports an uncertain result when the photo provides insufficient evidence.",
    feat2Title: "Ask the AI assistant",
    feat2Desc: "Start a chat from a result and send the saved photo to ask about visible features.",
    feat3Title: "Manage ponds and cycle logs",
    feat3Desc: "Link a saved result to a new cycle and log feeding, care, and water readings.",

    // Dashboard Live Demo & Steps
    demoBadge: "TRY IT NOW",
    demoTitle: "Try shrimp photo analysis",
    demoSubtitle: "Choose a clear shrimp photo to see which group the system suggests.",
    demoDrag: "Drag & drop image here",
    demoOr: "or",
    demoChoose: "Browse from device",
    demoFormats: "Supports: JPG, PNG, WEBP | Max size: 10MB",
    analysisInfo: "Inspection Details",
    shrimpSpecies: "Species",
    analysisTime: "Processing Time",
    imageSize: "Image Size",
    demoNote:
      "Results are generated by our AI model and may vary depending on photo quality.",
    stepsBadge: "WORKFLOW",
    stepsTitle: "Just 3 Simple Steps",
    stepsSubtitle: "Upload a photo, review the result, and choose what to do next.",
    step1Badge: "Data Upload",
    step1Title: "1. Upload Shrimp Photo",
    step1Desc:
      "Upload a clear image of commercial shrimp or snap directly pond-side with your smartphone camera.",
    step1Ready: "Ready",
    step1Action: "Try uploading now",
    step2Badge: "Photo analysis",
    step2Title: "2. AI Analysis",
    step2Desc: "The system checks whether the photo shows shrimp and suggests a group when there is enough evidence.",
    step2Action: "View AI simulation",
    step3Badge: "Analysis result",
    step3Title: "3. Instant Results",
    step3Desc: "Review the suggestion, ask the assistant, or use the saved result to start a pond cycle.",
    step3Action: "View full report",

    // Analysis Modal (Scanner)
    scannerTitle: "Shrimp photo identification",
    scannerSubtitle: "Upload or take a shrimp photo to analyze.",
    uploadTab: "Upload Photo",
    cameraTab: "Live Camera",
    quickSamples: "Or choose a quick test sample:",
    dragDropText: "Drag & drop image here, or",
    browseFile: "browse from device",
    analyzing: "Analyzing the shrimp photo…",
    startScanBtn: "Analyze photo",
    groupSpeciesLegend: "Counts and outlines by species",
    groupSpeciesCount: "Counts by species",
    groupNoDetections: "No shrimp species could be identified in this photo.",
    groupNoSelection: "No species selected.",
    groupEstimatedCount: "AI count estimate",
    groupHistorySaveFailed: "The group result could not be saved to History.",
    groupReviewedCount: "Count after edits",
    groupLabeledCount: "Labeled",
    groupUnidentifiedCount: "Unidentified species",
    groupUnknownSpecies: "Species unknown",
    groupVisibleCount: "Showing",
    groupReviewBoxes: "Review boxes",
    groupFinishReview: "Done",
    groupBoxToReview: "Box to edit",
    groupBoxSpecies: "Species",
    groupChooseSpecies: "Choose a species",
    groupRemoveBox: "Remove box",
    groupAddBox: "Add box",
    groupCancelAdd: "Cancel adding",
    groupFirstCorner: "Choose a species, then click the first corner of the box around the shrimp.",
    groupSecondCorner: "Click the opposite corner to finish the box.",
    scanImageAlt: "Uploaded shrimp photo",
    scanImageTooLarge: "This photo exceeds 15 MB. Choose a smaller file or take a photo at a lower resolution.",
    changeImage: "Change Photo",
    resultTitle: "Photo analysis result",
    confidence: "Confidence",
    scientificName: "Scientific Name",
    commercialGrade: "Commercial Grade",
    sizeEstimate: "Estimated Size",
    biologicalDescription: "Biological Identification Notes",
    reScan: "Scan Another",
    saveHistory: "Saved to History",
    capturePhoto: "Capture Photo",
    switchCamera: "Switch Camera",
    switchToRearCamera: "Switch to rear camera",
    switchToFrontCamera: "Switch to front camera",
    cameraSwitchUnavailable: "Could not switch cameras. You can still take a photo with the current camera.",
    cameraPermissionErr:
      "Unable to access camera. Please allow camera permissions in your browser.",

    // Chat Page
    chatTitle: "Aquaculture AI Assistant",
    chatSubtitle:
      "24/7 technical consultation on farming techniques, breeds, and diseases",
    chatPlaceholder:
      "Ask AI about water management, farming methods, shrimp breeds...",
    sendBtn: "Send",
    clearChat: "New Chat",
    botWelcome:
      "Hello! I am your Aquaculture AI Assistant. How can I assist you with farming techniques, water quality, or shrimp breed identification today?",

    // Auth Pages
    loginTitle: "Sign In",
    loginSubtitle: "Access your account to enjoy all features of shrimpAI",
    emailLabel: "Email",
    passwordLabel: "Password",
    loginBtn: "Sign In",
    registerTitle: "Sign Up",
    registerSubtitle: "Create a new account to get started with shrimpAI",
    nameLabel: "Full Name",
    registerBtn: "Create Account",
    hasAccount: "Already have an account?",
    noAccount: "Don't have an account?",
    signInNow: "Sign In",
    registerNow: "Sign Up Now",
    orSocial: "OR SIGN IN WITH",
    authHeroTitle1: "Sign in to",
    authHeroTitle2: "experience the ",
    authHeroTitleSystem: "platform",
    registerHeroTitle1: "Sign up to",
    authHeroDesc:
      "Sign in to get shrimp species suggestions from photos, ask the AI assistant, and manage pond records.",
    featAiScan: "AI Shrimp Recognition",
    featAccuracy: "Photo guidance",
    featFastEasy: "Pond records",
    loginCardSubtitle:
      "Access your account to enjoy all features of shrimpAI",
    registerCardSubtitle:
      "Create a new account to get started with shrimpAI",
    forgotPassword: "Forgot password?",
    securityNoticeTitle: "Security & Protection",
    securityNoticeDesc:
      "Your account is active on one device at a time. Signing in on a new device will automatically sign out previous devices.",
    passwordPlaceholder: "Enter your password",
    emailPlaceholder: "your@example.com",
    namePlaceholder: "Enter your full name",
    confirmPasswordLabel: "Confirm Password",
    confirmPasswordPlaceholder: "Re-enter your password",
    brandSub: "Shrimp identification and pond management",

    // Profile & Security
    profileTitle: "Personal Profile",
    profileSubtitle: "Manage your account details and preferences",
    saveChanges: "Save Changes",
    securityTitle: "Security & Sessions",
    securitySubtitle:
      "Configure Two-Factor Authentication (2FA) and manage devices",
    twoFactorStatus: "Two-Factor Authentication (2FA)",
    activeSessions: "Active Login Sessions",

    // About Us Page
    aboutHeroBadge: "ABOUT shrimpAI",
    aboutHeroTitle: "Identify shrimp from photos and track pond cycles",
    aboutHeroSubtitle: "shrimpAI helps growers review a species suggestion, ask the AI assistant, and use the result in pond records.",
    aboutExploreBtn: "Try Shrimp Analysis",
    aboutBackHome: "Back to Home",
    aboutProjectSignificance: "HOW IT WORKS",
    aboutSignificanceTitle: "Use identification results in pond records",
    aboutSignificanceP1: "Upload a shrimp photo from your phone or computer. The result shows the suggested group and score, or reports that the group could not be identified.",
    aboutSignificanceQuote: "You can send the analyzed photo with your question to discuss visible features with the assistant.",
    aboutSignificanceAuthor: "AI assistant",
    aboutSignificanceP2: "When starting a cycle, confirm the species and optionally link the analysis result. Each cycle stores feeding, care, water readings, and incidents.",
    aboutTechPlatform: "FEATURES",
    aboutPillarsTitle: "Identification, guidance, and cycle management",
    aboutPillarsSubtitle: "Features from uploading a photo to recording a pond cycle.",
    aboutCriteriaBadge: "ANALYSIS RESULTS",
    aboutCriteriaTitle: "What the analysis shows",
    aboutCriteriaTag: "Depends on photo and result",
    aboutAppsBadge: "USE CASES",
    aboutAppsTitle: "When to use shrimpAI",
    aboutAppsSubtitle: "Identify a sample photo, discuss the result, and keep pond records.",
    aboutCtaBadge: "Ready for Testing",
    aboutCtaTitle: "Try identifying shrimp from a photo",
    aboutCtaSubtitle: "Upload a photo or use a sample to see the result.",
    aboutCtaBtn: "Analyze Shrimp Now",

    // Stats Bar
    statVisionTitle: "Shrimp identification",
    statVisionDesc: "Group suggestions from photos",
    statConfidenceTitle: "AI assistant",
    statConfidenceDesc: "Discuss identification results",
    statAnalysisTitle: "Analysis history",
    statAnalysisDesc: "Review saved photos and results",
    statInstantTitle: "Pond records",
    statInstantDesc: "Track each cycle",

    // Dashboard Extras
    identifiedStatus: "Identified",
    uploadShrimpSample: "Upload photo",
    dragOrUpload: "Drag & drop or browse device",
    demoSampleTime: "12.4 seconds",
    footerDesc: "Shrimp photo identification, guidance, and pond records",
    footerCopyright: "© 2026 shrimpAI Team. All rights reserved.",

    // About Scanner Card
    scannerCardActive: "Illustration",
    previousShrimpSample: "Previous shrimp photo",
    nextShrimpSample: "Next shrimp photo",
    scannerTarget: "Sample photo",
    modelLabel: "Input",
    modelVal: "Shrimp photo",
    speedLabel: "Result",
    speedVal: "Suggested shrimp group",
    deviceLabel: "Available on",
    deviceVal: "Web browser",

    // About Pillars Detail
    pillar1Badge: "SHRIMP PHOTOS",
    pillar1Title: "Identify shrimp from photos",
    pillar1Desc: "Upload a photo to check whether it shows shrimp and get a group suggestion when supported.",
    pillar1H1: "Upload or take a photo",
    pillar1H2: "See the classification score",
    pillar1H3: "See when identification is uncertain",

    pillar2Badge: "AI ASSISTANT",
    pillar2Title: "Discuss the analyzed photo",
    pillar2Desc: "Open a chat from a result and attach the photo to ask about visible features or species-specific considerations.",
    pillar2H1: "Start with a suggested question",
    pillar2H2: "Attach the saved photo",
    pillar2H3: "Edit the question before sending",

    pillar3Badge: "PONDS",
    pillar3Title: "Manage ponds and cycles",
    pillar3Desc: "Start and close cycles by pond. Review feeding, care, water readings, and incidents.",
    pillar3H1: "Link identification results to a cycle",
    pillar3H2: "Enter optional water readings",
    pillar3H3: "Review logs from closed cycles",

    pillar4Badge: "HISTORY",
    pillar4Title: "Review past analyses",
    pillar4Desc: "Review photos and identification results saved to your account.",
    pillar4H1: "Find saved results",
    pillar4H2: "Open individual photo details",
    pillar4H3: "Ask the assistant from history",

    // About Criteria Detail
    crit1Name: "Species suggestion",
    crit1Detail: "Shows the suggested shrimp group, scientific name, and score when supported.",
    crit1Status: "Reference result",

    crit2Name: "Identification status",
    crit2Detail: "The system can report uncertainty about the species or whether shrimp is visible.",
    crit2Status: "Depends on the photo",

    crit3Name: "Shell color",
    crit3Detail: "Displays shell-color observations when the photo supports assessment.",
    crit3Status: "When an observation is available",


    crit5Name: "Visible signs in black tiger shrimp",
    crit5Detail: "May show selected visible signs when a black tiger shrimp photo supports assessment.",
    crit5Status: "Reference information",
    crit5Conf: "Instant Report",

    critSampleBadge: "SAMPLE PHOTO",
    critSampleBtn: "Try Test Scan Now",
    mechanismLabel: "Mechanism:",

    // About Applications
    app1Title: "Keep pond records",
    app1Desc: "Log feeding, care, water readings, and incidents in the cycle journal.",
    app1Tag: "Cycle journal",

    app2Title: "Check a shrimp photo",
    app2Desc: "Upload a clear photo to see the suggested shrimp group.",
    app2Tag: "Photo identification",

    app3Title: "Start a new cycle",
    app3Desc: "Choose a pond, confirm the species, and optionally link an analysis result.",
    app3Tag: "Cycle record",

    app4Title: "Understand a result",
    app4Desc: "Send the analyzed photo and a question to discuss the shrimp’s visible features.",
    app4Tag: "Technical guidance",

    // Species
    the_chan_trang: "Whiteleg Shrimp",
    tom_su: "Black Tiger Shrimp",
    tom_cang_xanh: "Giant Freshwater Prawn",
    tom_hum: "Spiny Lobster",

    // History Page
    historyPageTitle: "Shrimp photo analysis history",
    historyPageSummary: "Page {page} / {pages} ({total} samples total)",
    historyImagesPerPage: "Images per page",
    historyPagination: "History pagination",
    historyPageNumber: "Page",
    historyPageSubtitle: "Manage all analyzed shrimp images and AI diagnostic records",
    totalScans: "Total Inspected Samples",
    healthySamples: "Healthy Samples",
    warningSamples: "Action Required",
    avgConfidence: "Average Confidence",
    searchHistoryPlaceholder: "Search by species, filename, status...",
    filterAllSpecies: "All Species",
    filterAllStatus: "All Statuses",
    filterHealthy: "Healthy",
    filterWarning: "Action Required",
    clearAllHistoryBtn: "Clear All History",
    confirmClearAll: "Are you sure you want to clear all inspection history? This action cannot be undone.",
    confirmDeleteOne: "Are you sure you want to delete this sample from history?",
    emptyHistoryTitle: "No inspection history yet",
    emptyHistoryDesc: "Images after analysis/training will be saved here for monitoring and traceability.",
    startFirstScan: "Start First Inspection",
    viewDetail: "View Details",
    consultAiBtn: "Consult AI Expert on this sample",
    deleteBtn: "Delete",
    sampleImage: "Sample Image",
    morphometrics: "Size & Weight Metrics",
    pathologyScreening: "Pathology & Abnormality Screening",
    colorProfile: "Color & Shell Profile",
    scanDate: "Timestamp",
    statusCol: "Status",
    confidenceCol: "Confidence",
    speciesCol: "Species",
    actionsCol: "Actions",
    gridView: "Grid View",
    tableView: "Table View",
    exportData: "Export Data",
  },
};

export type TranslationKey = keyof typeof translations.vi;

interface I18nState {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  initLang: () => void;
  t: (key: TranslationKey, fallback?: string) => string;
}

const getStoredLang = (): Language => {
  if (typeof window === "undefined") return "vi";
  const saved = localStorage.getItem("app.lang") as Language | null;
  return saved === "vi" || saved === "en" ? saved : "vi";
};

const initialLang = getStoredLang();
if (typeof document !== "undefined") {
  document.documentElement.setAttribute("lang", initialLang);
}

export const useI18nStore = create<I18nState>((set, get) => ({
  lang: initialLang,

  setLang: (lang: Language) => {
    localStorage.setItem("app.lang", lang);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("lang", lang);
    }
    set({ lang });
  },

  toggleLang: () => {
    const next = get().lang === "vi" ? "en" : "vi";
    get().setLang(next);
  },

  initLang: () => {
    const current = getStoredLang();
    get().setLang(current);
  },

  t: (key: TranslationKey, fallback?: string) => {
    const current = get().lang;
    return translations[current]?.[key] ?? fallback ?? (key as string);
  },
}));

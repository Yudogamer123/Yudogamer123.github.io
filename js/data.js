/**
 * Toàn bộ dữ liệu cá nhân của Ngô Nguyễn Công Đạt (CongDatNgo)
 * Gamer • Cày Thuê Silver Palace • Fan Miku Nakano
 */
export const PROFILE = {
  fullName: 'Ngô Nguyễn Công Đạt',
  nickname: 'CongDatNgo',
  role: 'Gamer • Cày Thuê Silver Palace • Fan Miku Nakano',
  bio: 'Xin chào! Mình là Công Đạt (CongDatNgo), sinh viên tại TP Hồ Chí Minh. Góc nhỏ này là nơi lưu giữ chất riêng của mình: âm nhạc, Miku Nakano, những tựa game tủ và dịch vụ cày thuê Silver Palace uy tín.',
  location: 'TP Hồ Chí Minh',

  discord: {
    userId: '698881828039163984',
    username: 'congdatngo',
    fallbackAvatar: 'assets/images/miku-polaroid.jpg',
    fallbackStatus: 'online',
    fallbackActivity: 'Sẵn sàng giao lưu qua Discord @congdatngo',
  },

  youtubeBgId: '_sCroskKpyQ',
  clickSfx: 'assets/audio/click-sfx.mp3',
  counterNamespace: 'congdatngo-miku-nakano-v2',

  polaroidImages: [
    'assets/images/miku-polaroid.jpg',
    'assets/images/bg-sakura.jpg',
    'assets/images/bg-festival.jpg',
    'assets/images/bg-sunset.jpg',
  ],

  // Hàng icon phát sáng gọn đẹp: gộp Mạng xã hội + Tài khoản Game (hover hiện ID, bấm để mở hoặc copy)
  dockLinks: [
    { label: 'Facebook', sub: 'ngonguyencongdat', href: 'https://www.facebook.com/ngonguyencongdat/', icon: 'facebook', color: '#5887ff' },
    { label: 'Discord', sub: '@congdatngo', copyValue: 'congdatngo', icon: 'discord', color: '#818cf8' },
    { label: 'Steam', sub: 'Steam Profile', href: 'https://steamcommunity.com/profiles/76561199055824118/', icon: 'steam', color: '#66c0f4' },
    { label: 'LMHT', sub: 'Thôn Hoá Lành#cdn', copyValue: 'Thôn Hoá Lành#cdn', icon: 'lol', color: '#f59e0b' },
    { label: 'Silver Palace', sub: 'UID: 3600269284', copyValue: '3600269284', icon: 'silverpalace', color: '#ff7aa2' },
    { label: 'Roblox', sub: 'ThieuGiaHoNgoo', copyValue: 'ThieuGiaHoNgoo', icon: 'roblox', color: '#f8fafc' },
  ],

  about: {
    slogan: 'Ban ngày sinh viên, ban đêm gánh team — sống hết mình cùng game &',
    sloganHighlight: 'Miku Nakano',
    // Chỉ số nhân vật kiểu RPG (0-100) cho biểu đồ Radar lục giác
    rpgStats: [
      { label: 'Gánh Team', value: 92 },
      { label: 'Cày Đêm', value: 96 },
      { label: 'Waifu Miku', value: 100 },
      { label: 'Nhân Phẩm', value: 78 },
      { label: 'Chill', value: 88 },
      { label: 'Uy Tín', value: 98 },
    ],
    // Mini-game Gacha Vận May độc lạ ngay trên profile
    fortunes: [
      { rank: 'SSR ★★★★★', color: '#fcd34d', title: 'Phúc Lành Miku Nakano', text: 'Hôm nay nhân phẩm bùng nổ — đánh rank chuỗi thắng, quay gacha nổ vàng sớm!' },
      { rank: 'SSR ★★★★★', color: '#ff7aa2', title: 'MVP Gánh Cả Bản Đồ', text: 'Đồng đội ngoan hiền, mạng mượt 5ms, làm gì cũng thuận lợi bất ngờ.' },
      { rank: 'SR ★★★★', color: '#8ab4ff', title: 'Tần Số Tai Nghe Xanh', text: 'Một ngày cực chill để vừa nghe nhạc vừa cày map Silvernia không biết mệt.' },
      { rank: 'SR ★★★★', color: '#a78bfa', title: 'Bùa Hộ Mệnh Cú Đêm', text: 'Đêm nay tinh thần tỉnh táo lạ thường, clear sạch nhiệm vụ trong một nốt nhạc.' },
      { rank: 'R ★★★', color: '#94a3b8', title: 'Nghỉ Ngơi Nạp Pin', text: 'Nhớ uống nước và nghe hết playlist nhạc trên đây để hồi 100% mana nhé!' },
    ],
  },

  boosting: {
    game: 'SILVER PALACE',
    tagline: 'Nhanh chóng — Uy tín — Giá cả hợp lý',
    bgImage: 'assets/images/silver-palace-bg.jpg',
    clearMap: [
      { id: 'cm1', name: 'Riverside Quarter', price: '80k', num: 80 },
      { id: 'cm2', name: 'Meadow Quarter', price: '80k', num: 80 },
      { id: 'cm3', name: 'Sentinel Quarter', price: '80k', num: 80 },
      { id: 'cm4', name: 'First Crown Quarter', price: '80k', num: 80 },
      { id: 'cm5', name: 'Boutique Quarter', price: '70k', num: 70 },
      { id: 'cm6', name: 'UMI Branch Quarter', price: '70k', num: 70 },
      { id: 'cm7', name: 'Finance Quarter', price: '100k', num: 100 },
      { id: 'cm8', name: 'Felix Quarter', price: '100k', num: 100 },
      { id: 'cm9', name: 'Bridgehead Quarter', price: '100k', num: 100 },
      { id: 'cm10', name: 'North Church Quarter', price: '100k', num: 100 },
      { id: 'cm11', name: 'South Church Quarter', price: '100k', num: 100 },
      { id: 'cm12', name: 'Toroid Spine Quarter', price: '100k', num: 100 },
    ],
    comboMap: { id: 'combo', title: 'COMBO MAP SILVERNIA', sub: '12 khu vực', price: '500k', num: 500 },
    minigames: [
      { id: 'mg1', name: 'Scarlet Gambit', price: '50k', num: 50 },
      { id: 'mg2', name: 'Coffee House', price: '25k', num: 25 },
    ],
    quests: [
      { id: 'q1', name: 'Story Quest', price: '35k / 1 màn', num: 35 },
      { id: 'q2', name: 'Sidequest', price: '25–30k / 1 nhiệm vụ', num: 25 },
      { id: 'q3', name: 'Commission Quest', price: '40k / 1 nhiệm vụ', num: 40 },
    ],
    specialQuest: { id: 'qfull', title: 'FULL QUEST CHÍNH — 12 MÀN', price: '250k', num: 250 },
    daily: [
      { id: 'd1', name: 'Daily ngày', price: '5k / 1 ngày', num: 5 },
      { id: 'd2', name: 'Daily tuần', price: '35k / 1 tuần', num: 35 },
      { id: 'd3', name: 'Daily tháng', price: '155k / 1 tháng', num: 155 },
    ],
    customFarm: 'Nhận farm theo yêu cầu riêng của khách hàng. Chỉ cần dặn trước.',
    notes: [
      'Yêu cầu kỹ năng ngựa có thể bay tại chỗ (có thể trao đổi).',
      'Sẽ có khu vực đánh boss trên map. Nếu tài khoản không đủ mạnh, bắt buộc phải skip.',
      'Map đã bao gồm Lost Packages, Collective Nightmares, rương trên mặt đất và dưới lòng đất, cùng các nội dung liên quan.',
    ],
  },

  streamAnime: [
    { type: 'Waifu #1', title: 'Miku Nakano', note: 'Nhân vật chủ đạo của góc nhỏ này — chiếc tai nghe xanh đặc trưng và phong thái dịu dàng, kiên trì.' },
    { type: 'Anime', title: 'The Quintessential Quintuplets', note: 'Bộ anime truyền cảm hứng cho toàn bộ tông màu hoa anh đào và không khí của trang web.' },
    { type: 'Game Tủ', title: 'Silver Palace & LMHT', note: 'Vừa cày map Silvernia vừa leo rank Xếp Hạng Đơn/Đôi cùng anh em buổi tối.' },
    { type: 'Playlist', title: '7 Bản Nhạc Tủ', note: 'Tích hợp sẵn ngay phía trên cùng lời karaoke 3 dòng mờ chạy đồng bộ theo nhạc.' },
  ],

  donate: {
    bank: 'Techcombank',
    accountName: 'NGO NGUYEN CONG DAT',
    accountNumber: '1907 6035 4650 11',
    accountRaw: '19076035465011',
    qrImage: 'assets/images/donate-qr-only.png',
    facebookUrl: 'https://www.facebook.com/ngonguyencongdat/',
  },
};

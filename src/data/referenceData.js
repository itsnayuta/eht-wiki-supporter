// Nguồn: Thông báo bản cập nhật Rèn Lửa Địa Ngục (v1.381) & Bảng Tính Cách Thợ Săn Evil Hunter Tycoon VN
const common = [
  ['Giảm N% tiêu hao Tâm trạng', '9~19', '11~21'],
  ['Giảm N% tiêu hao Thể lực', '9~19', '11~21'],
  ['Tăng N% Tổng DEF', '14~26', '17~29'],
  ['Tăng N% Né tránh', '7~14', '9~16'],
  ['Tăng N% Tổng ATK', '14~26', '17~29'],
  ['Tăng N% Tốc độ tấn công', '7~14', '9~16'],
  ['Tăng N% Tỷ lệ chí mạng', '7~14', '9~16'],
  ['Tăng N% Tốc độ di chuyển', '9~19', '11~21'],
  ['Khi hạ quái có N% tỷ lệ nhận x2 Vàng', '9~19', '11~21'],
  ['N% xác suất nhận thêm Nguyên liệu', '9~19', '11~21'],
  ['Tăng N% sát thương lên Quái nhân', '25~40', '30~45'],
  ['Tăng N% sát thương lên Quỷ', '25~40', '30~45'],
  ['Tăng N% sát thương lên Xác sống', '25~40', '30~45'],
  ['Tăng N% HP', '14~26', '17~29'],
  ['Hút máu N% sát thương gây ra', '9~19', '11~21'],
  ['N% xác suất giảm 25% sát thương phải nhận', '9~19', '11~21'],
  ['Giảm N% tiêu hao No đủ', '9~19', '11~21'],
  ['Tăng N% EXP nhận được', '7~14', '9~16'],
  ['Tăng N% sát thương lên Boss', '25~40', '30~45'],
  ['Tăng N% sát thương lên Thú', '25~40', '30~45'],
  ['Tăng N% Thiệt hại đòn chí mạng', '25~40', '30~45'],
];

export const temperingOptions = [
  ...common.map(([name, sss, legendary]) => ({ name, sss, legendary, chance: 4, stack: true })),
  ...[
    ['Khi tấn công có N% tỷ lệ thi triển Né tránh Lv.1', false],
    ['Khi tấn công có N% tỷ lệ gây Choáng 2 giây', false],
    ['Khi tấn công có N% tỷ lệ thi triển Lá chắn Lv.1', false],
    ['Khi tấn công có N% tỷ lệ thi triển Nguyền rủa 2 giây', false],
    ['Khi tấn công có N% tỷ lệ hồi 3% Tâm trạng', true],
    ['Khi tấn công có N% tỷ lệ hồi 1% Thể lực', true],
    ['Khi tấn công có N% tỷ lệ hồi 3% No đủ', true],
  ].map(([name, stack]) => ({ name, stack, chance: 1.5, sss: '9~19', legendary: '11~21' })),
  ...[
    ['Khuếch đại N% sát thương kỹ năng (chỉ áp dụng skill Thợ săn)', '10~30', '10~30'],
    ['Tăng N% sát thương đòn đánh thường', '10~30', '10~30'],
    ['Giảm N% thời gian hồi chiêu (Cooldown)', '10~25', '10~25'],
    ['Tăng N% Tổng ATK, DEF và HP', '10~30', '15~35'],
  ].map(([name, sss, legendary]) => ({ name, sss, legendary, chance: 1, stack: false })),
  ...[
    'Đức hạnh Tận tâm (Devotion): Tăng 1 giây thời gian Bất tử',
    'Đức hạnh Chính nghĩa (Justice): Nhân đôi hiệu ứng tăng sát thương lên quái vật',
    'Đức hạnh Danh dự (Honor): Nhân đôi hiệu ứng giảm sát thương PVP',
  ].map(name => ({ name, sss: 'Cố định', legendary: 'Cố định', chance: 0.5, stack: false })),
];

const combatPersonalities = new Set([
  'Mạnh Mẽ (Strong)',
  'Chạy Nhanh (Swift)',
  'Nhanh Nhẹn (Nimble)',
  'Nhà Lãnh Đạo (Charismatic)',
  'Anh Dũng (Heroic)',
  'Mình Đồng Da Sắt (Man of Steel)',
  'Chớp Nhoáng (Quick)',
  'Sắc Bén (Sharp)',
]);

const utilityPersonalities = new Set([
  'Xuề Xòa (Humble)',
  'Giàu Có (Rich)',
  'Vui Vẻ (Smile)',
  'Gầy Gò (Skinny)',
  'Tràn Đầy Sinh Lực (Energetic)',
  'Bàn Tay Vàng (Craftsman)',
  'Gan Dạ (Brave)',
]);

const negativePersonalities = new Set([
  'Yếu Ớt (Weak)',
  'Chậm Chạp (Slow)',
  'Kém Nhạy Bén (Dull)',
  'Chi Li (Fussy)',
  'Gánh Nặng (Deadweight)',
  'Thâm Quầng Mắt (Dark Circles)',
  'Mũm Mĩm (Chubby)',
  'U Sầu (Depressed)',
  'Nhát Gan (Coward)',
  'Lề Mề (Clumsy)',
  'Cùn Mòn (Blunt)',
]);

export const personalityCategories = {
  combat: 'Tăng chỉ số chiến đấu',
  utility: 'Hiệu ứng sinh hoạt & tiện ích',
  negative: 'Hiệu ứng bất lợi',
  neutral: 'Không ảnh hưởng chỉ số',
};

export const personalities = [
  ['Mạnh Mẽ (Strong)', 'ATK +10%'],
  ['Yếu Ớt (Weak)', 'ATK -10%'],
  ['Chạy Nhanh (Swift)', 'Tốc độ di chuyển +10%'],
  ['Chậm Chạp (Slow)', 'Tốc độ di chuyển -10%'],
  ['Nhanh Nhẹn (Nimble)', 'Tốc độ đánh +10%'],
  ['Kém Nhạy Bén (Dull)', 'Tốc độ đánh -10%'],
  ['Xuề Xòa (Humble)', 'Giá bán nguyên liệu về làng -20%'],
  ['Chi Li (Fussy)', 'Giá bán nguyên liệu về làng +20%'],
  ['Nhà Lãnh Đạo (Charismatic)', 'Chỉ số đồng đội Hầm ngục & Đấu trường +5% (trừ tốc độ đánh)'],
  ['Gánh Nặng (Deadweight)', 'Chỉ số đồng đội Hầm ngục & Đấu trường -5% (trừ tốc độ đánh)'],
  ['Tràn Đầy Sinh Lực (Energetic)', 'Tiêu hao Thể lực -20%'],
  ['Thâm Quầng Mắt (Dark Circles)', 'Tiêu hao Thể lực +20%'],
  ['Gầy Gò (Skinny)', 'Tiêu hao No đủ -20%'],
  ['Mũm Mĩm (Chubby)', 'Tiêu hao No đủ +20%'],
  ['Vui Vẻ (Smile)', 'Tiêu hao Tâm trạng -20%'],
  ['U Sầu (Depressed)', 'Tiêu hao Tâm trạng +20%'],
  ['Nhát Gan (Coward)', 'Dễ bỏ chạy khi trúng đòn'],
  ['Gan Dạ (Brave)', 'Không bao giờ bỏ chạy'],
  ['Nghiện Thuốc (Addict)', 'Phát âm thanh lạ khi uống bình hồi phục'],
  ['Sợ Bệnh Viện (Nosocomephobia)', 'Sợ hãi khi đến Bệnh xá'],
  ['Anh Dũng (Heroic)', 'Tốc độ đánh, ATK và Tốc độ di chuyển +7%'],
  ['Giàu Có (Rich)', 'Vàng nhận khi săn quái +20%'],
  ['Bàn Tay Vàng (Craftsman)', 'Tỷ lệ cường hóa thành công +5%'],
  ['Mình Đồng Da Sắt (Man of Steel)', 'Sát thương phải nhận -10%'],
  ['Chớp Nhoáng (Quick)', 'Né tránh +3%'],
  ['Lề Mề (Clumsy)', 'Né tránh -3%'],
  ['Sắc Bén (Sharp)', 'Tỷ lệ chí mạng +3%'],
  ['Cùn Mòn (Blunt)', 'Tỷ lệ chí mạng -3%'],
  ['Bình Thường (Ordinary)', 'Không có hiệu ứng đặc biệt'],
  ['Thô Lỗ (Rude)', 'Không có hiệu ứng'],
  ['Gian Xảo (Cunning)', 'Không có hiệu ứng'],
  ['Yolo (Makjang)', 'Không có hiệu ứng (kích hoạt Mũ Juggernaut)'],
  ['Anh Hùng Bàn Phím (Keyboard Warrior)', 'Không có hiệu ứng'],
].map(([name, effect]) => ({
  name,
  effect,
  category: combatPersonalities.has(name)
    ? 'combat'
    : utilityPersonalities.has(name)
    ? 'utility'
    : negativePersonalities.has(name)
    ? 'negative'
    : 'neutral',
}));

export const tokenSources = [
  ['Field Boss', 'Nhận 10 Xu với tỷ lệ 50% khi mở thưởng ở mọi độ khó'],
  ['World Boss / Hero World Boss', '10 Xu tham gia + thưởng hạng Tier 1~5 lần lượt là 30 / 25 / 20 / 15 / 10 Xu'],
  ['Thám Hiểm (Adventure)', '20% tỷ lệ nhận 1~7 Xu tùy cấp khu vực khi hoàn thành (Stage 1~11)'],
  ['Khai Quật Di Tích (Ruins)', 'Tích 1 lượt mỗi 2 giờ, nhận 1 Xu mỗi lượt khai quật'],
  ['Challengers League Shop', 'Đổi 25 Xu Thách Đấu lấy 100 Xu Cổ Vật, tối đa 2 lần / tuần'],
  ['Battlefield of Victory Shop', 'Đổi 300 Huân chương Chiến thắng lấy 200 Xu Cổ Vật, tối đa 2 lần / mùa (14 ngày)'],
  ['Đổi Cổ vật dư thừa', '1 Cổ vật dư sau khi đã đạt Lv.10 đổi được 5 Xu Cổ Vật'],
];

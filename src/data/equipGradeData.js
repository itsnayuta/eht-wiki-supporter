export const equipTierHeaders = ['MAX', 'SS', 'S', 'A', 'B', 'C'];

export const equipGradeColors = {
  MAX: { head: '#1e88a8', cell: '#173847', lightCell: '#e2f4fa' },
  SS: { head: '#c62828', cell: '#451d20', lightCell: '#fbe4e4' },
  S: { head: '#d97706', cell: '#452b14', lightCell: '#fdefdd' },
  A: { head: '#7e3af2', cell: '#31204a', lightCell: '#f2e6fa' },
  B: { head: '#2563eb', cell: '#1a2d4f', lightCell: '#e3ecf9' },
  C: { head: '#64748b', cell: '#262d38', lightCell: '#efefef' },
};

export const equipGrades = [
  {
    id: 'Khởi Thủy',
    label: 'Khởi Thủy (Origin)',
    common: [
      { opts: 'Tỷ lệ Chí mạng, Tốc độ đánh, Né tránh, Tăng EXP', v: [12, 11, 10, 9, 7, 5] },
      { opts: 'Giảm sát thương, Hút máu, Vàng, Nguyên liệu, Tốc chạy, No đủ, Tâm trạng, Thể lực', v: [17, 15, 13, 11, 9, 7] },
      { opts: 'ATK, DEF, HP', v: [23, 21, 19, 17, 14, 11] },
      { opts: 'ST Boss, Quái nhân, Xác sống, Quỷ, Thú, ST Chí mạng', v: [35, 32, 29, 26, 23, 20] },
    ],
    weapon: [
      { opts: 'Đại Thiên Sứ (Lính), Đại Ác Quỷ (Quỷ)', v: [12, 11, 10, 9, 7, 5] },
      { opts: 'Né tránh, Choáng, Khiên, Nguyền rủa, Hồi phục (No đủ, Tâm trạng, Thể lực)', v: [17, 15, 13, 11, 9, 7] },
      { opts: 'Sát thương thêm', v: [23, 21, 19, 17, 14, 11] },
    ],
  },
  {
    id: 'Hỗn Độn',
    label: 'Hỗn Độn (Chaos)',
    common: [
      { opts: 'Tỷ lệ Chí mạng, Tốc độ đánh, Né tránh, Tăng EXP', v: [14, 13, 12, 11, 9, 7] },
      { opts: 'Giảm sát thương, Hút máu, Vàng, Nguyên liệu, Tốc chạy, No đủ, Tâm trạng, Thể lực', v: [19, 17, 15, 13, 11, 9] },
      { opts: 'ATK, DEF, HP', v: [26, 24, 22, 20, 17, 14] },
      { opts: 'ST Boss, Quái nhân, Xác sống, Quỷ, Thú, ST Chí mạng', v: [40, 37, 34, 31, 28, 25] },
    ],
    weapon: [
      { opts: 'Đại Thiên Sứ (Lính), Đại Ác Quỷ (Quỷ)', v: [14, 13, 12, 11, 9, 7] },
      { opts: 'Né tránh, Choáng, Khiên, Nguyền rủa, Hồi phục (No đủ, Tâm trạng, Thể lực)', v: [19, 17, 15, 13, 11, 9] },
      { opts: 'Sát thương thêm', v: [26, 24, 22, 20, 17, 14] },
    ],
  },
  {
    id: 'Vực Thẳm',
    label: 'Vực Thẳm (Abyss)',
    common: [
      { opts: 'Tỷ lệ Chí mạng, Tốc độ đánh, Né tránh, Tăng EXP', v: [16, 15, 14, 13, 11, 9] },
      { opts: 'Giảm sát thương, Hút máu, Vàng, Nguyên liệu, Tốc chạy, No đủ, Tâm trạng, Thể lực', v: [21, 19, 17, 15, 13, 11] },
      { opts: 'ATK, DEF, HP', v: [29, 27, 25, 23, 20, 17] },
      { opts: 'ST Boss, Quái nhân, Xác sống, Quỷ, Thú, ST Chí mạng', v: [45, 42, 39, 36, 33, 30] },
    ],
    weapon: [
      { opts: 'Đại Thiên Sứ (Lính), Đại Ác Quỷ (Quỷ)', v: [16, 15, 14, 13, 11, 9] },
      { opts: 'Né tránh, Choáng, Khiên, Nguyền rủa, Hồi phục (No đủ, Tâm trạng, Thể lực)', v: [21, 19, 17, 15, 13, 11] },
      { opts: 'Sát thương thêm', v: [29, 27, 25, 23, 20, 17] },
    ],
  },
];

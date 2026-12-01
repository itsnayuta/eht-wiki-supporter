export const petEquipSets = [
  {
    name: 'Lữ Đoàn Thép (Steel Brigade)',
    hue: 197,
    items: [
      { part: 'Móng sắt', option: 'Giảm 10% sát thương nhận vào khi không ở trạng thái bị khống chế' },
      { part: 'Yên ngựa', option: 'Khuếch đại 30% DEF khi không ở trạng thái bị khống chế' },
      { part: 'Dây cương', option: 'Khuếch đại 10% ATK khi không ở trạng thái bị khống chế' },
    ],
  },
  {
    name: 'Thợ Săn Hèn Hạ (Vile Hunter)',
    hue: 285,
    items: [
      { part: 'Móng sắt', option: 'Tăng 10% sát thương gây ra lên kẻ địch đang bị làm chậm' },
      { part: 'Yên ngựa', option: 'Giảm 15% sát thương nhận vào từ kẻ địch đang bị làm chậm' },
      { part: 'Dây cương', option: 'Khi đánh thường có 25% tỷ lệ giảm 50% tốc độ tấn công của kẻ địch trong 3 giây' },
    ],
  },
  {
    name: 'Lời Nguyền Sa Ngã (Fallen Curse)',
    hue: 8,
    items: [
      {
        part: 'Móng sắt',
        option: 'Khuếch đại 30% hiệu ứng giảm ATK của kẻ địch',
        note: 'Áp dụng cho các nghề sở hữu kỹ năng hoặc đặc tính có hiệu ứng "giảm ATK của kẻ địch".',
        jobs: [
          { job: 'Dark Lord', skill: 'Polymorph' },
          { job: 'Đặc tính Thợ săn', skill: 'Curse (Nguyền Rủa)' },
          { job: 'Star Shooter', skill: 'Sao Suy Nhược' },
        ],
      },
      {
        part: 'Yên ngựa',
        option: 'Tăng 10% sát thương cho các đòn đánh có hiệu ứng Xuyên giáp (DEF-ignoring)',
        note: 'Áp dụng cho các kỹ năng có hiệu ứng bỏ qua phòng thủ. Riêng Aura Blade, Hands of God, Execution, Mystic Arrow chỉ kích hoạt ở đòn bỏ qua cả DEF lẫn Né tránh.',
        jobs: [
          { job: 'Sword Saint', skill: 'Aura Blade' },
          { job: 'Inquisitor', skill: 'Hands of God' },
          { job: 'Scout', skill: 'Poison Bomb' },
          { job: 'Warrior', skill: 'Pulverize' },
          { job: 'Destroyer', skill: 'Cyclone' },
          { job: 'Executor', skill: 'Execution' },
          { job: 'Arcane Archer', skill: 'Mystic Arrow' },
        ],
      },
      {
        part: 'Dây cương',
        option: 'Khuếch đại 20% hiệu ứng tăng sát thương kẻ địch phải nhận',
        note: 'Áp dụng cho các nghề sở hữu kỹ năng làm tăng sát thương kẻ địch phải chịu.',
        jobs: [
          { job: 'Dark Paladin', skill: 'Dark Weapon' },
          { job: 'Summon Archer', skill: 'Summon Phoenix' },
          { job: 'Deathbringer', skill: 'Mistilteinn' },
        ],
      },
    ],
  },
  {
    name: 'Kết Nối Thần Thánh (Sacred Bond)',
    hue: 52,
    items: [
      {
        part: 'Móng sắt',
        option: 'Khuếch đại 30% hiệu quả kỹ năng Hồi phục và Tạo khiên',
        note: 'Áp dụng cho các nghề có kỹ năng hồi HP hoặc tạo màn chắn bảo vệ.',
        jobs: [
          { job: 'Slayer', skill: 'Death Coil' },
          { job: 'Crusader', skill: 'Blessing' },
          { job: 'Minstrel', skill: 'Song of Peace' },
          { job: 'Oppositer', skill: 'Ice Shield' },
          { job: 'Sword Emperor', skill: 'Giáp Tử Thần' },
          { job: 'High Priest', skill: 'Ân Sủng của Ánh Sáng' },
          { job: 'High Priest', skill: 'Ánh Sáng của Sự Sống' },
        ],
      },
      { part: 'Yên ngựa', option: 'Khuếch đại 20% DEF cho đồng minh xung quanh' },
      { part: 'Dây cương', option: 'Khuếch đại 10% ATK cho đồng minh xung quanh' },
    ],
  },
];

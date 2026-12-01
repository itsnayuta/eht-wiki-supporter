<template>
  <section class="worldboss-guide">
    <h1>Vũ Khí Boss Thế Giới</h1>
    <p>So sánh chỉ số dòng chung và hiệu ứng kích hoạt giữa Boss Thế Giới Thường (Venom / Darkness) và Boss Thế Giới Anh Hùng (Glacial / Blaze).</p>
    <p class="note">
      Tham chiếu dữ liệu ver25.12.26 ·
      <a href="https://cafe.naver.com/evilhuntertycoon/50345" target="_blank" rel="noopener noreferrer">Xem bài gốc</a>
    </p>
    <nav class="weapon-shortcuts" aria-label="Mục lục vũ khí Boss Thế Giới">
      <a href="#weapon-common">Dòng chỉ số chung</a>
      <a href="#weapon-normal">Boss Thường</a>
      <a href="#weapon-hero">Boss Anh Hùng</a>
    </nav>

    <h2 id="weapon-common">Dòng Chỉ Số Chung</h2>
    <div class="table-scroll">
      <table>
        <caption>Chi tiết kỹ năng kích hoạt riêng từng vũ khí xem ở bảng bên dưới.</caption>
        <thead>
          <tr>
            <th scope="col">Chỉ số</th>
            <th scope="col">Boss Thường · Chưa Giới Hạn</th>
            <th scope="col">Boss Thường (Đã Giới Hạn) / Boss Anh Hùng</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in commonOptions" :key="row[0]">
            <th scope="row">{{ row[0] }}</th>
            <td>{{ row[1] }}</td>
            <td>{{ row[2] }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2 id="weapon-normal">Boss Thế Giới Thường: Venom / Darkness</h2>
    <p>Venom rơi từ Mãng Xà Độc (Poison Hydra), Darkness rơi từ Chúa Tể Hắc Ám (Lich Lord). Tỷ lệ kích hoạt và hiệu ứng kỹ năng giữ nguyên trước và sau khi Đột Phá Giới Hạn.</p>
    <div class="table-scroll desktop-weapons">
      <table class="weapon-table">
        <thead>
          <tr>
            <th scope="col">Hệ phái</th>
            <th scope="col">Vũ khí</th>
            <th scope="col">Khi tấn công quái</th>
            <th scope="col">Hiệu ứng kích hoạt</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in normalWeapons" :key="row[1]">
            <td>{{ row[0] }}</td>
            <th scope="row">{{ row[1] }}</th>
            <td>{{ row[2] }}<br /><strong>{{ row[3] }}</strong></td>
            <td>{{ row[4] }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mobile-weapons">
      <article v-for="row in normalWeapons" :key="row[1]">
        <p class="note">{{ row[0] }}</p>
        <h5>{{ row[1] }}</h5>
        <p class="proc-chance">Khi đánh quái: <strong>{{ row[2] }}</strong></p>
        <p><strong>{{ row[3] }}</strong></p>
        <p>{{ row[4] }}</p>
      </article>
    </div>

    <h2 id="weapon-hero">Boss Thế Giới Anh Hùng: Glacial / Blaze</h2>
    <p>Số liệu dựa trên vũ khí đã Siêu Việt. Khi đánh quái có tỷ lệ kích hoạt bên dưới, mỗi buff duy trì trong <strong>10 giây</strong>.</p>
    <div class="hero-grid">
      <article v-for="weapon in heroWeapons" :key="weapon.name">
        <h5>{{ weapon.name }}</h5>
        <p class="note">{{ weapon.job }} · {{ weapon.boss }}</p>
        <p><strong>{{ weapon.skill }}</strong> · Tỷ lệ {{ weapon.chance }} · 10 giây</p>
        <details>
          <summary>Xem 7 chỉ số Buff chi tiết</summary>
          <ul>
            <li v-for="effect in weapon.effects" :key="effect">{{ effect }}</li>
          </ul>
        </details>
      </article>
    </div>

    <p class="note">Khoảng chỉ số tuân theo bảng tổng hợp gốc; phân biệt tăng cộng thẳng và khuếch đại phần trăm theo mô tả kỹ năng trong game.</p>
  </section>
</template>

<script>
import { commonOptions, normalWeapons, heroWeapons } from '../data/worldBossWeaponData';

export default {
  name: 'WorldBossWeapons',
  data() {
    return { commonOptions, normalWeapons, heroWeapons };
  },
};
</script>

<style scoped>
.worldboss-guide {
  max-width: 1200px;
  box-sizing: border-box;
  margin: 8px auto;
  padding: 0 8px;
  text-align: left;
  color: var(--eht-ink);
  line-height: 1.65;
}

h3 {
  text-align: center;
}

h4 {
  margin: 28px 0 10px;
  font-size: 1.1rem;
  color: var(--eht-gold);
}

h5 {
  margin: 0;
  font-size: 1.05rem;
  color: var(--eht-gold-ink);
}

.note {
  color: var(--eht-ink-muted);
  font-size: 0.9rem;
}

a {
  color: var(--eht-gold-ink);
}

.table-scroll {
  overflow-x: auto;
}

table {
  table-layout: auto;
  width: 100%;
  border-collapse: collapse;
  margin: 12px 0;
  min-width: 530px;
}

.weapon-table {
  min-width: 700px;
  table-layout: fixed;
}

.weapon-table th:nth-child(1) {
  width: 13%;
}

.weapon-table th:nth-child(2) {
  width: 19%;
}

.weapon-table th:nth-child(3) {
  width: 22%;
}

.weapon-table tbody th {
  background: transparent;
}

caption {
  text-align: left;
  color: var(--eht-ink-muted);
  font-size: 0.9rem;
  padding-bottom: 8px;
}

th,
td {
  border: 1px solid var(--eht-border);
  padding: 12px;
  text-align: left;
  white-space: normal;
}

thead th {
  background: var(--eht-surface-2);
  color: var(--eht-gold);
}

tbody th {
  font-weight: 600;
  background: transparent;
}

tbody tr:nth-child(even) {
  background: var(--eht-surface-2);
}

.hero-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

article {
  border: 1px solid var(--eht-border);
  border-radius: 10px;
  padding: 18px;
  background: var(--eht-surface-2);
}

article p {
  margin: 8px 0;
}

ul {
  padding-left: 22px;
  margin-bottom: 0;
}

li {
  margin: 6px 0;
}

.mobile-weapons {
  display: none;
}

.weapon-shortcuts {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 20px 0;
}

.weapon-shortcuts a {
  padding: 10px 14px;
  background: var(--eht-emerald-soft);
  color: var(--eht-emerald-ink);
  border: 1px solid var(--eht-border);
  border-radius: 8px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
}

summary {
  cursor: pointer;
  padding: 10px 0;
  color: var(--eht-emerald-ink);
  min-height: 44px;
  box-sizing: border-box;
  font-weight: 600;
}

.proc-chance {
  color: var(--eht-emerald-ink);
}

@media (max-width: 640px) {
  .hero-grid {
    grid-template-columns: 1fr;
  }

  .worldboss-guide {
    padding: 0 4px;
  }
}

@media (max-width: 600px) {
  .desktop-weapons {
    display: none;
  }

  .mobile-weapons {
    display: grid;
    gap: 12px;
  }

  table {
    min-width: 0;
    font-size: 13px;
    table-layout: fixed;
  }

  th,
  td {
    padding: 8px 6px;
    overflow-wrap: anywhere;
  }

  article {
    border-radius: 12px;
  }

  h3 {
    text-align: left;
  }
}
</style>

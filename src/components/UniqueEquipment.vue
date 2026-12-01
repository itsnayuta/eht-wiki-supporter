<template>
  <div class="unique-container">
    <h1>Trang Bị Độc Nhất</h1>
    <div class="unique-tabs" role="group" aria-label="Chế độ trang bị Unique">
      <button
        v-for="m in uniqueModes"
        :key="m"
        type="button"
        :aria-pressed="uniqueMode === m"
        @click="uniqueMode = m"
      >
        {{ m }}
      </button>
    </div>

    <p class="rune-note">
      Rơi trong chế độ {{ uniqueMode }}. Trang bị bắt đầu rơi từ tầng hiển thị và tiếp tục rơi ở các tầng cao hơn. Tỷ lệ rơi tăng dần theo thứ tự: Quái thường &lt; Boss màn &lt; Boss Dã Ngoại.
    </p>

    <section v-for="stage in stagesOf(uniqueMode)" :key="stage" class="unique-stage-group">
      <h2>{{ stage }}</h2>
      <table class="unique-table stacked-reference" role="table" :aria-label="stage">
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">Tên Trang Bị</th>
            <th scope="col" role="columnheader">Vị trí</th>
            <th scope="col" role="columnheader">Dòng Đặc Hiệu (Unique Option)</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          <tr v-for="u in uniquesOf(uniqueMode, stage)" :key="u.name" role="row">
            <th class="unique-name" scope="row" role="rowheader">{{ u.name }}</th>
            <td class="unique-part" role="cell">{{ u.part }}</td>
            <td class="unique-option" role="cell">{{ u.option || 'Chưa cập nhật thông tin' }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <div class="guide-box">
      <h2>Thông Tin Chung Về Trang Bị Unique</h2>
      <ol class="rune-guide">
        <li>Trang bị Unique luôn có <b>tổng cộng 5 dòng</b>, gồm dòng đặc hiệu cố định và các dòng ngẫu nhiên còn lại.</li>
        <li>Có thể tinh chỉnh dòng đặc hiệu bằng <b>Chúc Phúc Thiên Sứ</b> (tỷ lệ thành công 25%, mua bằng 1.000 Điểm Chiến Thắng) hoặc <b>Chúc Phúc Đại Thiên Sứ</b> (vật phẩm trả phí).</li>
        <li>Một số món Unique (như Áo Nhẹ Cuồng Phong, Mũ Juggernaut, Áo Nhẹ Cuồng Phong Chân Chính) có thêm <b>1 dòng cố định ở hàng đầu</b> bên cạnh dòng đặc hiệu.</li>
        <li>Trang bị Unique không xuất hiện các dòng ngẫu nhiên dành riêng cho vũ khí.</li>
        <li>Đồ Unique của Abyss Boost có cấp vật phẩm, chỉ số cơ bản và biên độ dòng cao hơn một bậc so với Chaos Boost.</li>
      </ol>
    </div>

    <h2 id="unique-timeline-title">Lịch Cập Nhật Các Bậc Độ Khó</h2>
    <table class="unique-timeline-table stacked-reference" role="table" aria-labelledby="unique-timeline-title">
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader">Độ khó</th>
          <th scope="col" role="columnheader">Phiên bản</th>
          <th scope="col" role="columnheader">Thời điểm</th>
          <th scope="col" role="columnheader">Ghi chú</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr v-for="t in uniqueTimeline" :key="t.stage" role="row">
          <th class="timeline-stage" scope="row" role="rowheader">{{ t.stage }}</th>
          <td role="cell"><span class="stacked-label" aria-hidden="true">Phiên bản</span>{{ t.version }}</td>
          <td role="cell"><span class="stacked-label" aria-hidden="true">Thời điểm</span>{{ t.date }}</td>
          <td class="timeline-note stacked-full" :class="{ 'timeline-note-empty': !t.note }" role="cell">{{ t.note || '—' }}</td>
        </tr>
      </tbody>
    </table>
    <p class="rune-note">Mốc v1.331 và v1.367 ghi theo ngày đăng thông báo trước; bản cập nhật chính thức mở sau vài ngày.</p>
  </div>
</template>

<script>
import '../styles/referenceTables.css';
import { uniques, uniqueModes, uniqueTimeline } from '../data/uniqueData';

export default {
  name: 'UniqueEquipment',
  data() {
    return {
      uniques,
      uniqueModes,
      uniqueTimeline,
      uniqueMode: 'Chaos Boost',
    };
  },
  methods: {
    stagesOf(mode) {
      const seen = [];
      uniques.forEach(u => {
        if (u.mode === mode && !seen.includes(u.stage)) seen.push(u.stage);
      });
      return seen;
    },
    uniquesOf(mode, stage) {
      return uniques.filter(u => u.mode === mode && u.stage === stage);
    },
  },
};
</script>

<style scoped>
.unique-container {
  margin-top: 8px;
}

.unique-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.unique-tabs button {
  flex: 1 1 40%;
  max-width: 220px;
  min-height: 44px;
  padding-inline: 8px;
  font-size: 14px;
  font-weight: 700;
  border-radius: 8px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-surface-2);
  color: var(--eht-ink);
  cursor: pointer;
}

.unique-tabs button[aria-pressed="true"] {
  background: var(--eht-gold-soft);
  border-color: var(--eht-gold);
  color: var(--eht-gold-ink);
}

.rune-note {
  font-size: 14px;
  color: var(--eht-ink-muted);
  margin: 0 0 12px;
  text-align: left;
}

.unique-stage-group {
  margin: 24px 0;
}

.unique-container h2 {
  font-size: 19px;
  text-align: left;
  margin-bottom: 8px;
  color: var(--eht-gold-ink);
}

.unique-table,
.unique-timeline-table {
  table-layout: auto;
  width: 100%;
  font-size: 14px;
  text-align: left;
  border-collapse: collapse;
}

.stacked-reference thead th {
  background: var(--eht-surface-2);
  color: var(--eht-gold-ink);
}

.unique-name {
  font-weight: 700;
  color: var(--eht-gold-ink);
}

.timeline-stage {
  font-weight: 700;
}

.unique-timeline-table {
  margin-bottom: 12px;
}

@media (min-width: 701px) {
  .stacked-reference :is(th, td) {
    padding: 10px 12px;
    border: 1px solid var(--eht-border);
  }

  .unique-table th:first-child {
    width: 30%;
  }

  .unique-part {
    white-space: nowrap;
  }
}

@media (max-width: 700px) {
  .unique-table {
    --stacked-columns: minmax(0, 1fr) fit-content(34%);
  }

  .unique-table .unique-name {
    grid-column: auto;
  }

  .unique-part {
    color: var(--eht-ink-muted);
    font-size: 13px;
  }

  .unique-option {
    grid-column: 1 / -1;
  }

  .unique-timeline-table .timeline-note-empty {
    display: none;
  }
}

.guide-box {
  margin: 20px 0;
  padding: 16px 20px;
  border-radius: 10px;
  background: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
  text-align: left;
}

.guide-box h2 {
  margin-top: 0;
  text-align: left;
}

.rune-guide {
  margin: 0;
  padding-left: 20px;
}

.rune-guide li {
  margin-bottom: 6px;
}
</style>

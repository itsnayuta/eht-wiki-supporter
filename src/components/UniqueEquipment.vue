<template>
  <div class="unique-container">
    <h1>Trang Bị Độc Nhất</h1>
    <div class="unique-tabs" role="tablist" aria-label="Chế độ trang bị Unique">
      <button
        v-for="m in uniqueModes"
        :key="m"
        role="tab"
        :aria-selected="uniqueMode === m"
        :class="{ active: uniqueMode === m }"
        @click="uniqueMode = m"
      >
        {{ m }}
      </button>
    </div>

    <p class="rune-note">
      Rơi trong chế độ {{ uniqueMode }}. Trang bị bắt đầu rơi từ tầng hiển thị và tiếp tục rơi ở các tầng cao hơn. Tỷ lệ rơi tăng dần theo thứ tự: Quái thường &lt; Boss màn &lt; Boss Dã Ngoại.
    </p>

    <div v-for="stage in stagesOf(uniqueMode)" :key="stage" class="unique-stage-group">
      <h4>{{ uniqueMode }} · {{ stage }}</h4>
      <div class="rune-scroll">
        <table class="unique-table">
          <thead>
            <tr>
              <th>Tên Trang Bị</th>
              <th>Vị trí</th>
              <th>Dòng Đặc Hiệu (Unique Option)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in uniquesOf(uniqueMode, stage)" :key="u.name">
              <td class="unique-name">{{ u.name }}</td>
              <td>{{ u.part }}</td>
              <td class="unique-option">{{ u.option || 'Chưa cập nhật thông tin' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="guide-box">
      <h3>Thông Tin Chung Về Trang Bị Unique</h3>
      <ol class="rune-guide">
        <li>Trang bị Unique luôn có <b>tổng cộng 5 dòng</b>, gồm dòng đặc hiệu cố định và các dòng ngẫu nhiên còn lại.</li>
        <li>Có thể tinh chỉnh dòng đặc hiệu bằng <b>Chúc Phúc Thiên Sứ</b> (tỷ lệ thành công 25%, mua bằng 1.000 Điểm Chiến Thắng) hoặc <b>Chúc Phúc Đại Thiên Sứ</b> (vật phẩm trả phí).</li>
        <li>Một số món Unique (như Áo Nhẹ Cuồng Phong, Mũ Juggernaut, Áo Nhẹ Cuồng Phong Chân Chính) có thêm <b>1 dòng cố định ở hàng đầu</b> bên cạnh dòng đặc hiệu.</li>
        <li>Trang bị Unique không xuất hiện các dòng ngẫu nhiên dành riêng cho vũ khí.</li>
        <li>Đồ Unique của Abyss Boost có cấp vật phẩm, chỉ số cơ bản và biên độ dòng cao hơn một bậc so với Chaos Boost.</li>
      </ol>
    </div>

    <h3>Lịch Cập Nhật Các Bậc Độ Khó</h3>
    <div class="rune-scroll">
      <table class="unique-timeline-table">
        <thead>
          <tr>
            <th>Độ khó</th>
            <th>Phiên bản</th>
            <th>Thời điểm</th>
            <th>Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in uniqueTimeline" :key="t.stage">
            <td class="timeline-stage">{{ t.stage }}</td>
            <td>{{ t.version }}</td>
            <td>{{ t.date }}</td>
            <td class="timeline-note">{{ t.note || '-' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="rune-note">Mốc v1.331 và v1.367 ghi theo ngày đăng thông báo trước; bản cập nhật chính thức mở sau vài ngày.</p>
  </div>
</template>

<script>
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
  justify-content: center;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.unique-tabs button {
  flex: 1 1 40%;
  max-width: 220px;
  min-height: 44px;
  font-size: 14px;
  font-weight: 700;
  border-radius: 8px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-surface-2);
  color: var(--eht-ink);
  cursor: pointer;
}

.unique-tabs button.active {
  background: var(--eht-gold);
  border-color: var(--eht-gold);
  color: #18140d;
}

.rune-note {
  font-size: 13px;
  color: var(--eht-ink-muted);
  margin: 0 0 12px;
  text-align: left;
}

.rune-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.unique-stage-group {
  margin-bottom: 18px;
}

.unique-stage-group h4 {
  text-align: left;
  margin-bottom: 6px;
  color: var(--eht-gold);
}

.unique-table,
.unique-timeline-table {
  table-layout: auto;
  width: 100%;
  font-size: 13px;
  border-collapse: collapse;
}

.unique-table th,
.unique-table td,
.unique-timeline-table th,
.unique-timeline-table td {
  padding: 8px 10px;
  border: 1px solid var(--eht-border);
}

.unique-table th,
.unique-timeline-table th {
  background: var(--eht-surface-2);
  color: var(--eht-gold);
}

.unique-table .unique-name {
  font-weight: 700;
  color: var(--eht-gold-ink);
  text-align: left;
}

.unique-table td:nth-child(2) {
  white-space: nowrap;
}

.unique-table .unique-option {
  text-align: left;
}

.unique-timeline-table .timeline-stage {
  font-weight: 700;
  text-align: left;
}

.unique-timeline-table .timeline-note {
  text-align: left;
  white-space: normal;
}

.guide-box {
  margin: 20px 0;
  padding: 16px 20px;
  border-radius: 10px;
  background: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
  text-align: left;
}

.guide-box h3 {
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

<template>
  <div class="relic-container">
    <section class="relic-planner">
      <h1>Di Tích &amp; Xu</h1>
      <p>So sánh thời gian tối đa Di Tích khi mở rương ngẫu nhiên hoặc tự chọn.</p>
      <div class="results" aria-live="polite">
        <dl class="relic-overview">
          <div>
            <dt>Xu mỗi tuần</dt>
            <dd>{{ fmt(weekly) }} <small>xu</small></dd>
          </div>
          <div>
            <dt>Mảnh còn thiếu</dt>
            <dd>{{ missing.toLocaleString('vi-VN') }} <small>/ 8.130</small></dd>
          </div>
        </dl>
        <div class="result-grid">
          <div class="result-card">
            <h2>Rương ngẫu nhiên</h2>
            <strong>{{ days(random.mean) }}</strong>
            <p>{{ fmt(weekly / 10) }} Di Tích / tuần</p>
          </div>
          <div class="result-card">
            <h2>Rương tự chọn</h2>
            <strong>{{ days(missing * 50) }}</strong>
            <p>{{ fmt(weekly / 50) }} Di Tích / tuần</p>
          </div>
        </div>
        <details class="estimate-details">
          <summary>Chi tiết ước tính</summary>
          <p>Rương ngẫu nhiên cần khoảng <strong>{{ fmt(random.mean) }} xu</strong>. Khoảng 80% mô phỏng nằm trong khoảng {{ days(random.low) }} đến {{ days(random.high) }}.</p>
          <p>Rương tự chọn cần <strong>{{ fmt(missing * 50) }} xu</strong> để lấy đúng những Di Tích còn thiếu.</p>
          <p>Mỗi phương án dùng toàn bộ xu trong tuần.</p>
        </details>
      </div>

      <h2>Tùy chỉnh thu nhập và Di Tích hiện có</h2>
      <p>
        Ước tính lượng Xu Di Tích kiếm được trong 7 ngày tới dựa trên tần suất tham gia của bạn. Săn Boss Dã Ngoại và Thám Hiểm không rơi xu mỗi lượt nên hệ thống tính theo giá trị trung bình.
      </p>
      <p class="note" role="status">{{ saveMessage }}</p>
      <p class="note">
        Mặc định ban đầu: Boss Thế Giới Bậc 4 (3 lần/tuần), Boss Dã Ngoại 3 lần/ngày, Thám Hiểm 2 lần/ngày và ví dụ các Di Tích Lv.3~5. Mọi thay đổi được lưu tự động cho lần truy cập sau. Mức thưởng Thám Hiểm 35 xu là giả định; hãy chỉnh lại theo lượng xu thực tế nhận được khi trúng (1~7 xu theo thông báo).
      </p>

      <div class="boss-grid">
        <fieldset v-for="b in bosses" :key="b.tier">
          <legend>{{ b.label }}</legend>
          <label :for="b.tier">Bậc thưởng (Tier)</label>
          <div class="tier-control">
            <input :id="b.tier" type="number" min="1" max="5" step="1" :value="settings[b.tier]" @input="set(b.tier, $event, 1, 5)" />
            <span>Bậc</span>
            <input type="range" min="1" max="5" step="1" :aria-label="'Thanh chọn bậc ' + b.label" :value="settings[b.tier]" @input="set(b.tier, $event, 1, 5)" />
          </div>
          <p class="boss-reward-preview">{{ 45 - 5 * settings[b.tier] }} xu / lần nhận (đã gồm 10 xu tham gia)</p>
          <label :for="b.times">Số lần nhận thưởng / tuần</label>
          <input :id="b.times" type="number" min="0" max="100" :value="settings[b.times]" @input="set(b.times, $event, 0, 100)" />
        </fieldset>
      </div>

      <div class="income-grid">
        <label v-for="f in fields" :key="f.key" :for="'income-' + f.key">
          <span>{{ f.label }}</span>
          <input
            :id="'income-' + f.key"
            type="number"
            :min="f.min || 0"
            :max="f.max || 100000"
            step="1"
            :value="settings[f.key]"
            @input="set(f.key, $event, f.min || 0, f.max || 100000)"
          />
        </label>
      </div>

      <p class="note">
        Boss Dã Ngoại tính trung bình 50% × 10 xu = 5 xu/lần; Thám Hiểm tính 20% × số xu theo khu vực. Khai Quật Di Tích hồi 1 xu mỗi 2 giờ (nhận đủ 24h/ngày sẽ được 84 xu/tuần). Hãy thu hoạch trước khi đầy 6 lượt tích trữ và trừ đi số giờ bị bỏ lỡ. Mùa Chiến Trường Vinh Quang kéo dài 14 ngày.
      </p>

      <div class="planner-scroll">
        <table>
          <thead>
            <tr>
              <th>Nguồn thu</th>
              <th>Công thức tính</th>
              <th>Xu kiếm được / tuần</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, index) in income" :key="row[0]">
              <td>{{ row[0] }}</td>
              <td>{{ incomeExplanation[index] }}</td>
              <td class="income-val">{{ fmt(row[1]) }} xu</td>
            </tr>
          </tbody>
        </table>
      </div>

      <details class="owned-details">
        <summary>Cấp Di Tích Hiện Có &amp; Số Mảnh Đã Tích (Tự động lưu)</summary>
        <p class="note-body">Nhập cấp hiện tại và số mảnh đang tích hướng tới cấp tiếp theo giống trong game (ví dụ: Lv.4 đang có 15 / 25). Khi đổi cấp, số mảnh tích thêm sẽ đặt lại từ 0.</p>
        <div class="bulk-level-row">
          <label for="relic-bulk-select">Áp dụng hàng loạt cho tất cả Di Tích</label>
          <select id="relic-bulk-select" aria-label="Áp dụng cấp hàng loạt cho tất cả Di Tích" @change="setAll($event)">
            <option value="">Chọn cấp</option>
            <option v-for="(n, level) in thresholds" :key="level" :value="n">
              {{ level === 0 ? 'Chưa sở hữu' : 'Lv.' + level }}
            </option>
          </select>
        </div>
        <div class="planner-scroll">
          <table>
            <thead>
              <tr>
                <th>Di Tích</th>
                <th>Cấp độ</th>
                <th>Đã có / Cần lên cấp tiếp</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in relics" :key="r.storageKey">
                <td>{{ r.name }}</td>
                <td>
                  <select :aria-label="'Cấp ' + r.name" :value="levelOf(owned[i])" @change="owned[i] = thresholds[Number($event.target.value)]">
                    <option v-for="(n, level) in thresholds" :key="level" :value="level">
                      {{ level === 0 ? 'Chưa sở hữu' : 'Lv.' + level }}
                    </option>
                  </select>
                </td>
                <td>
                  <span v-if="levelOf(owned[i]) === 10" class="max-badge">Đạt tối đa</span>
                  <template v-else>
                    <input
                      type="number"
                      min="0"
                      :max="nextCount(i)"
                      :aria-label="'Số mảnh tích lũy cho ' + r.name"
                      :value="owned[i] - thresholds[levelOf(owned[i])]"
                      @input="setExtra(i, $event)"
                    />
                    <span class="next-denom">/ {{ nextCount(i) }}</span>
                  </template>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>

      <label class="wallet" for="relic-wallet-input">
        <span>Xu Di Tích hiện có trong túi</span>
        <input id="relic-wallet-input" type="number" min="0" max="100000" v-model.number="wallet" aria-label="Xu Di Tích hiện có" />
      </label>

      <p class="note">
        Đơn giá: Gói 5 Rương Ngẫu Nhiên = 50 xu / Gói 25 Rương = 250 xu; Rương Tự Chọn = 50 xu/cái (tính 1 Di Tích mỗi rương). Số Di Tích mỗi tuần tính theo giá trị quy đổi trung bình từ tổng xu.
      </p>
      <p class="note">
        Ước tính Rương Ngẫu Nhiên dựa trên tỷ lệ rơi 1/30 cho mỗi Di Tích, chạy 256 lần mô phỏng và đổi ngay mỗi Di Tích dư lấy 5 xu. Thời gian thực tế có thể chênh lệch theo lịch thưởng và vận may.
      </p>
    </section>

    <details class="owned-details relic-sources">
      <summary>Nguồn Nhận Xu Di Tích</summary>
      <p>Chỉ số từ Di Tích (Thánh Vật) đã sưu tầm được áp dụng cho toàn bộ Thợ Săn trong Thị Trấn và mọi chế độ chơi.</p>
      <div class="planner-scroll">
        <table>
          <thead>
            <tr>
              <th>Nguồn nhận</th>
              <th>Điều kiện nhận</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in tokenSources" :key="row[0]">
              <th>{{ row[0] }}</th>
              <td>{{ row[1] }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        <a href="https://cafe.naver.com/evilhuntertycoon/51391" target="_blank" rel="noopener noreferrer">
          Nguồn gốc: Hướng dẫn chính thức v1.376
        </a>
      </p>
    </details>

    <h3>Hiệu Ứng Buff Toàn Bộ 30 Di Tích</h3>
    <p class="rune-note">Mỗi Di Tích đều có tỷ lệ rơi 1/30. Các mốc chỉ số hiển thị lần lượt từ Lv.1 đến Lv.10.</p>
    <div class="rune-scroll">
      <table class="relic-table">
        <thead>
          <tr>
            <th>Tên Di Tích</th>
            <th>Hiệu ứng Buff (Lv.1 đến Lv.10)</th>
            <th>Tỷ lệ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in relics" :key="r.storageKey">
            <td class="relic-name">{{ r.name }}</td>
            <td class="relic-effect">{{ r.effect }}</td>
            <td>{{ r.prob }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3>Số Mảnh Cần Để Nâng Cấp Di Tích</h3>
    <p class="rune-note">Nhận 1 mảnh đầu tiên sẽ mở khóa ở Lv.1, sau đó cần tích thêm số mảnh dưới đây cho từng mốc nâng cấp.</p>
    <div class="rune-scroll">
      <table class="relic-levelup-table">
        <thead>
          <tr>
            <th v-for="l in relicLevelUp" :key="l.step">{{ l.step }}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td v-for="l in relicLevelUp" :key="l.step">{{ l.count }} mảnh</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="guide-box">
      <h3>Lưu Ý Nhanh</h3>
      <ol class="rune-guide">
        <li>Di Tích đã đạt cấp tối đa (Lv.10) khi mở trùng thêm sẽ đổi được qua <b>Đổi Di Tích Dư</b>: 1 mảnh dư = 5 Xu Di Tích.</li>
        <li>Thông số được đồng bộ theo bản cập nhật v1.376.</li>
      </ol>
    </div>
  </div>
</template>

<script>
import { relics, relicLevelUp } from '../data/relicData';
import { tokenSources } from '../data/referenceData';
import { bounded, weeklyIncome, estimateRandom, daysNeeded, MAX_COPIES } from '../utils/relicCalculator';
import { normalizeState, loadState, saveState } from '../utils/relicStorage';

const thresholds = [0, 1];
relicLevelUp.forEach(row => thresholds.push(thresholds[thresholds.length - 1] + row.count));

const STORAGE_KEYS = relics.map(r => r.storageKey);

export default {
  name: 'RelicCalculator',
  data: () => ({
    relics,
    relicLevelUp,
    tokenSources,
    thresholds,
    ...normalizeState(null, STORAGE_KEYS),
    saveMessage: '',
    bosses: [
      { label: 'Boss Thế Giới (Thường)', tier: 'worldTier', times: 'worldTimes' },
      { label: 'Boss Thế Giới (Anh Hùng)', tier: 'heroTier', times: 'heroTimes' },
    ],
    fields: [
      { key: 'field', label: 'Số lần thưởng Boss Dã Ngoại / ngày' },
      { key: 'expeditions', label: 'Số lần hoàn thành Thám Hiểm / ngày' },
      { key: 'expeditionTokens', label: 'Xu khi trúng thưởng Thám Hiểm (giả định)', min: 1, max: 1000 },
      { key: 'excavationHours', label: 'Số giờ nhận Khai Quật Di Tích / ngày', max: 24 },
      { key: 'challenger', label: 'Mua ở Tiệm Thách Đấu / tuần', max: 2 },
      { key: 'medal', label: 'Mua ở Tiệm Huy Chương Chiến Thắng / mùa', max: 2 },
      { key: 'extra', label: 'Xu bổ sung khác / tuần (Tiệm Thưởng...)' },
    ],
  }),
  created() {
    try {
      const state = loadState(window.localStorage, STORAGE_KEYS);
      this.settings = state.settings;
      this.owned = state.owned;
      this.wallet = state.wallet;
      this.persist();
    } catch {
      this.saveMessage = 'Trình duyệt đang chặn lưu trữ cục bộ. Dữ liệu nhập sẽ mất khi tải lại trang.';
    }
  },
  watch: {
    settings: {
      deep: true,
      handler() {
        this.persist();
      },
    },
    owned: {
      deep: true,
      handler() {
        this.persist();
      },
    },
    wallet() {
      this.persist();
    },
  },
  computed: {
    incomeExplanation() {
      const s = this.settings;
      return [
        `${s.worldTimes} lần/tuần × ${45 - 5 * s.worldTier} xu`,
        `${s.heroTimes} lần/tuần × ${45 - 5 * s.heroTier} xu`,
        `${s.field} lần/ngày × 7 ngày × 50% × 10 xu`,
        `${s.expeditions} lần/ngày × 7 ngày × 20% × ${s.expeditionTokens} xu`,
        `${s.excavationHours} giờ/ngày ÷ 2 giờ × 7 ngày`,
        `${s.challenger} lần mua/tuần × 100 xu`,
        `${s.medal} lần mua/2 tuần × 200 xu ÷ 2`,
        'Xu cộng thêm nhập thủ công mỗi tuần',
      ];
    },
    income() {
      return weeklyIncome(this.settings);
    },
    weekly() {
      return this.income.reduce((sum, row) => sum + row[1], 0);
    },
    missing() {
      return this.owned.reduce((sum, n) => sum + MAX_COPIES - bounded(n, 0, MAX_COPIES, true), 0);
    },
    random() {
      return estimateRandom(this.owned);
    },
  },
  methods: {
    bounded,
    persist() {
      let ok = false;
      try {
        ok = saveState(window.localStorage, this, STORAGE_KEYS);
      } catch {
        /* Bộ nhớ cục bộ có thể bị tắt */
      }
      this.saveMessage = ok
        ? 'Đã tự động lưu trên trình duyệt này. Khi mở lại trên cùng thiết bị, dữ liệu sẽ được khôi phục.'
        : 'Không thể tự động lưu. Dữ liệu vừa nhập có thể bị mất khi tải lại trang.';
    },
    nextCount(i) {
      const level = this.levelOf(this.owned[i]);
      return level < 10 ? thresholds[level + 1] - thresholds[level] : 0;
    },
    setExtra(i, event) {
      const base = thresholds[this.levelOf(this.owned[i])];
      this.owned[i] = base + bounded(event.target.value, 0, this.nextCount(i), true);
    },
    set(key, event, min, max) {
      const n = bounded(event.target.value, min, max, true);
      this.settings[key] = n;
      event.target.value = n;
    },
    setAll(event) {
      if (event.target.value !== '') {
        this.owned = this.relics.map(() => Number(event.target.value));
      }
    },
    levelOf(n) {
      return thresholds.reduce((level, count, i) => (n >= count ? i : level), 0);
    },
    fmt(n) {
      return n.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
    },
    days(cost) {
      const d = daysNeeded(cost, this.wallet, this.weekly);
      return d === null ? 'Hãy nhập nguồn thu xu' : d === 0 ? 'Đã đủ (0 ngày)' : 'Khoảng ' + d.toLocaleString('vi-VN') + ' ngày';
    },
  },
};
</script>

<style scoped>
.relic-container {
  margin-top: 8px;
}

.relic-planner {
  margin: 0 0 28px;
  text-align: left;
  line-height: 1.6;
}

.planner-scroll,
.rune-scroll {
  overflow-x: auto;
  margin: 14px 0;
}

.relic-planner table {
  width: 100%;
  min-width: 360px;
  table-layout: auto;
  text-align: left;
  border-collapse: collapse;
  font-size: 14px;
}

.relic-planner th,
.relic-planner td {
  border: 1px solid var(--eht-border);
  padding: 9px 12px;
}

.relic-planner th {
  background: var(--eht-surface-2);
  color: var(--eht-gold);
}

.income-val {
  font-weight: 700;
  color: var(--eht-gold-ink);
  white-space: nowrap;
}

.boss-grid,
.result-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

fieldset {
  min-width: 0;
  border: 1px solid var(--eht-border-strong);
  border-radius: 10px;
  padding: 16px;
  background: var(--eht-surface-2);
}

legend,
h4 {
  font-weight: 700;
  color: var(--eht-gold);
}

.boss-reward-preview {
  font-size: 13px;
  color: var(--eht-emerald-ink);
  font-weight: 600;
  margin: 8px 0 12px;
}

.tier-control {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
}

.relic-planner input[type="number"] {
  width: 90px;
  min-height: 40px;
  box-sizing: border-box;
  padding: 6px 8px;
  border: 1px solid var(--eht-border-strong);
  border-radius: 6px;
  font-size: 15px;
  background: var(--eht-input-bg);
  color: var(--eht-ink);
}

.relic-planner input[type="range"] {
  flex: 1;
  min-width: 60px;
  width: 100%;
  accent-color: var(--eht-gold);
  cursor: pointer;
}

.income-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 20px;
}

.income-grid label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
  border-radius: 8px;
  font-size: 14px;
}

.note,
.note-body {
  color: var(--eht-ink-muted);
  font-size: 13px;
}

.owned-details {
  margin: 20px 0;
  border: 1px solid var(--eht-border);
  border-radius: 10px;
  padding: 12px 16px;
  background: var(--eht-surface-2);
}

.bulk-level-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin: 10px 0;
}

.max-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--eht-emerald-soft);
  color: var(--eht-emerald-ink);
  font-weight: 700;
  font-size: 12px;
}

.next-denom {
  margin-left: 6px;
  color: var(--eht-ink-muted);
}

.results {
  margin: 16px 0 24px;
}

.relic-overview {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 13px;
  margin: 0 0 10px;
  background: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
  border-radius: 8px;
}

.relic-overview dt {
  color: var(--eht-ink-muted);
  font-size: 0.875rem;
}

.relic-overview dd {
  margin: 3px 0 0;
  font-size: clamp(1.125rem, 3.1vw, 1.65rem);
  font-weight: 750;
  font-variant-numeric: tabular-nums;
}

.relic-overview small {
  font-size: 0.7em;
  color: var(--eht-ink-muted);
}

.result-card {
  background: var(--eht-surface);
  border: 1px solid var(--eht-border);
  border-radius: 8px;
  padding: 14px;
}

.result-card h2 {
  margin: 0 0 6px;
  font-size: 0.875rem;
}

.result-card p {
  margin: 4px 0 0;
  font-size: 0.8125rem;
}

.result-grid strong {
  font-size: clamp(1rem, 2.3vw, 1.375rem);
  color: var(--eht-gold-ink);
  line-height: 1.35;
}

.estimate-details summary {
  display: list-item;
  padding-block: 10px;
}

.estimate-details p {
  margin: 0 0 9px;
}

summary {
  cursor: pointer;
  font-weight: 700;
  color: var(--eht-gold);
  min-height: 44px;
  display: flex;
  align-items: center;
}

select {
  padding: 7px 10px;
  font-size: 14px;
  min-height: 40px;
  border-radius: 6px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-input-bg);
  color: var(--eht-ink);
}

a {
  color: var(--eht-gold-ink);
}

.wallet {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
  padding: 10px 14px;
  border-radius: 8px;
  background: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
  font-weight: 600;
}

.rune-note {
  font-size: 13px;
  color: var(--eht-ink-muted);
  margin: 0 0 10px;
  text-align: left;
}

.relic-table {
  table-layout: auto;
  width: 100%;
  font-size: 12px;
}

.relic-table th,
.relic-table td {
  padding: 8px 10px;
}

.relic-table .relic-name {
  font-weight: 700;
  white-space: nowrap;
  color: var(--eht-gold-ink);
}

.relic-table .relic-effect {
  text-align: left;
}

.relic-levelup-table {
  table-layout: auto;
  width: 100%;
  font-size: 12px;
}

.relic-levelup-table th,
.relic-levelup-table td {
  padding: 8px 6px;
}

.relic-levelup-table td {
  font-weight: 700;
}

.guide-box {
  margin-top: 20px;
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

@media (max-width: 640px) {
  .boss-grid,
  .income-grid {
    grid-template-columns: 1fr;
  }

  .result-card {
    padding: 10px;
  }

  .relic-planner th,
  .relic-planner td {
    padding: 8px;
  }
}
</style>

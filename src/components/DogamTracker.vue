<template>
  <div class="dogam-container">
    <h1>Bộ Sưu Tập &amp; Rương</h1>
    <details class="dogam-recommendations">
      <summary>{{ t.dogam.priorityTitle }}</summary>
      <p class="rune-note">{{ t.dogam.priorityDesc }}</p>
      <div class="dogam-scroll">
        <table class="dogam-priority">
          <thead>
            <tr>
              <th>{{ t.dogam.boxCol }}</th>
              <th>{{ t.dogam.remainCountCol }}</th>
              <th>{{ t.dogam.remainRateCol }}</th>
              <th>{{ t.dogam.expectedCol }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in boxStats" :key="b.id" :class="{ 'best-box': b.id === bestBox?.id }">
              <td class="box-name">
                {{ b.label }}
                <span v-if="b.id === bestBox?.id" class="best-badge">{{ t.dogam.bestBadge }}</span>
              </td>
              <td>{{ b.remainCount }} / {{ b.total }}{{ t.dogam.typesUnit }}</td>
              <td class="remain-rate">{{ b.remainRate }}%</td>
              <td>{{ b.expected === null ? t.dogam.done : b.expected + t.dogam.timesUnit }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>
    <p v-if="bestBox" class="dogam-recommended">{{ bestBox.label }} · {{ bestBox.remainRate }}% cơ hội nhận món mới</p>

    <div class="dogam-sections" role="tablist" aria-label="Phân mục Bộ Sưu Tập">
      <button
        v-for="s in dogamSectionList"
        :key="s.id"
        role="tab"
        :aria-selected="dogamSection === s.id"
        :class="{ active: dogamSection === s.id }"
        @click="dogamSection = s.id"
      >
        {{ t.dogam.sections[s.id] || s.label }}
      </button>
    </div>

    <div class="dogam-tools">
      <label class="dogam-search">
        <span>Tìm bộ hoặc món</span>
        <input v-model="query" type="search" placeholder="Nhập tên bộ hoặc món" />
      </label>
      <label class="dogam-filter">
        <input type="checkbox" v-model="dogamHideOwned" /> {{ t.dogam.hideOwned }}
      </label>
      <span class="dogam-tool-buttons">
        <button type="button" @click="setSectionOwned(true)">{{ searchQuery ? 'Đánh dấu kết quả' : 'Đánh dấu cả mục' }}</button>
        <button type="button" @click="setSectionOwned(false)">{{ searchQuery ? 'Bỏ dấu kết quả' : 'Bỏ dấu cả mục' }}</button>
      </span>
    </div>

    <div class="dogam-scroll" v-if="dogamSection === 'sets'">
      <table class="dogam-table dogam-set-table">
        <thead>
          <tr>
            <th>{{ t.dogam.cols.cat }}</th>
            <th>{{ t.dogam.cols.name }}</th>
            <th>{{ t.dogam.cols.src }}</th>
            <th>{{ t.dogam.cols.rate }}</th>
            <th>{{ t.dogam.cols.owned }}</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="g in visibleSetGroups" :key="g.no">
            <tr class="set-head">
              <td colspan="5">
                <button type="button" class="set-toggle" :aria-expanded="isSetOpen(g.no)" @click="toggleSet(g.no)">
                  <span>{{ g.set }}</span>
                  <span class="set-progress" :class="{ done: g.ownedCount === g.total }">{{ g.ownedCount }}/{{ g.total }}</span>
                </button>
              </td>
            </tr>
            <tr v-for="it in (isSetOpen(g.no) ? g.items : [])" :key="it.key" :class="{ owned: isOwned(it.key) }">
              <td>{{ it.cat }}</td>
              <td class="item-name">{{ it.name }}</td>
              <td :class="{ 'src-box': isBoxSource(it.src) }">{{ it.src || '-' }}</td>
              <td>{{ it.rate === null ? '-' : it.rate + '%' }}</td>
              <td><input type="checkbox" :aria-label="'Đã sở hữu ' + it.name" :checked="isOwned(it.key)" @change="toggleOwned(it.key)" /></td>
            </tr>
          </template>
          <tr v-if="!visibleSetGroups.length">
            <td colspan="5" class="dogam-empty">{{ emptyText }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="dogam-scroll" v-else-if="dogamSection === '촌비'">
      <table class="dogam-table dogam-chonbi-table">
        <thead>
          <tr>
            <th>{{ t.dogam.cols.cat }}</th>
            <th>{{ t.dogam.cols.name }}</th>
            <th>{{ t.dogam.cols.rate }}</th>
            <th>{{ t.dogam.cols.owned }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(it, i) in visibleChonbiItems" :key="i" :class="{ owned: it.key && isOwned(it.key) }">
            <td>{{ it.cat }}</td>
            <td class="item-name">{{ it.name }}</td>
            <td>{{ it.rate }}%</td>
            <td>
              <input v-if="it.key" type="checkbox" :aria-label="'Đã sở hữu ' + it.name" :checked="isOwned(it.key)" @change="toggleOwned(it.key)" />
              <span v-else class="not-collectible">{{ t.dogam.nonCollectible }}</span>
            </td>
          </tr>
          <tr v-if="!visibleChonbiItems.length">
            <td colspan="4" class="dogam-empty">{{ emptyText }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="dogam-scroll" v-else>
      <table class="dogam-table dogam-box-table">
        <thead>
          <tr>
            <th>{{ t.dogam.cols.cat }}</th>
            <th>{{ t.dogam.cols.name }}</th>
            <th>{{ t.dogam.cols.eff }}</th>
            <th>{{ t.dogam.cols.rate }}</th>
            <th>{{ t.dogam.cols.owned }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(it, i) in visibleBoxItems" :key="i" :class="{ owned: isOwned(it.key) }">
            <td>{{ it.cat }}</td>
            <td class="item-name">{{ it.name }}</td>
            <td class="item-eff">{{ it.eff || '-' }}</td>
            <td>{{ it.rate }}%</td>
            <td><input type="checkbox" :aria-label="'Đã sở hữu ' + it.name" :checked="isOwned(it.key)" @change="toggleOwned(it.key)" /></td>
          </tr>
          <tr v-if="!visibleBoxItems.length">
            <td colspan="5" class="dogam-empty">{{ emptyText }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="guide-box">
      <h3>{{ t.common.guideHeading }}</h3>
      <ol class="dogam-guide">
        <li>Mọi món đồ đã đánh dấu được tự động lưu trên trình duyệt để sử dụng lại cho những lần sau.</li>
        <li>Khi đánh dấu ở mục Hộp Lấp Lánh A, Hộp Lấp Lánh B hoặc Rương Bí Mật Thị Trưởng, trạng thái sở hữu cũng tự đồng bộ sang bảng <b>Bộ Sưu Tập (61 Sets)</b> và ngược lại.</li>
        <li>Theo dõi bảng <b>Ưu tiên mở Rương Ngoại Trang</b> ở trên: rương có tổng tỷ lệ còn lại cao nhất sẽ mang lại cơ hội mở trúng món mới cao nhất.</li>
        <li>Trong Rương Bí Mật Thị Trưởng chỉ các vật phẩm ngoại trang mới tính vào Bộ Sưu Tập; các phần thưởng tài nguyên sẽ hiển thị Không lưu.</li>
        <li>Các món rơi từ Sân Trước, Đá Quý hoặc Xương/Nanh ngoài rương cần được đánh dấu thủ công trực tiếp tại tab Bộ Sưu Tập.</li>
        <li>Mẹo nhanh: Nếu bạn đã sưu tầm gần đủ, hãy bấm <b>Đánh dấu tất cả</b> rồi bỏ tick vài món còn thiếu.</li>
      </ol>
    </div>
  </div>
</template>

<script>
import { dogamSets, boxAItems, boxBItems, chonbiItems, boxes } from '../data/dogamData';
import { VI_TEXT } from '../i18n/translations';
import { searchText } from '../utils/searchText';

const BOX_SOURCES = ['반짝A', '반짝B', '촌비', 'Lấp Lánh A', 'Lấp Lánh B', 'Bí Mật TT'];
const STORAGE_KEY = 'dogamOwnedItems';

export default {
  name: 'DogamTracker',
  data() {
    return {
      dogamOwned: {},
      dogamSection: 'sets',
      dogamHideOwned: false,
      query: '',
      openSets: {},
      closedSearchSets: {},
      dogamSectionList: [
        { id: 'sets', label: 'Bộ Sưu Tập (61 Sets)' },
        { id: '반짝A', label: 'Hộp Lấp Lánh A' },
        { id: '반짝B', label: 'Hộp Lấp Lánh B' },
        { id: '촌비', label: 'Rương Bí Mật Thị Trưởng' },
      ],
    };
  },
  mounted() {
    this.loadDogamOwned();
  },
  computed: {
    t() {
      return VI_TEXT;
    },
    searchQuery() {
      return searchText(this.query.trim());
    },
    emptyText() {
      return this.searchQuery ? 'Không tìm thấy món phù hợp.' : this.t.dogam.empty;
    },
    boxStats() {
      return boxes.map(box => {
        const remain = box.items.filter(item => !this.dogamOwned[item.key]);
        const remainRate = remain.reduce((sum, item) => sum + (item.rate || 0), 0);
        return {
          id: box.id,
          label: box.label,
          total: box.items.length,
          remainCount: remain.length,
          remainRate: Math.round(remainRate * 1000) / 1000,
          expected: remainRate > 0 ? Math.ceil(100 / remainRate) : null,
        };
      });
    },
    bestBox() {
      const best = this.boxStats.reduce(
        (acc, b) => (b.remainRate > acc.remainRate ? b : acc),
        { remainRate: 0, id: null }
      );
      return best.remainRate > 0 ? best : null;
    },
    visibleSetGroups() {
      const groups = [];
      let current = null;
      dogamSets.forEach(item => {
        if (!current || current.no !== item.no) {
          current = { no: item.no, set: item.set, items: [], ownedCount: 0, total: 0 };
          groups.push(current);
        }
        current.total += 1;
        if (this.dogamOwned[item.key]) current.ownedCount += 1;
        if (this.matches(item)) current.items.push(item);
      });
      return groups.filter(g => g.items.length > 0);
    },
    visibleBoxItems() {
      const items = this.dogamSection === '반짝A' ? boxAItems : boxBItems;
      return items.filter(this.matches);
    },
    visibleChonbiItems() {
      return chonbiItems.filter(this.matches);
    },
  },
  watch: {
    searchQuery() {
      this.closedSearchSets = {};
    },
  },
  methods: {
    matches(item) {
      return (!this.dogamHideOwned || !this.dogamOwned[item.key])
        && searchText([item.set, item.name].join(' ')).includes(this.searchQuery);
    },
    isSetOpen(number) {
      return this.searchQuery ? !this.closedSearchSets[number] : !!this.openSets[number];
    },
    toggleSet(number) {
      const open = this.isSetOpen(number);
      if (this.searchQuery) this.closedSearchSets[number] = open;
      else this.openSets[number] = !open;
    },
    isOwned(key) {
      return !!this.dogamOwned[key];
    },
    isBoxSource(src) {
      return BOX_SOURCES.includes(src);
    },
    toggleOwned(key) {
      if (this.dogamOwned[key]) {
        delete this.dogamOwned[key];
      } else {
        this.dogamOwned[key] = true;
      }
      this.saveDogamOwned();
    },
    setSectionOwned(value) {
      let items;
      if (this.dogamSection === 'sets') {
        items = dogamSets;
      } else if (this.dogamSection === '촌비') {
        items = chonbiItems;
      } else {
        items = this.dogamSection === '반짝A' ? boxAItems : boxBItems;
      }
      if (this.searchQuery) items = items.filter(this.matches);
      const keys = items.map(item => item.key).filter(Boolean);
      if (!value && keys.some(this.isOwned)) {
        const scope = this.searchQuery ? 'các kết quả đang hiển thị' : 'tất cả món trong mục này';
        if (!window.confirm('Bỏ dấu sở hữu cho ' + scope + '?')) return;
      }
      keys.forEach(key => {
        if (value) {
          this.dogamOwned[key] = true;
        } else {
          delete this.dogamOwned[key];
        }
      });
      this.saveDogamOwned();
    },
    saveDogamOwned() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.dogamOwned));
      } catch {
        // Ignore storage errors
      }
    },
    loadDogamOwned() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          this.dogamOwned = JSON.parse(saved) || {};
        }
      } catch {
        this.dogamOwned = {};
      }
    },
  },
};
</script>

<style scoped>
.dogam-recommendations {
  padding: 0 12px;
  border: 1px solid var(--eht-border);
  border-radius: 8px;
}

.dogam-recommendations summary {
  min-height: 44px;
  padding-block: 10px;
  font-weight: 700;
}

.dogam-recommended {
  margin: 6px 0 16px;
  font-size: 0.875rem;
}

.dogam-search {
  display: grid;
  gap: 4px;
  flex: 1 1 13rem;
}

.dogam-set-table .set-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  border-color: transparent;
  background: transparent;
  text-align: left;
}

.dogam-container {
  margin-top: 8px;
}

.rune-note {
  font-size: 13px;
  color: var(--eht-ink-muted);
  margin: 0 0 10px;
  text-align: left;
}

.dogam-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.dogam-priority {
  font-size: 13px;
  width: 100%;
  border-collapse: collapse;
}

.dogam-priority th,
.dogam-priority td,
.dogam-table th,
.dogam-table td {
  border: 1px solid var(--eht-border);
  padding: 8px 6px;
}

.dogam-priority th,
.dogam-table th {
  background: var(--eht-surface-2);
  color: var(--eht-gold);
}

.dogam-priority .box-name {
  text-align: left;
  font-weight: 700;
}

.dogam-priority .remain-rate {
  font-weight: 700;
  color: var(--eht-emerald-ink);
}

.dogam-priority tr.best-box {
  background-color: var(--eht-gold-soft);
}

.dogam-priority tr.best-box .remain-rate {
  color: var(--eht-gold-ink);
}

.best-badge {
  display: inline-block;
  margin-left: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  background-color: var(--eht-crimson);
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
}

.dogam-sections {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.dogam-sections button {
  flex: 1 1 20%;
  min-height: 44px;
  font-size: 13px;
  font-weight: 700;
  padding: 8px 6px;
  border-radius: 8px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-surface-2);
  color: var(--eht-ink);
  cursor: pointer;
}

.dogam-sections button.active {
  background-color: var(--eht-gold);
  border-color: var(--eht-gold);
  color: #18140d;
}

.dogam-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
}

.dogam-filter {
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dogam-filter input {
  width: 18px;
  height: 18px;
  accent-color: var(--eht-gold);
}

.dogam-tool-buttons {
  display: inline-flex;
  gap: 6px;
}

.dogam-tool-buttons button {
  font-size: 12px;
  min-height: 40px;
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-surface-2);
  color: var(--eht-ink);
  cursor: pointer;
}

.dogam-table {
  font-size: 12px;
  width: 100%;
  border-collapse: collapse;
}

.dogam-table .item-name {
  text-align: left;
  font-weight: 700;
}

.dogam-table .item-eff {
  font-size: 11px;
  color: var(--eht-ink-muted);
}

.dogam-table input[type="checkbox"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
  accent-color: var(--eht-emerald);
}

.dogam-table tr.owned {
  background-color: var(--eht-surface-3);
  color: var(--eht-ink-muted);
}

.dogam-table tr.owned .item-name {
  font-weight: 400;
  text-decoration: line-through;
}

.dogam-table .src-box {
  color: var(--eht-gold-ink);
  font-weight: 700;
}

.dogam-table .not-collectible {
  font-size: 11px;
  color: var(--eht-ink-muted);
}

.dogam-table .dogam-empty {
  padding: 20px;
  color: var(--eht-ink-muted);
}

.dogam-set-table .set-head td {
  background-color: var(--eht-surface-2);
  color: var(--eht-gold);
  text-align: left;
  font-weight: 700;
  font-size: 13px;
}

.set-progress {
  float: right;
  font-size: 12px;
  color: var(--eht-danger-ink);
}

.set-progress.done {
  color: var(--eht-emerald-ink);
}

.dogam-set-table th:nth-child(1),
.dogam-set-table td:nth-child(1) {
  width: 16%;
}

.dogam-set-table th:nth-child(3),
.dogam-set-table td:nth-child(3) {
  width: 22%;
}

.dogam-set-table th:nth-child(4),
.dogam-set-table td:nth-child(4) {
  width: 15%;
}

.dogam-set-table th:nth-child(5),
.dogam-set-table td:nth-child(5) {
  width: 13%;
}

.dogam-box-table th:nth-child(1),
.dogam-box-table td:nth-child(1) {
  width: 14%;
}

.dogam-box-table th:nth-child(3),
.dogam-box-table td:nth-child(3) {
  width: 24%;
}

.dogam-box-table th:nth-child(4),
.dogam-box-table td:nth-child(4) {
  width: 13%;
}

.dogam-box-table th:nth-child(5),
.dogam-box-table td:nth-child(5) {
  width: 13%;
}

.dogam-chonbi-table th:nth-child(1),
.dogam-chonbi-table td:nth-child(1) {
  width: 20%;
}

.dogam-chonbi-table th:nth-child(3),
.dogam-chonbi-table td:nth-child(3) {
  width: 15%;
}

.dogam-chonbi-table th:nth-child(4),
.dogam-chonbi-table td:nth-child(4) {
  width: 15%;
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

.dogam-guide {
  margin: 0;
  padding-left: 20px;
}

.dogam-guide li {
  margin-bottom: 5px;
}
@media (max-width: 600px) {
  .dogam-sections {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
  }
}
</style>

<template>
  <div class="formation-container">
    <h1>{{ t.formation.title }}</h1>
    <div class="formation-form">
      <input
        v-model.trim="newUnit.name"
        type="text"
        maxlength="12"
        :aria-label="t.formation.namePlaceholder"
        :placeholder="t.formation.namePlaceholder"
        @keyup.enter="addUnit"
      />
      <input
        v-model.trim="newUnit.job"
        type="text"
        list="formation-job-list"
        :aria-label="t.formation.jobPlaceholder"
        :placeholder="t.formation.jobPlaceholder"
        @keyup.enter="addUnit"
      />
      <datalist id="formation-job-list">
        <option v-for="job in jobOptions" :key="job" :value="job"></option>
      </datalist>
      <select v-model="newUnit.side" aria-label="Chọn phe">
        <option value="mine">{{ t.formation.mine }}</option>
        <option value="enemy">{{ t.formation.enemy }}</option>
      </select>
      <button class="add-btn" @click="addUnit">{{ t.formation.add }}</button>
      <label class="formation-reset-job">
        <input type="checkbox" v-model="resetJobOnAdd" /> {{ t.formation.resetJobOnAdd }}
      </label>
    </div>
    <p v-if="formationMessage" class="formation-message" role="status">{{ formationMessage }}</p>

    <div class="formation-boards">
      <div v-for="side in boardOrder" :key="side" class="formation-side">
        <div class="formation-side-head">
          <span :id="'formation-heading-' + side" class="formation-side-name" :class="side" tabindex="-1">
            {{ side === 'mine' ? t.formation.mineBoard : t.formation.enemyBoard }}
          </span>
          <span class="formation-count">{{ unitCount(side) }} / {{ maxUnits }}</span>
        </div>

        <div class="formation-board-area">
          <div class="formation-board" :ref="el => setBoardRef(side, el)" :style="boardStyle">
            <div
              v-for="tile in tilesOf(side)"
              :key="tile.i"
              class="ftile"
              :class="{ occupied: !!tile.unit }"
              :style="tileStyle(tile)"
            >
              <div class="ftile-bg"></div>
              <span v-if="!tile.unit" class="ftile-num">{{ tile.num }}</span>
              <div
                v-else
                class="funit"
                :class="{ dragging: isDragging(side, tile.i) }"
                @pointerdown="startDrag(side, tile, $event)"
              >
                <span class="funit-name">{{ tile.unit.name }}</span>
                <span class="funit-job" :style="{ color: jobColor(tile.unit.job) }">{{ tile.unit.job }}</span>
                <button class="funit-del" :aria-label="'Xóa ' + tile.unit.name" @pointerdown.stop @click.stop="removeUnit(side, tile.i)">×</button>
              </div>
            </div>
          </div>
        </div>

        <div class="formation-side-actions" role="group" :aria-label="'Thao tác đội hình ' + sideLabel(side)">
          <button class="formation-share" @click="exportSide(side)">{{ t.formation.exportBtn }}</button>
          <button class="formation-share" @click="openLoad(side)">{{ t.formation.loadBtn }}</button>
          <button class="formation-clear" :disabled="!unitCount(side)" @click="clearSide(side)">{{ t.formation.clearBtn }}</button>
        </div>

        <div v-if="shareBox.side === side" class="formation-share-box">
          <textarea
            v-model="shareBox.text"
            class="formation-share-text"
            rows="2"
            :aria-label="shareBox.mode === 'export' ? 'Mã đội hình đã xuất' : 'Ô dán mã đội hình'"
            :placeholder="shareBox.mode === 'export' ? '' : t.formation.pastePlaceholder"
            @focus="$event.target.select()"
          ></textarea>
          <div class="formation-share-actions">
            <button v-if="shareBox.mode === 'export'" @click="copyShare">{{ t.formation.copyBtn }}</button>
            <button v-else @click="loadSide(side)">{{ t.formation.applyBtn }}</button>
            <button @click="shareBox.side = null">{{ t.formation.closeBtn }}</button>
          </div>
          <p v-if="shareBox.message" class="formation-share-msg" role="status">{{ shareBox.message }}</p>
        </div>

        <details v-if="unitCount(side)" class="formation-move">
          <summary>Đổi vị trí bằng số ô</summary>
          <form class="formation-move-fields" @submit.prevent="moveSelectedUnit(side)">
            <label>
              Thợ săn
              <select v-model.number="slotMove[side].from" aria-label="Thợ săn cần di chuyển" required>
                <option value="">Chọn thợ săn</option>
                <option v-for="tile in tilesOf(side).filter(tile => tile.unit)" :key="tile.i" :value="tile.i">
                  {{ tile.num }} · {{ tile.unit.name }}
                </option>
              </select>
            </label>
            <label>
              Đội đích
              <select v-model="slotMove[side].targetSide" aria-label="Đội đích" @change="slotMove[side].to = ''">
                <option value="mine">{{ t.formation.mine }}</option>
                <option value="enemy">{{ t.formation.enemy }}</option>
              </select>
            </label>
            <label>
              Ô đến
              <select v-model.number="slotMove[side].to" aria-label="Ô đến" required>
                <option value="">Chọn ô</option>
                <option v-for="tile in tilesOf(slotMove[side].targetSide)" :key="tile.i" :value="tile.i">
                  {{ tile.num }}{{ tile.unit ? ' · ' + tile.unit.name : '' }}
                </option>
              </select>
            </label>
            <button type="submit">Di chuyển</button>
          </form>
        </details>

        <details class="formation-presets">
          <summary>{{ t.formation.presetTitle }}</summary>
          <div
            v-for="(preset, i) in formationPresets[side]"
            :key="i"
            class="formation-preset-row"
            :class="{ filled: !!preset.code }"
          >
            <input
              v-model="preset.name"
              class="formation-preset-name"
              maxlength="16"
              :aria-label="'Tên preset ' + (i + 1)"
              :placeholder="t.formation.presetPlaceholder + (i + 1)"
              @change="savePresets"
            />
            <button class="formation-preset-save" @click="savePreset(side, i)">{{ t.formation.saveBtn }}</button>
            <button class="formation-preset-load" :disabled="!preset.code" @click="applyPreset(side, i)">
              {{ t.formation.applyBtn }}
            </button>
          </div>
          <p v-if="presetMessage.side === side" class="formation-share-msg" role="status">{{ presetMessage.text }}</p>
        </details>
      </div>
    </div>

    <div v-if="drag" class="funit drag-ghost" :style="ghostStyle">
      <span class="funit-name">{{ drag.unit.name }}</span>
      <span class="funit-job" :style="{ color: jobColor(drag.unit.job) }">{{ drag.unit.job }}</span>
    </div>

    <div class="guide-box">
      <h3>{{ t.common.guideHeading }}</h3>
      <ol class="formation-guide">
        <li>Nhập Tên Thợ săn và chọn Hệ nghề (Class), chọn <b>Phe Ta / Đối Thủ</b> rồi bấm Thêm để lấp dần từ ô trống đầu tiên.</li>
        <li>Nếu bỏ trống tên, hệ thống tự đặt <b>Đồng minh 1, 2...</b> hoặc <b>Địch 1, 2...</b>.</li>
        <li>Mỗi phe chỉ xếp tối đa <b>{{ maxUnits }} Thợ săn</b> trên bàn cờ 16 ô (đúng quy tắc 10v10).</li>
        <li>Bỏ tích <b>Xóa ô nghề sau khi thêm</b> nếu bạn muốn xếp liên tiếp nhiều Thợ săn cùng nghề.</li>
        <li>Nhấn giữ và <b>kéo thả</b> Thợ săn sang bất kỳ ô nào khác bằng chuột hoặc cảm ứng.</li>
        <li>Khi kéo vào ô đang có sẵn Thợ săn, hai vị trí sẽ tự động <b>hoán đổi chỗ cho nhau</b>.</li>
        <li>Có thể kéo Thợ săn qua lại giữa bàn cờ Phe Ta và Đối Thủ.</li>
        <li>Số ô đánh dấu giống hệt trong game: hàng <b>ô số 1</b> của hai phe là tuyến đầu giáp mặt nhau.</li>
        <li>Bố cục đội hình được lưu tự động trên trình duyệt.</li>
        <li>Dùng <b>Xuất mã</b> để chia sẻ mã <code>EHT1:...</code> cho đồng đội, hoặc <b>Nhập mã</b> để dựng lại ngay đội hình nhận được (riêng từng phe).</li>
        <li>Có sẵn 5 ô <b>Preset lưu nhanh</b> cho mỗi phe để lưu, đặt tên và gọi lại các đội hình hay dùng.</li>
      </ol>
    </div>
  </div>
</template>

<script>
import { VI_TEXT } from '../i18n/translations';
import {
  TILE_W,
  TILE_H,
  MAX_UNITS,
  jobColor,
  encodeFormationSide,
  decodeFormationSide,
} from '../utils/formationCodec';

const FORMATION_STORAGE_KEY = 'formationLayout';
const PRESET_STORAGE_KEY = 'formationPresets';

export default {
  name: 'FormationEditor',
  data() {
    return {
      formation: { mine: new Array(16).fill(null), enemy: new Array(16).fill(null) },
      newUnit: { name: '', job: '', side: 'mine' },
      formationMessage: '',
      drag: null,
      boardRefs: {},
      slotMove: {
        mine: { from: '', to: '', targetSide: 'mine' },
        enemy: { from: '', to: '', targetSide: 'enemy' },
      },
      shareBox: { side: null, mode: 'export', text: '', message: '' },
      formationPresets: {
        mine: Array.from({ length: 5 }, () => ({ name: '', code: '' })),
        enemy: Array.from({ length: 5 }, () => ({ name: '', code: '' })),
      },
      presetMessage: { side: null, text: '' },
      resetJobOnAdd: true,
      maxUnits: MAX_UNITS,
      jobOptions: [
        'Battle Commander',
        'Sword Emperor',
        'Oppositer',
        'Mana Lord',
        'High Priest',
        'Holy Knight',
        'Star Shooter',
        'Deadeye',
        'Overlord',
        'Deathbringer',
      ],
    };
  },
  mounted() {
    this.loadFormation();
    this.loadPresets();
  },
  beforeUnmount() {
    window.removeEventListener('pointermove', this.onDragMove);
    window.removeEventListener('pointerup', this.onDragEnd);
    window.removeEventListener('pointercancel', this.onDragEnd);
  },
  computed: {
    t() {
      return VI_TEXT;
    },
    boardStyle() {
      return { maxWidth: TILE_W * 4 + 'px', aspectRatio: TILE_W + ' / ' + TILE_H };
    },
    boardOrder() {
      return this.newUnit.side === 'mine' ? ['mine', 'enemy'] : ['enemy', 'mine'];
    },
    ghostStyle() {
      return { left: this.drag.x + 'px', top: this.drag.y + 'px', width: TILE_W - 6 + 'px' };
    },
  },
  methods: {
    jobColor,
    setBoardRef(side, el) {
      this.boardRefs[side] = el;
    },
    tilesOf(side) {
      const slots = this.formation[side];
      const tiles = [];
      for (let i = 0; i < 16; i++) {
        const r = Math.floor(i / 4);
        const c = i % 4;
        tiles.push({
          i,
          r,
          c,
          num: side === 'mine' ? i + 1 : 16 - i,
          x: (c - r) * (TILE_W / 2) + TILE_W * 1.5,
          y: (c + r) * (TILE_H / 2),
          unit: slots[i],
        });
      }
      return tiles;
    },
    tileStyle(tile) {
      return {
        left: tile.x / (TILE_W * 4) * 100 + '%',
        top: tile.y / (TILE_H * 4) * 100 + '%',
      };
    },
    unitCount(side) {
      return this.formation[side].filter(Boolean).length;
    },
    sideLabel(side) {
      return side === 'mine' ? 'Phe ta' : 'Đối thủ';
    },
    autoName(side) {
      const prefix = side === 'mine' ? 'Đồng minh ' : 'Địch ';
      const used = new Set(this.formation[side].filter(Boolean).map(u => u.name));
      let n = 1;
      while (used.has(prefix + n)) n += 1;
      return prefix + n;
    },
    addUnit() {
      const side = this.newUnit.side;
      const job = this.newUnit.job;
      const name = this.newUnit.name || this.autoName(side);
      if (!this.newUnit.name && !job) {
        this.formationMessage = 'Hãy nhập Tên Thợ săn hoặc chọn Hệ nghề.';
        return;
      }
      if (this.unitCount(side) >= MAX_UNITS) {
        this.formationMessage = this.sideLabel(side) + ' chỉ xếp tối đa ' + MAX_UNITS + ' Thợ săn.';
        return;
      }
      const empty = this.formation[side].indexOf(null);
      if (empty === -1) {
        this.formationMessage = this.sideLabel(side) + ' không còn ô trống.';
        return;
      }
      this.formation[side][empty] = { name, job: job || 'Chưa rõ' };
      this.newUnit.name = '';
      if (this.resetJobOnAdd) this.newUnit.job = '';
      this.formationMessage = '';
      this.saveFormation();
    },
    removeUnit(side, index) {
      this.formation[side][index] = null;
      this.saveFormation();
    },
    clearSide(side) {
      if (!this.unitCount(side) || !window.confirm('Xóa đội hình ' + this.sideLabel(side) + '?')) return;
      this.formation[side] = new Array(16).fill(null);
      this.saveFormation();
    },
    moveSelectedUnit(side) {
      const { from, to, targetSide } = this.slotMove[side];
      if (from === '' || to === '' || !this.formation[side][from]) return;
      if (this.moveUnit(side, from, targetSide, to)) {
        this.slotMove[side] = { from: side === targetSide ? to : '', to: '', targetSide };
        if (!this.unitCount(side)) {
          this.$nextTick(() => document.getElementById('formation-heading-' + side)?.focus({ preventScroll: true }));
        }
      }
    },
    exportSide(side) {
      this.shareBox = { side, mode: 'export', text: encodeFormationSide(this.formation[side]), message: '' };
    },
    openLoad(side) {
      this.shareBox = { side, mode: 'load', text: '', message: '' };
    },
    copyShare() {
      const text = this.shareBox.text;
      const done = () => {
        this.shareBox.message = 'Đã sao chép mã đội hình.';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(done)
          .catch(() => {
            this.shareBox.message = 'Sao chép tự động thất bại. Hãy chọn toàn bộ mã và copy thủ công.';
          });
      } else {
        this.shareBox.message = 'Hãy bôi đen đoạn mã và sao chép thủ công.';
      }
    },
    applyCode(side, code) {
      let slots;
      try {
        slots = decodeFormationSide(code);
      } catch (e) {
        return e.message || 'Không thể giải mã chuỗi đội hình.';
      }
      if (slots.filter(Boolean).length > MAX_UNITS) {
        return 'Một phe chỉ nhập được tối đa ' + MAX_UNITS + ' Thợ săn.';
      }
      this.formation[side] = slots;
      this.saveFormation();
      return null;
    },
    loadSide(side) {
      const err = this.applyCode(side, this.shareBox.text);
      if (err) {
        this.shareBox.message = err;
        return;
      }
      this.shareBox.side = null;
    },
    savePreset(side, index) {
      this.formationPresets[side][index].code = encodeFormationSide(this.formation[side]);
      this.savePresets();
      this.presetMessage = { side, text: 'Đã lưu đội hình hiện tại vào Preset ' + (index + 1) + '.' };
    },
    applyPreset(side, index) {
      const preset = this.formationPresets[side][index];
      if (!preset.code) return;
      const err = this.applyCode(side, preset.code);
      const label = preset.name || 'Preset ' + (index + 1);
      this.presetMessage = { side, text: err || 'Đã nạp thành công ' + label + '.' };
    },
    savePresets() {
      try {
        localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(this.formationPresets));
      } catch {
        // Ignore storage errors
      }
    },
    loadPresets() {
      try {
        const saved = localStorage.getItem(PRESET_STORAGE_KEY);
        if (!saved) return;
        const parsed = JSON.parse(saved);
        ['mine', 'enemy'].forEach(side => {
          const slots = Array.from({ length: 5 }, () => ({ name: '', code: '' }));
          if (parsed && Array.isArray(parsed[side])) {
            parsed[side].slice(0, 5).forEach((p, i) => {
              if (p) slots[i] = { name: p.name || '', code: p.code || '' };
            });
          }
          this.formationPresets[side] = slots;
        });
      } catch {
        // Keep defaults
      }
    },
    isDragging(side, index) {
      return !!this.drag && this.drag.side === side && this.drag.index === index;
    },
    startDrag(side, tile, event) {
      if (!tile.unit) return;
      event.preventDefault();
      this.drag = { side, index: tile.i, unit: tile.unit, x: event.clientX, y: event.clientY };
      window.addEventListener('pointermove', this.onDragMove);
      window.addEventListener('pointerup', this.onDragEnd);
      window.addEventListener('pointercancel', this.onDragEnd);
    },
    onDragMove(event) {
      if (!this.drag) return;
      this.drag.x = event.clientX;
      this.drag.y = event.clientY;
    },
    onDragEnd(event) {
      window.removeEventListener('pointermove', this.onDragMove);
      window.removeEventListener('pointerup', this.onDragEnd);
      window.removeEventListener('pointercancel', this.onDragEnd);
      if (!this.drag) return;
      const target = event.type === 'pointercancel' ? null : this.hitTest(event.clientX, event.clientY);
      if (target) this.moveUnit(this.drag.side, this.drag.index, target.side, target.index);
      this.drag = null;
    },
    hitTest(clientX, clientY) {
      for (const side of this.boardOrder) {
        const el = this.boardRefs[side];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (clientX < rect.left || clientX > rect.right) continue;
        if (clientY < rect.top || clientY > rect.bottom) continue;
        const px = (clientX - rect.left) / rect.width * TILE_W * 4 - TILE_W * 2;
        const py = (clientY - rect.top) / rect.height * TILE_H * 4 - TILE_H / 2;
        const a = px / (TILE_W / 2);
        const b = py / (TILE_H / 2);
        const c = Math.round((a + b) / 2);
        const r = Math.round((b - a) / 2);
        if (r < 0 || r > 3 || c < 0 || c > 3) return null;
        return { side, index: r * 4 + c };
      }
      return null;
    },
    moveUnit(fromSide, fromIndex, toSide, toIndex) {
      if (fromSide === toSide && fromIndex === toIndex) return false;
      const moving = this.formation[fromSide][fromIndex];
      if (!moving) return false;
      const displaced = this.formation[toSide][toIndex];
      if (fromSide !== toSide && !displaced && this.unitCount(toSide) >= MAX_UNITS) {
        this.formationMessage = this.sideLabel(toSide) + ' chỉ xếp tối đa ' + MAX_UNITS + ' Thợ săn.';
        return false;
      }
      this.formationMessage = '';
      this.formation[toSide][toIndex] = moving;
      this.formation[fromSide][fromIndex] = displaced;
      this.saveFormation();
      this.formationMessage = 'Đã chuyển ' + moving.name + ' sang ' + this.sideLabel(toSide) + '.';
      return true;
    },
    saveFormation() {
      try {
        localStorage.setItem(FORMATION_STORAGE_KEY, JSON.stringify(this.formation));
      } catch {
        // Ignore storage errors
      }
    },
    loadFormation() {
      try {
        const saved = localStorage.getItem(FORMATION_STORAGE_KEY);
        if (!saved) return;
        const parsed = JSON.parse(saved);
        ['mine', 'enemy'].forEach(side => {
          const slots = new Array(16).fill(null);
          if (parsed && Array.isArray(parsed[side])) {
            parsed[side].slice(0, 16).forEach((unit, i) => {
              if (unit && unit.name) slots[i] = { name: unit.name, job: unit.job || 'Chưa rõ' };
            });
          }
          this.formation[side] = slots;
        });
      } catch {
        this.formation = { mine: new Array(16).fill(null), enemy: new Array(16).fill(null) };
      }
    },
  },
};
</script>

<style scoped>
.formation-boards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 390px), 1fr));
  gap: 16px;
  align-items: start;
}

.formation-container {
  margin-top: 8px;
}

.formation-form {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: center;
  padding: 12px;
  border-radius: 10px;
  background: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
}

.formation-form input[type="text"],
.formation-form select {
  flex: 1 1 130px;
  min-width: 0;
  min-height: 44px;
  padding: 8px 10px;
  box-sizing: border-box;
  border-radius: 6px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-input-bg);
  color: var(--eht-ink);
  font-size: 14px;
}

.add-btn {
  min-height: 44px;
  padding: 8px 16px;
  border-radius: 6px;
  border: 1px solid var(--eht-gold);
  background: var(--eht-gold);
  color: #18140d;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
}

.formation-reset-job {
  flex: 1 1 100%;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--eht-ink-muted);
}

.formation-reset-job input {
  width: 16px;
  height: 16px;
  accent-color: var(--eht-gold);
}

.formation-message {
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--eht-danger-ink);
  font-weight: 700;
}

.formation-side {
  margin-top: 20px;
}

.formation-side-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.formation-side-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.formation-side-actions button {
  min-height: 44px;
}

.formation-side-name {
  font-weight: 700;
  font-size: 16px;
}

.formation-side-name.mine {
  color: var(--eht-emerald-ink);
}

.formation-side-name.enemy {
  color: var(--eht-danger-ink);
}

.formation-count {
  flex: 1 1 auto;
  text-align: left;
  font-size: 13px;
  color: var(--eht-ink-muted);
}

.formation-clear,
.formation-share {
  font-size: 12px;
  font-weight: 600;
  min-height: 36px;
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-surface-2);
  color: var(--eht-ink);
  cursor: pointer;
}

.formation-share-box {
  margin: 8px 0;
  padding: 10px;
  border: 1px solid var(--eht-border-strong);
  border-radius: 8px;
  background-color: var(--eht-surface-2);
}

.formation-share-text {
  width: 100%;
  box-sizing: border-box;
  font-size: 12px;
  font-family: monospace;
  resize: vertical;
  word-break: break-all;
  padding: 8px;
  border-radius: 6px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-input-bg);
  color: var(--eht-ink);
}

.formation-share-actions {
  margin-top: 8px;
  display: flex;
  gap: 8px;
}

.formation-share-actions button {
  font-size: 12px;
  min-height: 36px;
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-surface);
  color: var(--eht-ink);
  cursor: pointer;
}

.formation-share-msg {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--eht-gold-ink);
  font-weight: 700;
}

.formation-presets,
.formation-move {
  margin: 12px 0;
}

.formation-presets summary,
.formation-move summary {
  font-size: 13px;
  font-weight: 700;
  text-align: left;
  margin-bottom: 6px;
  color: var(--eht-gold);
}

.formation-move-fields {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: end;
}

.formation-move-fields label {
  display: grid;
  gap: 4px;
  flex: 1 1 8rem;
}

.formation-preset-row {
  display: flex;
  gap: 6px;
  margin-bottom: 6px;
}

.formation-preset-name {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 36px;
  padding: 5px 8px;
  box-sizing: border-box;
  font-size: 12px;
  border-radius: 6px;
  border: 1px solid var(--eht-border);
  background: var(--eht-input-bg);
  color: var(--eht-ink);
}

.formation-preset-row.filled .formation-preset-name {
  border-color: var(--eht-gold);
  background-color: var(--eht-gold-soft);
}

.formation-preset-save,
.formation-preset-load {
  flex: 0 0 auto;
  font-size: 12px;
  min-height: 36px;
  padding: 5px 12px;
  border-radius: 6px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-surface-2);
  color: var(--eht-ink);
  cursor: pointer;
}

.formation-preset-load:disabled {
  color: var(--eht-ink-muted);
  opacity: 0.55;
  cursor: not-allowed;
}

.formation-board-area {
  padding: 10px 0;
}

.formation-board {
  position: relative;
  width: 100%;
  margin: 0 auto;
  background-color: #0b1712;
  border: 1px solid var(--eht-border-strong);
  border-radius: 10px;
}

.ftile {
  position: absolute;
  width: 25%;
  height: 25%;
}

.ftile-bg {
  position: absolute;
  inset: 0;
  clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
  background-color: #3d4f47;
}

.ftile-bg::after {
  content: "";
  position: absolute;
  inset: 2px;
  clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
  background-color: #0b1712;
}

.ftile.occupied .ftile-bg {
  background-color: #c3d64b;
}

.ftile-num {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  font-weight: 700;
  color: #6b8579;
}

.funit {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: calc(100% - 6px);
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.25;
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.funit.dragging {
  opacity: 0.25;
}

.funit-name {
  max-width: 100%;
  font-size: 10px;
  font-weight: 700;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.funit-job {
  max-width: 100%;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.funit-del {
  position: absolute;
  right: 2px;
  top: -8px;
  width: 18px;
  height: 18px;
  min-height: 18px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid #7c1d1d;
  background-color: #d03535;
  color: #ffffff;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
}

.drag-ghost {
  position: fixed;
  z-index: 20;
  pointer-events: none;
  padding: 3px 0;
  border-radius: 4px;
  background-color: rgba(11, 23, 18, 0.92);
  outline: 2px solid #c3d64b;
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

.formation-guide {
  margin: 0;
  padding-left: 20px;
}

.formation-guide li {
  margin-bottom: 5px;
}
</style>

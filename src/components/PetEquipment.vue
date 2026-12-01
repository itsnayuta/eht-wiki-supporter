<template>
  <div class="pet-container">
    <h3>Cẩm Nang Trang Bị Thú Cưỡi (Riding Pet)</h3>
    <p class="rune-note">Gộp mô tả hiệu ứng kỹ năng và danh sách nghề áp dụng trong cùng một thẻ để tiện đối chiếu.</p>

    <div v-for="set in petEquipSets" :key="set.name" class="pet-set">
      <div class="pet-set-head" :style="petColor(set, 78)">{{ set.name }}</div>
      <div v-for="item in set.items" :key="item.part" class="pet-item">
        <div class="pet-item-head">
          <span class="pet-part" :style="petColor(set, 88)">{{ item.part }}</span>
          <span class="pet-option">{{ item.option }}</span>
        </div>
        <div v-if="item.note" class="pet-detail">
          <p class="pet-note">{{ item.note }}</p>
          <div class="pet-chips">
            <span v-for="j in item.jobs" :key="j.job + j.skill" class="pet-job">
              <b>{{ j.job }}</b> · {{ j.skill }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="guide-box">
      <h3>Lưu Ý Nhanh</h3>
      <ol class="pet-guide">
        <li>Mỗi bộ gồm 3 món: <b>Móng Ngựa · Yên Cương · Dây Cương</b>.</li>
        <li>Chỉ các dòng hiệu ứng tác động lên kỹ năng đặc thù mới hiển thị chi tiết mô tả và thẻ nghề bên dưới.</li>
        <li>Mỗi thẻ xanh hiển thị theo định dạng <b>Nghề · Kỹ năng được cường hóa</b>.</li>
      </ol>
    </div>
  </div>
</template>

<script>
import { petEquipSets } from '../data/petEquipData';

export default {
  name: 'PetEquipment',
  data() {
    return { petEquipSets };
  },
  methods: {
    petColor(set, lightness) {
      return {
        backgroundColor: `hsl(${set.hue}, 75%, ${lightness}%)`,
        color: '#1b222c',
      };
    },
  },
};
</script>

<style scoped>
.pet-container {
  margin-top: 8px;
}

.rune-note {
  font-size: 13px;
  color: var(--eht-ink-muted);
  margin: 0 0 12px;
  text-align: left;
}

.pet-set {
  border: 1px solid var(--eht-border-strong);
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 16px;
  background: var(--eht-surface);
}

.pet-set-head {
  padding: 10px 12px;
  font-weight: 700;
  font-size: 15px;
  text-align: left;
  border-bottom: 1px solid var(--eht-border-strong);
}

.pet-item {
  border-bottom: 1px solid var(--eht-border);
  padding: 10px 12px;
  text-align: left;
}

.pet-item:last-child {
  border-bottom: none;
}

.pet-item-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.pet-part {
  flex: 0 0 auto;
  padding: 2px 9px;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.2);
  font-size: 12px;
  font-weight: 700;
}

.pet-option {
  font-size: 13px;
  font-weight: 700;
  line-height: 1.45;
  color: var(--eht-ink);
}

.pet-detail {
  margin-top: 8px;
  padding: 10px;
  border-radius: 8px;
  background-color: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
}

.pet-note {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--eht-ink-muted);
  line-height: 1.5;
}

.pet-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.pet-job {
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 11px;
  line-height: 1.4;
  background-color: var(--eht-emerald-soft);
  color: var(--eht-emerald-ink);
  border: 1px solid var(--eht-border);
}

.guide-box {
  margin-top: 16px;
  padding: 14px 18px;
  border-radius: 10px;
  background: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
  text-align: left;
}

.guide-box h3 {
  margin-top: 0;
  text-align: left;
}

.pet-guide {
  margin: 0;
  padding-left: 20px;
}

.pet-guide li {
  margin-bottom: 5px;
}
</style>

<template>
  <section class="job-guide">
    <h1>Hệ Phái Nghề &amp; Kỹ Năng</h1>
    <p>Lộ trình chuyển chức theo thứ tự Hệ Cơ Bản -> Bậc 2 -> Bậc 3 -> Bậc 4. <strong>Mỗi bậc 2, 3 và 4 đều có thể chọn nhánh độc lập trong cùng hệ phái.</strong></p>
    <p class="note">Ví dụ: Từ Bậc 3 Dark Lord hệ Phù Thủy (Sorcerer) vẫn có thể rẽ sang Bậc 4 Mana Lord.</p>

    <label class="job-filter">
      Hệ phái
      <select v-model="selectedJob">
        <option value="">Tất cả hệ phái</option>
        <option v-for="job in jobs" :key="job.name" :value="job.name">{{ job.name }}</option>
      </select>
    </label>

    <section v-for="job in visibleJobs" :key="job.name" class="job-family">
      <h4>{{ job.name }}</h4>
      <p><b>Kỹ năng Bậc 1:</b> {{ job.base }}</p>
      <div class="job-stages">
        <section v-for="stage in job.stages" :key="stage.name">
          <h5>{{ stage.name }}</h5>
          <dl>
            <template v-for="entry in stage.entries" :key="entry.name">
              <dt>{{ entry.name }}</dt>
              <dd>{{ entry.skill }}</dd>
            </template>
          </dl>
        </section>
      </div>
    </section>

    <h3>Tốc Độ Đánh Gốc Của Vũ Khí</h3>
    <div class="job-scroll">
      <table>
        <thead>
          <tr>
            <th>Hệ Cơ Bản</th>
            <th>Cổ Đại / Nguyên Thủy</th>
            <th>Đấu Trường / Boss Thế Giới</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in speeds" :key="row[0]">
            <th scope="row">{{ row[0] }}</th>
            <td>{{ row[1] }}</td>
            <td>{{ row[2] }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3>Thuật Ngữ &amp; Viết Tắt Phổ Biến</h3>
    <dl class="abbreviations">
      <template v-for="item in abbreviations" :key="item.short">
        <dt>{{ item.short }}</dt>
        <dd>{{ item.full }}</dd>
      </template>
    </dl>

    <div class="guide-box">
      <h3>Lưu Ý Nhanh</h3>
      <ul>
        <li>Cả Dark Lord và Oppositer đều thuộc hệ <b>Phù Thủy (Sorcerer)</b>.</li>
        <li>Bảng Cây Kỹ Năng Bậc 4 (Paragon) xem tại nút <b>Cây Kỹ Năng</b> màu xanh trong thẻ Kỹ năng của Thợ Săn. Ô có chữ Lv.10 là nhánh đang được kích hoạt.</li>
        <li>Battle Commander và Sword Emperor sở hữu nội tại Cuồng Nộ (Fury) tăng rất mạnh Tốc Độ Đánh, nhưng sẽ không kích hoạt nếu Thợ Săn đã tử trận.</li>
      </ul>
      <p class="note">Tổng hợp tên nghề &amp; kỹ năng chuẩn hóa theo wiki cộng đồng Evil Hunter Tycoon VN.</p>
    </div>
  </section>
</template>

<script>
import { jobs, speeds, abbreviations } from '../data/jobSkillData';

export default {
  name: 'JobSkills',
  data: () => ({ jobs, speeds, abbreviations, selectedJob: '' }),
  computed: {
    visibleJobs() {
      return this.selectedJob ? this.jobs.filter(job => job.name === this.selectedJob) : this.jobs;
    },
  },
};
</script>

<style scoped>
.job-filter {
  display: grid;
  gap: 5px;
  max-width: 18rem;
  font-weight: 600;
}

.job-guide {
  max-width: 1100px;
  padding: 0 8px;
  margin: 8px auto;
  text-align: left;
  line-height: 1.65;
}

.job-family {
  border: 1px solid var(--eht-border-strong);
  border-radius: 10px;
  margin: 20px 0;
  overflow: hidden;
  background: var(--eht-surface);
}

.job-family > h4 {
  margin: 0;
  padding: 10px 16px;
  background: var(--eht-surface-2);
  border-bottom: 1px solid var(--eht-border);
  color: var(--eht-gold);
  font-size: 18px;
}

.job-family > p {
  padding: 0 16px;
}

.job-stages {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  padding: 0 16px 16px;
}

.job-stages section {
  padding: 12px;
  background: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
  border-radius: 8px;
}

h5 {
  margin: 0 0 12px;
  font-size: 15px;
  color: var(--eht-emerald-ink);
}

dl {
  margin: 0;
}

dt {
  font-weight: 700;
  color: var(--eht-gold-ink);
}

dd {
  margin: 0 0 12px;
  color: var(--eht-ink-muted);
}

.job-scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 330px;
  table-layout: auto;
  border-collapse: collapse;
}

th,
td {
  padding: 10px 16px;
  border: 1px solid var(--eht-border);
}

th {
  background: var(--eht-surface-2);
  color: var(--eht-gold);
}

.abbreviations {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 10px 20px;
  padding: 14px 16px;
  border-radius: 10px;
  background: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
}

.abbreviations dd {
  margin: 0;
}

.guide-box {
  margin-top: 20px;
  padding: 16px 20px;
  border-radius: 10px;
  background: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
}

.guide-box h3 {
  margin-top: 0;
  text-align: left;
}

ul {
  padding-left: 22px;
}

li {
  margin-bottom: 8px;
}

.note {
  font-size: 13px;
  color: var(--eht-ink-muted);
}

@media (max-width: 640px) {
  .job-stages {
    grid-template-columns: 1fr;
  }

  .abbreviations {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>

import { describe, it, expect } from 'vitest';
import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { NAV_GROUPS } from '../src/i18n/translations';
import App from '../src/App.vue';
import SiteNavigation from '../src/components/SiteNavigation.vue';
import AttackSpeedCalculator from '../src/components/AttackSpeedCalculator.vue';
import MoveSpeedCalculator from '../src/components/MoveSpeedCalculator.vue';
import KillsCalculator from '../src/components/KillsCalculator.vue';
import RelicCalculator from '../src/components/RelicCalculator.vue';
import WorldBossWeapons from '../src/components/WorldBossWeapons.vue';
import ReferenceTables from '../src/components/ReferenceTables.vue';
import EquipGradeTable from '../src/components/EquipGradeTable.vue';
import UniqueEquipment from '../src/components/UniqueEquipment.vue';
import PetEquipment from '../src/components/PetEquipment.vue';
import RuneInfo from '../src/components/RuneInfo.vue';
import JobSkills from '../src/components/JobSkills.vue';
import DogamTracker from '../src/components/DogamTracker.vue';
import FormationEditor from '../src/components/FormationEditor.vue';
import ChallengersLeague from '../src/components/ChallengersLeague.vue';

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('Vue Component Rendering Verification', () => {
  it('provides shareable navigation links and marks the current destination', async () => {
    const html = await renderToString(createSSRApp(SiteNavigation, { activeTab: 'rune' }));

    expect(html).toMatch(/<a\b[^>]*href="#rune"[^>]*aria-current="page"[^>]*>/);
    expect(html).toMatch(/<a\b[^>]*href="#formation"[^>]*>[^<]*Trình Sắp Đội Hình/);
  });

  it('renders App.vue in Vietnamese with all 15 sections and zero stray Korean text', async () => {
    const html = await renderToString(createSSRApp(App));
    const visibleText = stripTags(html);

    expect(visibleText).toContain('EVIL HUNTER TYCOON');
    expect(visibleText).toContain('Máy Tính Tốc Độ Đánh');
    expect(visibleText).toContain('Nguồn Nhận Xu Di Tích');
    expect(visibleText).toContain('Bảng Điểm Danh Dự Theo Hạng');
    expect(visibleText).toContain('Tác giả: Đạo nhân - Uyển Nhi Tương Tư');
    expect(html).toMatch(/href="https:\/\/discord\.gg\/KKRZhUFUbC"[^>]*>Chiến Thần Hội<\/a>/);
    expect(html).toMatch(/href="https:\/\/www\.youtube\.com\/@its-suns"[^>]*>Suns so bad<\/a>/);
    expect(visibleText).not.toContain('Thuật ngữ Việt hóa đối chiếu');
    expect(visibleText).not.toMatch(/[가-힣]/);
  });

  it('uses the shared footer in every section', async () => {
    const expected = 'Tác giả: Đạo nhân - Uyển Nhi Tương Tư Cộng đồng Discord: Chiến Thần Hội Youtube: Suns so bad';

    for (const activeTab of NAV_GROUPS.flatMap(group => group.items)) {
      const app = createSSRApp({ ...App, data: () => ({ ...App.data(), activeTab }) });
      const html = await renderToString(app);
      const footer = html.match(/<div class="maker">(.*?)<\/div><\/main>/s)?.[1] ?? '';

      expect(stripTags(footer)).toBe(expected);
    }
  });

  it('renders every standalone component cleanly in Vietnamese', async () => {
    const cases = [
      [SiteNavigation, { activeTab: 'attack' }, 'Tính Tốc Đánh'],
      [AttackSpeedCalculator, {}, 'Máy Tính Tốc Độ Đánh (ATK SPD)'],
      [MoveSpeedCalculator, {}, 'Máy Tính Tốc Độ Di Chuyển (Giày Gió)'],
      [KillsCalculator, {}, 'Máy Tính Số Quái Tiêu Diệt Mỗi Giờ (Kill/h)'],
      [RelicCalculator, {}, 'Hiệu Ứng Buff Toàn Bộ 30 Di Tích'],
      [WorldBossWeapons, {}, 'Glacial Sword'],
      [ReferenceTables, { kind: 'tempering' }, '35 Dòng Tôi Luyện Lửa Địa Ngục'],
      [ReferenceTables, { kind: 'personalities' }, '33 Tính Cách Thợ Săn'],
      [EquipGradeTable, {}, 'Khởi Thủy (Origin)'],
      [UniqueEquipment, {}, 'Áo giáp người khổng lồ Sương giá'],
      [PetEquipment, {}, 'Lữ Đoàn Thép'],
      [RuneInfo, {}, 'Chỉ Số Tối Đa Của Cổ Ngữ Thuộc Tính'],
      [JobSkills, {}, 'Sword Emperor'],
      [DogamTracker, {}, 'Ưu tiên mở Rương Ngoại Trang'],
      [FormationEditor, {}, 'Đội hình Phe Ta'],
      [ChallengersLeague, {}, 'Master 1'],
    ];

    for (const [comp, props, expectedText] of cases) {
      const html = await renderToString(createSSRApp(comp, props));
      const visibleText = stripTags(html);
      expect(visibleText).toContain(expectedText);
      expect(visibleText).not.toMatch(/[가-힣]/);
    }
  });
});

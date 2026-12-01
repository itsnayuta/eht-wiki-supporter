<template>
  <div>
    <a class="skip-link" href="#guide-content" @click.prevent="focusContent()">Đến nội dung</a>
    <header class="site-header">
      <a class="site-brand" href="#attack" @click.exact.prevent="selectTab('attack')">
        <span class="brand-mark" aria-hidden="true">EHT</span>
        <span>
          <small>EVIL HUNTER TYCOON VN</small>
          <strong>{{ t.brandTitle }}</strong>
        </span>
      </a>
      <div class="header-right">
        <p>{{ t.brandSubtitle }}</p>
        <button
          type="button"
          class="theme-toggle"
          :aria-label="theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'"
          @click="toggleTheme"
        >
          {{ theme === 'dark' ? 'Nền Sáng' : 'Nền Tối' }}
        </button>
      </div>
    </header>

    <div class="guide-layout">
      <SiteNavigation :active-tab="activeTab" @select="selectTab" />

      <main id="guide-content" ref="content" class="guide-content" tabindex="-1">
        <AttackSpeedCalculator v-show="activeTab === 'attack'" />
        <MoveSpeedCalculator v-show="activeTab === 'move'" />
        <KillsCalculator v-show="activeTab === 'kills'" />
        <RelicCalculator v-show="activeTab === 'relic'" />
        <WorldBossWeapons v-show="activeTab === 'worldBossWeapons'" />
        <ReferenceTables v-show="activeTab === 'tempering'" kind="tempering" />
        <EquipGradeTable v-show="activeTab === 'equipGrade'" />
        <UniqueEquipment v-show="activeTab === 'unique'" />
        <PetEquipment v-show="activeTab === 'pet'" />
        <RuneInfo v-show="activeTab === 'rune'" />
        <JobSkills v-show="activeTab === 'jobSkills'" />
        <ReferenceTables v-show="activeTab === 'personalities'" kind="personalities" />
        <DogamTracker v-show="activeTab === 'dogam'" />
        <FormationEditor v-show="activeTab === 'formation'" />
        <ChallengersLeague v-show="activeTab === 'league'" />

        <div class="maker">
          <div v-for="(credit, i) in currentCredits" :key="i">
            {{ credit.role === 'creator' ? t.common.creditCreator : t.common.creditEditor }}: {{ credit.name }}
          </div>
          <div>Thuật ngữ Việt hóa đối chiếu theo Thư Viện Evil Hunter Tycoon VN</div>
        </div>
      </main>
    </div>
  </div>
</template>

<script>
import { NAV_GROUPS, VI_TEXT } from './i18n/translations';
import SiteNavigation from './components/SiteNavigation.vue';
import AttackSpeedCalculator from './components/AttackSpeedCalculator.vue';
import MoveSpeedCalculator from './components/MoveSpeedCalculator.vue';
import KillsCalculator from './components/KillsCalculator.vue';
import RelicCalculator from './components/RelicCalculator.vue';
import WorldBossWeapons from './components/WorldBossWeapons.vue';
import ReferenceTables from './components/ReferenceTables.vue';
import EquipGradeTable from './components/EquipGradeTable.vue';
import UniqueEquipment from './components/UniqueEquipment.vue';
import PetEquipment from './components/PetEquipment.vue';
import RuneInfo from './components/RuneInfo.vue';
import JobSkills from './components/JobSkills.vue';
import DogamTracker from './components/DogamTracker.vue';
import FormationEditor from './components/FormationEditor.vue';
import ChallengersLeague from './components/ChallengersLeague.vue';

const THEME_STORAGE_KEY = 'eht.theme';
const SECTION_IDS = new Set(NAV_GROUPS.flatMap(group => group.items));
const WEAPON_ANCHORS = new Set(['weapon-common', 'weapon-normal', 'weapon-hero']);

export default {
  name: 'App',
  components: {
    SiteNavigation,
    AttackSpeedCalculator,
    MoveSpeedCalculator,
    KillsCalculator,
    RelicCalculator,
    WorldBossWeapons,
    ReferenceTables,
    EquipGradeTable,
    UniqueEquipment,
    PetEquipment,
    RuneInfo,
    JobSkills,
    DogamTracker,
    FormationEditor,
    ChallengersLeague,
  },
  data() {
    return {
      activeTab: 'attack',
      theme: 'dark',
      t: VI_TEXT,
      tabCredits: {
        attack: [
          { role: 'creator', name: 'Andante An가자미' },
          { role: 'editor', name: 'Bell 꼬벨' },
        ],
        move: [{ role: 'creator', name: 'Bell 꼬벨' }],
        kills: [{ role: 'creator', name: 'Bell 꼬벨' }],
        rune: [{ role: 'creator', name: 'Stella 꼬뱀별' }],
        dogam: [{ role: 'creator', name: 'Stella 꼬뱀별' }],
        pet: [{ role: 'creator', name: 'Stella 꼬뱀별' }],
        formation: [{ role: 'creator', name: 'Stella 꼬뱀별' }],
        league: [{ role: 'creator', name: 'Stella 꼬뱀별' }],
        equipGrade: [{ role: 'creator', name: 'Stella 꼬뱀별' }],
        relic: [{ role: 'creator', name: 'Stella 꼬뱀별' }],
        unique: [{ role: 'creator', name: 'Stella 꼬뱀별' }],
        tempering: [{ role: 'creator', name: 'Stella 꼬뱀별' }],
        personalities: [{ role: 'creator', name: 'Stella 꼬뱀별' }],
        jobSkills: [{ role: 'creator', name: 'Stella 꼬뱀별' }],
        worldBossWeapons: [{ role: 'creator', name: 'Stella 꼬뱀별' }],
      },
    };
  },
  created() {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        this.theme = savedTheme;
      }
    } catch {
      // Ignore storage errors
    }
    this.applyTheme();
  },
  mounted() {
    this.readLocation();
    window.addEventListener('hashchange', this.readLocation);
  },
  beforeUnmount() {
    window.removeEventListener('hashchange', this.readLocation);
  },
  computed: {
    currentCredits() {
      return this.tabCredits[this.activeTab] || [];
    },
  },
  methods: {
    readLocation(event) {
      const id = window.location.hash.slice(1);
      if (id === 'guide-content') return;

      if (WEAPON_ANCHORS.has(id)) {
        this.setTab('worldBossWeapons');
        this.$nextTick(() => document.getElementById(id)?.scrollIntoView());
        return;
      }

      this.setTab(SECTION_IDS.has(id) ? id : 'attack', Boolean(event));
    },
    selectTab(tab) {
      const hash = '#' + tab;
      if (window.location.hash !== hash) window.history.pushState(null, '', hash);
      this.setTab(tab, true);
    },
    setTab(tab, moveFocus = false) {
      this.activeTab = tab;
      document.title = this.t.navItems[tab] + ' | ' + this.t.brandTitle + ' · Evil Hunter Tycoon VN';
      if (moveFocus) {
        this.$nextTick(() => {
          window.scrollTo(0, 0);
          this.focusContent({ preventScroll: true });
        });
      }
    },
    focusContent(options) {
      const content = this.$refs.content;
      const title = Array.from(content.querySelectorAll('h1')).find(heading => heading.getClientRects().length);
      if (title) title.tabIndex = -1;
      (title || content).focus(options);
    },
    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark';
      this.applyTheme();
      try {
        localStorage.setItem(THEME_STORAGE_KEY, this.theme);
      } catch {
        // Ignore storage errors
      }
    },
    applyTheme() {
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', this.theme);
      }
    },
  },
};
</script>

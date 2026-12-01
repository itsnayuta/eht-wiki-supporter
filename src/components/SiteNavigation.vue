<template>
  <aside class="site-navigation" @keydown.esc="closeMenu" @focusout="dismissMenu">
    <button
      ref="toggle"
      type="button"
      class="mobile-menu-toggle"
      :aria-expanded="open"
      aria-controls="guide-menu"
      @click="toggleMenu"
    >
      <span class="current-section">{{ currentLabel }}</span>
      <span>{{ open ? t.common.closeMenu : t.common.openMenu }}</span>
    </button>
    <nav id="guide-menu" :class="{ expanded: open }" aria-label="Danh mục Cẩm Nang">
      <label class="nav-search" for="guide-menu-search">
        <span>Tìm trong cẩm nang</span>
        <input id="guide-menu-search" ref="search" v-model="query" type="search" placeholder="Ví dụ · tốc đánh, rune" />
      </label>
      <p v-if="visibleGroups.length === 0" class="nav-empty" role="status">Không tìm thấy mục phù hợp.</p>
      <section v-for="group in visibleGroups" :key="group.key">
        <h2>{{ t.navGroups[group.key] }}</h2>
        <a
          v-for="item in group.items"
          :key="item"
          :href="'#' + item"
          :class="{ selected: activeTab === item }"
          :aria-current="activeTab === item ? 'page' : undefined"
          @click.exact.prevent="select(item)"
        >
          {{ t.navItems[item] }}
        </a>
      </section>
    </nav>
  </aside>
</template>

<script>
import { NAV_GROUPS, VI_TEXT } from '../i18n/translations';
import { searchText } from '../utils/searchText';

export default {
  name: 'SiteNavigation',
  props: {
    activeTab: { type: String, required: true },
  },
  emits: ['select'],
  data() {
    return {
      open: false,
      query: '',
      t: VI_TEXT,
    };
  },
  computed: {
    currentLabel() {
      return this.t.navItems[this.activeTab] || 'Cẩm Nang';
    },
    visibleGroups() {
      const terms = searchText(this.query).trim().split(/\s+/);
      return NAV_GROUPS.map(group => ({
        ...group,
        items: group.items.filter(item => {
          const label = searchText([this.t.navItems[item], this.t.navGroups[group.key], item].join(' '));
          return terms.every(term => label.includes(term));
        }),
      })).filter(group => group.items.length > 0);
    },
  },
  methods: {
    toggleMenu() {
      if (this.open) {
        this.closeMenu();
        return;
      }
      this.open = true;
      this.$nextTick(() => this.$refs.search.focus());
    },
    closeMenu() {
      if (!this.open) return;
      this.open = false;
      this.query = '';
      this.$refs.toggle.focus();
    },
    dismissMenu(event) {
      if (this.open && event.relatedTarget && !this.$el.contains(event.relatedTarget)) {
        this.open = false;
        this.query = '';
      }
    },
    select(tab) {
      this.open = false;
      this.query = '';
      this.$emit('select', tab);
    },
  },
};
</script>

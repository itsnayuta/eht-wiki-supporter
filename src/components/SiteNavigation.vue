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
      <span class="menu-action">{{ open ? t.common.closeMenu : t.common.openMenu }} <span aria-hidden="true">{{ open ? '×' : '⌄' }}</span></span>
    </button>
    <button v-if="open" type="button" class="nav-backdrop" tabindex="-1" aria-label="Đóng danh mục" @click="closeMenu"></button>
    <nav id="guide-menu" :class="{ expanded: open, 'nav-grouped': !query.trim() }" aria-label="Danh mục Cẩm Nang">
      <label class="nav-search" for="guide-menu-search">
        <span>Tìm trong cẩm nang</span>
        <input id="guide-menu-search" ref="search" v-model="query" type="search" placeholder="Ví dụ · tốc đánh, rune" />
      </label>
      <div v-if="!query.trim()" class="mobile-nav-groups" role="group" aria-label="Nhóm danh mục">
        <button
          v-for="group in groups"
          :key="group.key"
          type="button"
          :aria-pressed="group.key === currentGroup"
          @click="mobileGroup = group.key"
        >{{ group.mobileLabel }}</button>
      </div>
      <p v-if="visibleGroups.length === 0" class="nav-empty" role="status">Không tìm thấy mục phù hợp.</p>
      <section v-for="group in visibleGroups" :key="group.key" :class="{ 'mobile-inactive-group': group.key !== currentGroup }">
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

const MOBILE_GROUP_LABELS = { calc: 'Công cụ', gear: 'Trang bị', hunter: 'Thợ săn' };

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
      mobileGroup: '',
      groups: NAV_GROUPS.map(group => ({ ...group, mobileLabel: MOBILE_GROUP_LABELS[group.key] })),
      t: VI_TEXT,
    };
  },
  computed: {
    currentLabel() {
      return this.t.navItems[this.activeTab] || 'Cẩm Nang';
    },
    currentGroup() {
      return this.mobileGroup || this.groups.find(group => group.items.includes(this.activeTab))?.key;
    },
    visibleGroups() {
      const terms = searchText(this.query).trim().split(/\s+/);
      return this.groups.map(group => ({
        ...group,
        items: group.items.filter(item => {
          const label = searchText([this.t.navItems[item], this.t.navGroups[group.key], item].join(' '));
          return terms.every(term => label.includes(term));
        }),
      })).filter(group => group.items.length > 0);
    },
  },
  methods: {
    toggleMenu(event) {
      if (this.open) {
        this.closeMenu();
        return;
      }
      this.open = true;
      if (event.detail === 0) this.$nextTick(() => this.$refs.search.focus({ preventScroll: true }));
    },
    closeMenu() {
      if (!this.open) return;
      this.open = false;
      this.query = '';
      this.mobileGroup = '';
      this.$refs.toggle.focus({ preventScroll: true });
    },
    dismissMenu(event) {
      if (this.open && event.relatedTarget && !this.$el.contains(event.relatedTarget)) {
        this.open = false;
        this.query = '';
        this.mobileGroup = '';
      }
    },
    select(tab) {
      this.open = false;
      this.query = '';
      this.mobileGroup = '';
      this.$emit('select', tab);
    },
  },
};
</script>

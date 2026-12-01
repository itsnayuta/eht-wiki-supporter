<template>
  <aside class="site-navigation">
    <button
      type="button"
      class="mobile-menu-toggle"
      :aria-expanded="open"
      aria-controls="guide-menu"
      @click="open = !open"
    >
      <span>
        <small>{{ t.common.currentMenu }}</small>
        {{ currentLabel }}
      </span>
      <span>{{ open ? t.common.closeMenu : t.common.openMenu }}</span>
    </button>
    <nav id="guide-menu" :class="{ expanded: open }" aria-label="Danh mục Cẩm Nang">
      <div class="nav-heading">CẨM NANG EHT</div>
      <section v-for="group in groups" :key="group.key">
        <h2>{{ t.navGroups[group.key] }}</h2>
        <button
          type="button"
          v-for="item in group.items"
          :key="item"
          :class="{ selected: activeTab === item }"
          :aria-current="activeTab === item ? 'page' : undefined"
          @click="select(item)"
        >
          {{ t.navItems[item] }}<span aria-hidden="true">›</span>
        </button>
      </section>
    </nav>
  </aside>
</template>

<script>
import { NAV_GROUPS, VI_TEXT } from '../i18n/translations';

export default {
  name: 'SiteNavigation',
  props: {
    activeTab: { type: String, required: true },
  },
  emits: ['select'],
  data() {
    return {
      open: false,
      groups: NAV_GROUPS,
      t: VI_TEXT,
    };
  },
  computed: {
    currentLabel() {
      return this.t.navItems[this.activeTab] || 'Cẩm Nang';
    },
  },
  methods: {
    select(tab) {
      this.$emit('select', tab);
      this.open = false;
    },
  },
};
</script>

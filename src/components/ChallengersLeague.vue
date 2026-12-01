<template>
  <div class="league-container">
    <h1>{{ t.league.title }}</h1>

    <div class="league-finder">
      <label class="league-finder-label" for="league-rating-input">{{ t.league.myRating }}</label>
      <input id="league-rating-input" type="number" min="0" v-model.number="myRating" placeholder="VD: 2450" />
      <div v-if="myTier" class="league-result" role="status">
        <span class="league-result-tier" :style="{ backgroundColor: leagueColor(myTier.group) }">{{ myTier.tier }}</span>
        <span class="league-result-honor">{{ t.league.honorScore }}: {{ myTier.honor }}</span>
      </div>
      <div v-else class="league-result league-result-empty">
        {{ myRating ? t.league.belowBronze : t.league.enterRating }}
      </div>
    </div>

    <div class="league-scroll">
      <table class="league-table">
        <thead>
          <tr>
            <th>{{ t.league.tierCol }}</th>
            <th>{{ t.league.ratingCol }}</th>
            <th>{{ t.league.honorCol }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in challengerTiers"
            :key="row.tier"
            :class="['tier-row', { 'league-current': myTier && myTier.tier === row.tier }]"
            :style="{ backgroundColor: leagueColor(row.group) }"
          >
            <td class="league-tier">{{ row.tier }}</td>
            <td>{{ row.rating }}</td>
            <td class="league-honor">{{ row.honor }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="league-scroll">
      <table class="league-table reward-table">
        <colgroup>
          <col class="reward-col-name" />
          <col class="reward-col-cond" />
          <col class="reward-col-token" />
          <col class="reward-col-gem" />
        </colgroup>
        <thead>
          <tr>
            <th colspan="4" class="reward-title ranking">{{ t.league.rankingTitle }}</th>
          </tr>
          <tr>
            <th class="reward-head ranking">{{ t.league.rewardName }}</th>
            <th class="reward-head ranking">{{ t.league.rankingCond }}</th>
            <th class="reward-head ranking">{{ t.league.arenaToken }}</th>
            <th class="reward-head ranking">{{ t.league.gemCount }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rankingRewards" :key="row.name">
            <td class="reward-name">{{ row.name }}</td>
            <td>{{ row.cond }}</td>
            <td class="reward-token">{{ row.token }}</td>
            <td class="reward-gem">{{ row.gem }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="league-scroll">
      <table class="league-table reward-table">
        <colgroup>
          <col class="reward-col-name" />
          <col class="reward-col-cond" />
          <col class="reward-col-token" />
          <col class="reward-col-gem" />
        </colgroup>
        <thead>
          <tr>
            <th colspan="4" class="reward-title joining">{{ t.league.joiningTitle }}</th>
          </tr>
          <tr>
            <th class="reward-head joining">{{ t.league.rewardName }}</th>
            <th class="reward-head joining">{{ t.league.joiningCond }}</th>
            <th class="reward-head joining">{{ t.league.arenaToken }}</th>
            <th class="reward-head joining">{{ t.league.gemCount }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in participationRewards" :key="row.name">
            <td class="reward-name">{{ row.name }}</td>
            <td>{{ row.cond }}</td>
            <td class="reward-token">{{ row.token }}</td>
            <td class="reward-gem">{{ row.gem }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import { challengerTiers, challengerGroups, rankingRewards, participationRewards } from '../data/challengerData';
import { VI_TEXT } from '../i18n/translations';

export default {
  name: 'ChallengersLeague',
  data() {
    return {
      challengerTiers,
      rankingRewards,
      participationRewards,
      myRating: null,
    };
  },
  computed: {
    t() {
      return VI_TEXT;
    },
    myTier() {
      const rating = Number(this.myRating);
      if (!rating) return null;
      return challengerTiers.find(row => rating >= row.rating) || null;
    },
  },
  methods: {
    leagueColor(group) {
      return challengerGroups[group] || '#ffffff';
    },
  },
};
</script>

<style scoped>
.league-container {
  margin-top: 8px;
}

.league-finder {
  padding: 16px;
  margin-bottom: 16px;
  border: 1px solid var(--eht-border-strong);
  border-radius: 10px;
  background-color: var(--eht-surface-2);
}

.league-finder-label {
  font-weight: 700;
  font-size: 16px;
  margin-right: 10px;
  color: var(--eht-gold);
}

.league-finder input[type="number"] {
  width: 120px;
  min-height: 44px;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-input-bg);
  color: var(--eht-ink);
  font-size: 16px;
  box-sizing: border-box;
}

.league-result {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}

.league-result-tier {
  padding: 5px 14px;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.25);
  font-weight: 700;
  font-size: 14px;
  color: #1b222c;
}

.league-result-honor {
  font-weight: 700;
  font-size: 16px;
  color: var(--eht-gold-ink);
}

.league-result-empty {
  color: var(--eht-ink-muted);
  font-size: 13px;
}

.league-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.league-table {
  font-size: 13px;
  width: 100%;
  border-collapse: collapse;
}

.league-table th,
.league-table td {
  border: 1px solid var(--eht-border);
  padding: 8px 6px;
}

.league-table thead th {
  background: var(--eht-surface-2);
  color: var(--eht-gold);
}

.league-table tbody tr.tier-row td {
  color: #1b222c;
}

.league-table .league-tier {
  font-weight: 700;
}

.league-table .league-honor {
  font-weight: 700;
  color: #143680;
}

.league-table tr.league-current {
  outline: 3px solid var(--eht-crimson);
  outline-offset: -3px;
}

.reward-table {
  margin-top: 24px;
  font-size: 13px;
}

.reward-table th.reward-title.ranking {
  background-color: #9e6530;
  color: #ffffff;
  font-size: 14px;
  padding: 9px 6px;
}

.reward-table th.reward-title.joining {
  background-color: #36731b;
  color: #ffffff;
  font-size: 14px;
  padding: 9px 6px;
}

.reward-table th.reward-head {
  font-weight: 700;
  color: #1b222c;
}

.reward-table th.reward-head.ranking {
  background-color: #ffb74d;
}

.reward-table th.reward-head.joining {
  background-color: #9ccc5e;
}

.reward-table .reward-name {
  font-weight: 700;
}

.reward-table .reward-token {
  color: var(--eht-gold-ink);
  font-weight: 700;
}

.reward-table .reward-gem {
  color: var(--eht-emerald-ink);
  font-weight: 700;
}

.reward-col-name {
  width: 23%;
}

.reward-col-cond {
  width: 31%;
}

.reward-col-token {
  width: 23%;
}

.reward-col-gem {
  width: 23%;
}
</style>

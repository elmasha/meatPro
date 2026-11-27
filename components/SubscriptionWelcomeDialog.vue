<template>
  <v-dialog
    v-model="internalShow"
    max-width="520"
    persistent
    transition="dialog-bottom-transition"
    @click:outside="handleOutsideClick"
  >
    <v-card class="glass-card rounded-3xl pa-2" elevation="0">
      <!-- Header: dynamic icon + title -->
      <v-card-title class="pa-6 pb-2 text-center flex-column">
        <v-avatar :color="state.avatarColor" size="56" class="mb-4 elevation-6">
          <v-icon color="white" size="28">{{ state.icon }}</v-icon>
        </v-avatar>
        <h2 class="text-h5 font-weight-black white--text">{{ state.title }}</h2>
        <p class="text-body-2 grey--text mt-2" v-html="state.subtitle"></p>
      </v-card-title>

      <!-- Body: dynamic content blocks -->
      <v-card-text class="pa-6 pt-4">
        <!-- Subscription status card -->
        <v-card
          v-if="state.showSubscriptionCard"
          class="rounded-2xl pa-4 mb-3"
          :color="state.subCardColor"
          elevation="0"
          dark
        >
          <div class="d-flex align-center mb-2">
            <v-icon left small>{{ state.subIcon }}</v-icon>
            <span class="text-caption font-weight-bold text-uppercase tracking-wide">
              {{ state.subLabel }}
            </span>
            <v-spacer />
            <v-chip
              x-small
              label
              :color="state.subChipColor"
              :text-color="state.subChipTextColor"
              class="font-weight-bold"
            >
              {{ state.subChipText }}
            </v-chip>
          </div>
          <div class="text-h6 font-weight-bold mb-1">{{ state.subHeading }}</div>
          <div class="text-body-2" style="opacity: 0.9;">{{ state.subDetail }}</div>
          <v-progress-linear
            v-if="state.showDaysBar"
            :value="state.daysPct"
            :color="state.daysBarColor"
            height="6"
            rounded
            class="mt-3"
            background-color="rgba(255,255,255,0.15)"
          />
        </v-card>

        <!-- Branch info card -->
        <v-card
          v-if="state.showBranchCard"
          class="rounded-2xl pa-4 mb-3"
          color="rgba(255,255,255,0.04)"
          elevation="0"
          dark
        >
          <div class="d-flex align-center mb-2">
            <v-icon left small color="blue lighten-2">mdi-store</v-icon>
            <span class="text-caption font-weight-bold text-uppercase tracking-wide grey--text text--lighten-1">
              Branches
            </span>
          </div>
          <div class="d-flex align-center">
            <div class="flex-grow-1">
              <div class="text-h6 font-weight-bold white--text">
                {{ branchCount }} / {{ branchLimit }}
              </div>
              <div class="text-caption grey--text">
                {{ state.branchDetail }}
              </div>
            </div>
            <v-progress-circular
              :value="state.branchPct"
              :size="54"
              :width="6"
              :color="state.branchPct >= 100 ? 'orange' : 'blue'"
            >
              <span class="text-caption font-weight-bold white--text">
                {{ state.branchPct }}%
              </span>
            </v-progress-circular>
          </div>
        </v-card>

        <!-- Feature list (for new users / upgrades) -->
        <v-alert
          v-if="state.showFeatures"
          dense
          text
          type="info"
          class="rounded-xl mb-3"
          border="left"
          colored-border
        >
          <div class="text-body-2 font-weight-bold mb-1">{{ state.featuresTitle }}</div>
          <ul class="text-body-2 pl-4" style="line-height: 1.7;">
            <li v-for="(f, i) in state.features" :key="i">{{ f }}</li>
          </ul>
        </v-alert>

        <!-- Warning banner (for expiring / expired) -->
        <v-alert
          v-if="state.warning"
          dense
          :type="state.warningType"
          class="rounded-xl"
          border="left"
          colored-border
          elevation="0"
        >
          <div class="text-body-2">{{ state.warning }}</div>
        </v-alert>
      </v-card-text>

      <!-- Actions -->
      <v-card-actions class="pa-6 pt-0 flex-column">
        <v-btn
          block
          x-large
          :color="state.primaryColor"
          dark
          class="rounded-xl text-capitalize font-weight-bold elevation-4 hover-lift mb-3"
          @click="handlePrimary"
        >
          <v-icon left>{{ state.primaryIcon }}</v-icon>
          {{ state.primaryText }}
        </v-btn>
        <v-btn
          block
          large
          text
          color="grey"
          class="rounded-xl text-capitalize"
          @click="handleSecondary"
        >
          {{ state.secondaryText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import moment from 'moment'

export default {
  name: 'SubscriptionWelcomeDialog',

  props: {
    // Controls visibility (v-model:show)
    show: { type: Boolean, default: false },
    // Subscription payload from /subscriptions/status
    // Shape: { active, plan, status, trial_ends_at, expires_at, limits: { branches } }
    subscription: { type: Object, default: null },
    // Branch data
    branchCount: { type: Number, default: 0 },
    branchLimit: { type: Number, default: 1 },
    // Which user scenario — drives which variant to render
    // 'new_user' | 'trial_ending' | 'trial_expired' | 'sub_due' |
    // 'sub_expired' | 'branch_limit' | 'active'
    scenario: { type: String, default: 'new_user' },
    // Optional: business name for personalized copy
    businessName: { type: String, default: '' },
  },

  data() {
    return {
      internalShow: this.show,
    }
  },

  computed: {
    // ── Compute days remaining for trial/sub ──────────────────
    daysRemaining() {
      const sub = this.subscription || {}
      const target =
        sub.trial_ends_at ||
        sub.expires_at ||
        sub.current_period_end ||
        null
      if (!target) return null
      const days = moment(target).diff(moment(), 'days', true)
      return Math.max(0, Math.ceil(days))
    },

    daysPct() {
      if (this.daysRemaining === null) return 0
      // Assume a 30-day cycle for the progress bar
      return Math.min(100, Math.max(0, (this.daysRemaining / 30) * 100))
    },

    branchPct() {
      if (!this.branchLimit) return 0
      return Math.min(100, Math.round((this.branchCount / this.branchLimit) * 100))
    },

    planName() {
      const map = {
        starter: 'Starter',
        business: 'Business',
        pro: 'Pro',
        free: 'Free',
      }
      return map[this.subscription?.plan] || 'Free'
    },

    // ── The full state object — drives the entire dialog ─────
    state() {
      switch (this.scenario) {
        case 'new_user':
          return {
            avatarColor: 'red darken-2',
            icon: 'mdi-crown',
            title: "You're all set! 🎉",
            subtitle: this.businessName
              ? `Your business <strong class="white--text">${this.businessName}</strong> has been created.`
              : 'Your business has been created.',
            showSubscriptionCard: false,
            showBranchCard: true,
            branchDetail: this.branchLimit > 1
              ? `You can create up to ${this.branchLimit} branches on the ${this.planName} plan.`
              : `You have ${this.branchLimit} branch slot on the Free plan.`,
            showFeatures: true,
            featuresTitle: 'What you get with an active plan:',
            features: [
              'Record daily stock, sales & expenses',
              'Track COGS, revenue & net profit',
              'View performance reports & variance alerts',
              'Manage multiple branches (Business & Pro)',
            ],
            warning: null,
            primaryText: 'Activate Subscription',
            primaryIcon: 'mdi-crown',
            primaryColor: 'red darken-2',
            primaryAction: 'subscribe',
            secondaryText: 'Skip for now',
            secondaryAction: 'dashboard',
          }

        case 'trial_ending':
          return {
            avatarColor: 'orange darken-2',
            icon: 'mdi-timer-alert',
            title: 'Your trial ends soon',
            subtitle: `You have <strong class="white--text">${this.daysRemaining} day${this.daysRemaining === 1 ? '' : 's'} left</strong> on your trial.`,
            showSubscriptionCard: true,
            subCardColor: 'orange darken-3',
            subIcon: 'mdi-timer-sand',
            subLabel: 'Trial Period',
            subChipText: 'ENDING',
            subChipColor: 'white',
            subChipTextColor: 'orange darken-3',
            subHeading: `${this.daysRemaining} days remaining`,
            subDetail: `Trial ends ${moment(this.subscription?.trial_ends_at).format('MMM D, YYYY')}. Upgrade to keep recording without interruption.`,
            showDaysBar: true,
            daysBarColor: this.daysRemaining <= 3 ? 'red lighten-1' : 'white',
            showBranchCard: true,
            branchDetail: `You're using ${this.branchCount} of ${this.branchLimit} branch slots.`,
            showFeatures: false,
            warning: null,
            primaryText: 'Upgrade Now',
            primaryIcon: 'mdi-arrow-up-bold-circle',
            primaryColor: 'orange darken-3',
            primaryAction: 'subscribe',
            secondaryText: 'Remind me later',
            secondaryAction: 'dismiss',
          }

        case 'trial_expired':
          return {
            avatarColor: 'red darken-2',
            icon: 'mdi-alert-circle',
            title: 'Your trial has expired',
            subtitle: 'Upgrade to continue recording daily entries.',
            showSubscriptionCard: true,
            subCardColor: 'red darken-3',
            subIcon: 'mdi-lock-alert',
            subLabel: 'Trial Status',
            subChipText: 'EXPIRED',
            subChipColor: 'white',
            subChipTextColor: 'red darken-3',
            subHeading: 'Trial ended',
            subDetail: `Ended ${moment(this.subscription?.trial_ends_at).format('MMM D, YYYY')}. You can still view existing records, but new entries are locked.`,
            showDaysBar: false,
            showBranchCard: true,
            branchDetail: `Your ${this.branchCount} branch${this.branchCount === 1 ? '' : 'es'} ${this.branchCount === 1 ? 'is' : 'are'} locked.`,
            showFeatures: true,
            featuresTitle: 'Upgrade to unlock:',
            features: [
              'Continue recording daily entries',
              'Resume stock, sales & expense tracking',
              'Access performance reports again',
            ],
            warning: 'Your existing data is safe — nothing is deleted.',
            warningType: 'info',
            primaryText: 'Activate Subscription',
            primaryIcon: 'mdi-crown',
            primaryColor: 'red darken-2',
            primaryAction: 'subscribe',
            secondaryText: 'View Dashboard Anyway',
            secondaryAction: 'dashboard',
          }

        case 'sub_due':
          return {
            avatarColor: 'orange darken-2',
            icon: 'mdi-calendar-alert',
            title: 'Payment due soon',
            subtitle: `Your subscription renews in <strong class="white--text">${this.daysRemaining} day${this.daysRemaining === 1 ? '' : 's'}</strong>.`,
            showSubscriptionCard: true,
            subCardColor: 'orange darken-3',
            subIcon: 'mdi-calendar-clock',
            subLabel: 'Subscription',
            subChipText: 'DUE SOON',
            subChipColor: 'white',
            subChipTextColor: 'orange darken-3',
            subHeading: `${this.planName} plan · ${this.daysRemaining} days left`,
            subDetail: `Renews ${moment(this.subscription?.expires_at).format('MMM D, YYYY')}. Keep your payment method up to date to avoid interruption.`,
            showDaysBar: true,
            daysBarColor: this.daysRemaining <= 3 ? 'red lighten-1' : 'white',
            showBranchCard: true,
            branchDetail: `You're using ${this.branchCount} of ${this.branchLimit} branch slots.`,
            showFeatures: false,
            warning: 'No action needed if auto-renew is on.',
            warningType: 'success',
            primaryText: 'Manage Billing',
            primaryIcon: 'mdi-credit-card',
            primaryColor: 'orange darken-3',
            primaryAction: 'subscribe',
            secondaryText: 'Dismiss',
            secondaryAction: 'dismiss',
          }

        case 'sub_expired':
          return {
            avatarColor: 'red darken-2',
            icon: 'mdi-lock-alert',
            title: 'Subscription expired',
            subtitle: 'Renew to continue recording daily entries.',
            showSubscriptionCard: true,
            subCardColor: 'red darken-3',
            subIcon: 'mdi-lock',
            subLabel: 'Subscription',
            subChipText: 'EXPIRED',
            subChipColor: 'white',
            subChipTextColor: 'red darken-3',
            subHeading: 'Access limited',
            subDetail: `Expired ${moment(this.subscription?.expires_at).format('MMM D, YYYY')}. New entries are locked until renewal.`,
            showDaysBar: false,
            showBranchCard: true,
            branchDetail: `Your ${this.branchCount} branch${this.branchCount === 1 ? '' : 'es'} ${this.branchCount === 1 ? 'is' : 'are'} locked for new entries.`,
            showFeatures: false,
            warning: 'Your data is safe. Renew to unlock immediately.',
            warningType: 'info',
            primaryText: 'Renew Now',
            primaryIcon: 'mdi-refresh',
            primaryColor: 'red darken-2',
            primaryAction: 'subscribe',
            secondaryText: 'View Dashboard Anyway',
            secondaryAction: 'dashboard',
          }

        case 'branch_limit':
          return {
            avatarColor: 'blue darken-2',
            icon: 'mdi-store-alert',
            title: "You've hit your branch limit",
            subtitle: `You're using <strong class="white--text">${this.branchCount} of ${this.branchLimit}</strong> branch slots on the ${this.planName} plan.`,
            showSubscriptionCard: true,
            subCardColor: 'blue darken-3',
            subIcon: 'mdi-store',
            subLabel: 'Current Plan',
            subChipText: this.planName.toUpperCase(),
            subChipColor: 'white',
            subChipTextColor: 'blue darken-3',
            subHeading: `${this.branchCount} / ${this.branchLimit} branches`,
            subDetail: 'Upgrade to add more branches and unlock multi-branch analytics.',
            showDaysBar: false,
            showBranchCard: false,
            showFeatures: true,
            featuresTitle: 'Upgrade to:',
            features: [
              'Add unlimited branches (Pro plan)',
              'Consolidated multi-branch reporting',
              'Per-branch performance comparison',
              'Role-based access for branch managers',
            ],
            warning: null,
            primaryText: 'Upgrade Plan',
            primaryIcon: 'mdi-arrow-up-bold-circle',
            primaryColor: 'blue darken-2',
            primaryAction: 'subscribe',
            secondaryText: 'Manage Existing Branches',
            secondaryAction: 'branches',
          }

        case 'active':
        default:
          return {
            avatarColor: 'green darken-2',
            icon: 'mdi-check-circle',
            title: 'Welcome back 👋',
            subtitle: `Your ${this.planName} plan is active. You're all set.`,
            showSubscriptionCard: true,
            subCardColor: 'green darken-3',
            subIcon: 'mdi-check-decagram',
            subLabel: 'Subscription',
            subChipText: 'ACTIVE',
            subChipColor: 'white',
            subChipTextColor: 'green darken-3',
            subHeading: `${this.planName} plan`,
            subDetail: this.daysRemaining !== null
              ? `Renews in ${this.daysRemaining} days.`
              : 'Your subscription is in good standing.',
            showDaysBar: false,
            showBranchCard: true,
            branchDetail: `${this.branchCount} of ${this.branchLimit} branch slots used.`,
            showFeatures: false,
            warning: null,
            primaryText: 'Go to Dashboard',
            primaryIcon: 'mdi-arrow-right',
            primaryColor: 'green darken-2',
            primaryAction: 'dashboard',
            secondaryText: 'Manage Subscription',
            secondaryAction: 'subscribe',
          }
      }
    },
  },

  watch: {
    show(val) {
      this.internalShow = val
    },
    internalShow(val) {
      this.$emit('update:show', val)
    },
  },

  methods: {
    handlePrimary() {
      this.$emit('primary', this.state.primaryAction)
    },
    handleSecondary() {
      this.$emit('secondary', this.state.secondaryAction)
    },
    handleOutsideClick() {
      // Don't dismiss by clicking outside — this is an intentional modal
    },
  },
}
</script>

<style scoped>
.glass-card {
  background: rgba(20, 20, 30, 0.92) !important;
  backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5),
              0 0 0 1px rgba(255, 255, 255, 0.02) inset;
}

.rounded-2xl { border-radius: 14px !important; }
.rounded-3xl { border-radius: 24px !important; }
.rounded-xl { border-radius: 16px !important; }
.tracking-wide { letter-spacing: 0.08em; }

.hover-lift {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.hover-lift:hover:not(.v-btn--disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(211, 47, 47, 0.4) !important;
}
</style>
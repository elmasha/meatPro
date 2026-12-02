<template>
  <div class="auth-page">
    <!-- Ambient Background -->
    <div class="ambient-bg">
      <div class="orb orb-red"></div>
      <div class="orb orb-orange"></div>
      <div class="orb orb-pink"></div>
      <div class="noise-overlay"></div>
    </div>

    <!-- ✅ AUTH BOOT LOADER -->
    <div
      v-if="!authReady"
      class="d-flex flex-column align-center justify-center"
      style="position: fixed; inset: 0; z-index: 50; background: #0a0a0f;"
    >
      <v-progress-circular indeterminate color="red darken-2" size="56" width="5" />
      <div class="text-body-2 grey--text mt-4">Checking your session…</div>
    </div>

    <!-- ✅ AUTH WALL -->
    <div
      v-else-if="!uid"
      class="d-flex align-center justify-center"
      style="position: fixed; inset: 0; z-index: 50; background: #0a0a0f;"
    >
      <v-card class="glass-card rounded-3xl pa-8 text-center" max-width="420" elevation="0">
        <v-avatar color="red darken-2" size="64" class="mb-4">
          <v-icon color="white" size="32">mdi-lock</v-icon>
        </v-avatar>
        <h2 class="text-h5 font-weight-bold white--text mb-2">Sign in required</h2>
        <p class="text-body-2 grey--text mb-6">
          You must be signed in to set up your business.
        </p>
        <v-btn
          block
          large
          color="red darken-2"
          dark
          class="rounded-xl text-capitalize font-weight-bold"
          :to="`/login?redirect=${encodeURIComponent($route.fullPath)}`"
        >
          Go to Login
          <v-icon right>mdi-arrow-right</v-icon>
        </v-btn>
      </v-card>
    </div>

    <!-- MAIN FORM -->
    <v-container
      v-else
      class="fill-height d-flex align-center justify-center relative z-10"
    >
      <v-row justify="center">
        <v-col cols="12" sm="8" md="6" lg="5">

          <!-- Header -->
          <div class="text-center mb-8 logo-reveal">
            <div class="logo-glow mb-4 d-inline-block">
              <v-avatar color="red darken-2" size="64" class="elevation-6">
                <v-icon color="white" size="32">mdi-food-steak</v-icon>
              </v-avatar>
            </div>
            <h1 class="text-h4 font-weight-black white--text tracking-tight">Setup Your Business</h1>
            <p class="text-subtitle-2 grey--text text--lighten-1 mt-2">Let's get your shop ready</p>
          </div>

          <!-- Progress -->
          <div class="d-flex justify-center mb-6">
            <div class="progress-track">
              <div class="progress-fill" :style="{ width: step === 1 ? '50%' : '100%' }"></div>
              <div class="progress-step" :class="{ active: step >= 1 }">1</div>
              <div class="progress-step" :class="{ active: step >= 2 }">2</div>
            </div>
          </div>

          <!-- Glass Card -->
          <v-card class="glass-card rounded-3xl overflow-hidden" elevation="0">
            <v-scroll-x-transition mode="out-in">

              <!-- Step 1: Business -->
              <div v-if="step === 1" key="business" class="pa-6 pa-sm-8">
                <div class="d-flex align-center mb-6">
                  <v-avatar color="red darken-2" size="40" class="mr-3">
                    <v-icon color="white">mdi-store</v-icon>
                  </v-avatar>
                  <div>
                    <h2 class="text-h6 font-weight-bold white--text">Business Details</h2>
                    <p class="text-caption grey--text">Tell us about your company</p>
                  </div>
                </div>

                <v-text-field
                  v-model="business.name"
                  label="Business Name"
                  placeholder="e.g. Prime Cuts Ltd"
                  outlined
                  dark
                  color="red"
                  background-color="rgba(255,255,255,0.03)"
                  class="modern-input rounded-xl mb-4"
                  prepend-inner-icon="mdi-storefront"
                  :rules="[v => !!v || 'Required']"
                  :disabled="loading"
                />
                <v-text-field
                  v-model="business.owner_name"
                  label="Owner Name"
                  placeholder="Your full name"
                  outlined
                  dark
                  color="red"
                  background-color="rgba(255,255,255,0.03)"
                  class="modern-input rounded-xl mb-4"
                  prepend-inner-icon="mdi-account"
                  :rules="[v => !!v || 'Required']"
                  :disabled="loading"
                />
                <v-text-field
                  v-model="business.phone"
                  label="Business Phone"
                  placeholder="254712345678"
                  outlined
                  dark
                  color="red"
                  background-color="rgba(255,255,255,0.03)"
                  class="modern-input rounded-xl mb-6"
                  prepend-inner-icon="mdi-phone"
                  :rules="[v => !!v || 'Required', v => /^254\d{9}$/.test(v) || 'Format: 254712345678']"
                  :disabled="loading"
                />

                <v-btn
                  block
                  x-large
                  color="red darken-2"
                  dark
                  class="rounded-xl text-capitalize font-weight-bold elevation-4 hover-lift"
                  :loading="loading"
                  :disabled="!canCreateBusiness || loading || !businessChecked"
                  @click="createBusiness"
                >
                  Continue
                  <v-icon right>mdi-arrow-right</v-icon>
                </v-btn>
              </div>

              <!-- Step 2: Branch -->
              <div v-else key="branch" class="pa-6 pa-sm-8">
                <div class="d-flex align-center mb-6">
                  <v-avatar color="red darken-2" size="40" class="mr-3">
                    <v-icon color="white">mdi-map-marker</v-icon>
                  </v-avatar>
                  <div>
                    <h2 class="text-h6 font-weight-bold white--text">First Branch</h2>
                    <p class="text-caption grey--text">Where is your first shop located?</p>
                  </div>
                </div>

                <v-text-field
                  v-model="branch.name"
                  label="Branch Name"
                  placeholder="e.g. CBD Shop"
                  outlined
                  dark
                  color="red"
                  background-color="rgba(255,255,255,0.03)"
                  class="modern-input rounded-xl mb-4"
                  prepend-inner-icon="mdi-source-branch"
                  :rules="[v => !!v || 'Required']"
                  :disabled="loading"
                />
                <v-text-field
                  v-model="branch.location"
                  label="Location"
                  placeholder="e.g. Nairobi CBD, Moi Avenue"
                  outlined
                  dark
                  color="red"
                  background-color="rgba(255,255,255,0.03)"
                  class="modern-input rounded-xl mb-6"
                  prepend-inner-icon="mdi-map-marker"
                  :rules="[v => !!v || 'Required']"
                  :disabled="loading"
                />

                <v-row dense>
                  <v-col cols="4">
                    <v-btn
                      block
                      large
                      text
                      color="grey"
                      class="rounded-xl text-capitalize"
                      :disabled="loading"
                      @click="step = 1"
                    >
                      Back
                    </v-btn>
                  </v-col>
                  <v-col cols="8">
                    <v-btn
                      block
                      large
                      color="red darken-2"
                      dark
                      class="rounded-xl text-capitalize font-weight-bold elevation-4 hover-lift"
                      :loading="loading"
                      :disabled="!canCreateBranch || loading"
                      @click="createBranch"
                    >
                      Complete Setup
                      <v-icon right>mdi-check-circle</v-icon>
                    </v-btn>
                  </v-col>
                </v-row>
              </div>
            </v-scroll-x-transition>
          </v-card>

          <!-- Skip — takes the user to the dashboard -->
          <div class="text-center mt-6">
            <v-btn
              outlined
              rounded
              color="grey lighten-1"
              class="text-capitalize px-6 skip-btn"
              :disabled="loading"
              @click="skipSetup"
            >
              <v-icon left small>mdi-skip-next</v-icon>
              Skip for now
            </v-btn>
          </div>
        </v-col>
      </v-row>
    </v-container>

    <!-- ✅ Dynamic subscription / branch status dialog -->
    <SubscriptionWelcomeDialog
      v-model="showStatusDialog"
      :subscription="statusSubscription"
      :branch-count="statusBranchCount"
      :branch-limit="statusBranchLimit"
      :business-name="business.name || 'Your business'"
      :scenario="statusScenario"
      @primary="handleStatusPrimary"
      @secondary="handleStatusSecondary"
    />

    <!-- Snackbar -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="4000"
      bottom
      rounded="lg"
      class="mb-4"
    >
      <div class="d-flex align-center">
        <v-icon left small>
          {{ snackbar.color === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle' }}
        </v-icon>
        {{ snackbar.text }}
      </div>
    </v-snackbar>
  </div>
</template>

<script>
import moment from 'moment'
import api from '../services/api'
import SubscriptionWelcomeDialog from '../components/SubscriptionWelcomeDialog.vue'

export default {
  layout: 'public',
  name: 'Setup',

  components: { SubscriptionWelcomeDialog },

  data() {
    return {
      // ── Auth state ──────────────────────────────────────────
      authReady: false,
      uid: null,
      // ── Business check state ────────────────────────────────
      businessChecked: false,
      hasExistingBusiness: false,
      // ── Form state ──────────────────────────────────────────
      step: 1,
      loading: false,
      business: { name: '', owner_name: '', phone: '' },
      branch: { name: '', location: '' },
      createdBusinessId: null,
      branchCreated: false,
      snackbar: { show: false, text: '', color: 'success' },
      authUnsubscribe: null,
      // ── Dialog state ────────────────────────────────────────
      showStatusDialog: false,
      statusScenario: 'new_user',
      statusSubscription: null,
      statusBranchCount: 0,
      statusBranchLimit: 1,
    }
  },

  computed: {
    canCreateBusiness() {
      return (
        !!this.uid &&
        !!this.business.name &&
        !!this.business.owner_name &&
        /^254\d{9}$/.test(this.business.phone)
      )
    },
    canCreateBranch() {
      return (
        !!this.uid &&
        !!this.createdBusinessId &&
        !this.branchCreated &&
        !!this.branch.name &&
        !!this.branch.location
      )
    },
  },

  methods: {
    showSnackbar(text, color = 'success') {
      this.snackbar = { show: true, text, color }
    },

    // ═══════════════════════════════════════════════════════════
    // ✅ SCENARIO DECIDER
    // ═══════════════════════════════════════════════════════════
    decideScenario({ subscription, branchCount, branchLimit, isNewUser }) {
      if (isNewUser) return 'new_user'

      const sub = subscription || {}
      const status = sub.status || (sub.active ? 'active' : 'none')

      // No subscription at all
      if (!sub.active && status !== 'trialing') {
        if (sub.expires_at) {
          const expiredDaysAgo = moment().diff(moment(sub.expires_at), 'days')
          if (expiredDaysAgo >= 0) return 'sub_expired'
        }
        return 'new_user'
      }

      // On trial
      if (status === 'trialing' || sub.trial_ends_at) {
        const trialEnd = sub.trial_ends_at || sub.expires_at
        if (trialEnd) {
          const daysLeft = moment(trialEnd).diff(moment(), 'days', true)
          if (daysLeft < 0) return 'trial_expired'
          if (daysLeft <= 7) return 'trial_ending'
        }
      }

      // Active sub but renewal near
      if (sub.active && sub.expires_at) {
        const daysLeft = moment(sub.expires_at).diff(moment(), 'days', true)
        if (daysLeft < 0) return 'sub_expired'
        if (daysLeft <= 7) return 'sub_due'
      }

      // Branch limit hit
      if (sub.active && branchLimit > 0 && branchCount >= branchLimit) {
        return 'branch_limit'
      }

      // Everything OK — no dialog
      return 'active'
    },

    // ═══════════════════════════════════════════════════════════
    // ✅ Opens the dialog after fetching fresh subscription state
    // ═══════════════════════════════════════════════════════════
    async openStatusDialog(isNewUser = false) {
      try {
        const { data } = await api.get('/subscriptions/status', {
          params: { firebase_uid: this.uid },
        })
        this.statusSubscription = data
        this.statusBranchCount =
          data?.branch_count ?? (this.branchCreated ? 1 : 0)
        this.statusBranchLimit =
          data?.limits?.branches ??
          (data?.subscription?.plan === 'pro'
            ? 999
            : data?.subscription?.plan === 'business'
            ? 10
            : 1)
      } catch (e) {
        console.warn('Could not fetch subscription status:', e.message)
        this.statusSubscription = null
        this.statusBranchCount = this.branchCreated ? 1 : 0
        this.statusBranchLimit = 1
      }

      this.statusScenario = this.decideScenario({
        subscription: this.statusSubscription,
        branchCount: this.statusBranchCount,
        branchLimit: this.statusBranchLimit,
        isNewUser,
      })

      if (this.statusScenario !== 'active') {
        this.showStatusDialog = true
      }
    },

    // ═══════════════════════════════════════════════════════════
    // ✅ Dialog actions
    // ═══════════════════════════════════════════════════════════
    handleStatusPrimary(action) {
      this.showStatusDialog = false

      if (action === 'subscribe') {
        this.$router.push({
          path: '/subscription',
          query: { from: 'setup' },
        })
      }
    },

    handleStatusSecondary(action) {
      this.showStatusDialog = false

      if (action === 'subscribe') {
        this.$router.push({
          path: '/subscription',
          query: { from: 'setup' },
        })
      } else if (action === 'branches') {
        this.$router.push('/setupbranch')
      }
    },

    // ═══════════════════════════════════════════════════════════
    // ✅ createBusiness
    // ═══════════════════════════════════════════════════════════
    async createBusiness() {
      if (!this.uid) {
        this.showSnackbar('Please sign in first', 'error')
        this.$router.replace({
          path: '/login',
          query: { redirect: this.$route.fullPath },
        })
        return
      }
      if (this.loading) return

      // Guard: don't create if the existence check hasn't completed
      if (!this.businessChecked) {
        this.showSnackbar('Still checking your account — please wait.', 'warning')
        return
      }

      // Guard: don't create a duplicate if one already exists
      if (this.hasExistingBusiness || this.createdBusinessId) {
        this.showSnackbar('You already have a business set up.', 'info')
        this.step = 2
        return
      }

      if (!this.business.name || !this.business.owner_name || !this.business.phone) {
        this.showSnackbar('Please fill all fields', 'warning')
        return
      }
      if (!/^254\d{9}$/.test(this.business.phone)) {
        this.showSnackbar('Phone must be in format 254712345678', 'warning')
        return
      }

      this.loading = true
      try {
        const { data } = await api.post('/businesses', {
          name: this.business.name,
          owner_name: this.business.owner_name,
          phone: this.business.phone,
          firebase_uid: this.uid,
        })
        this.createdBusinessId = data?.data?.id || data?.id || null
        if (!this.createdBusinessId) {
          throw new Error('Backend did not return a business id')
        }
        this.hasExistingBusiness = true
        this.showSnackbar('Business created!')
        this.step = 2
      } catch (error) {
        console.error('createBusiness failed:', error)
        const msg =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          'Failed to create business'
        this.showSnackbar(msg, 'error')
      } finally {
        this.loading = false
      }
    },

    // ═══════════════════════════════════════════════════════════
    // ✅ createBranch → opens the dynamic dialog
    // ═══════════════════════════════════════════════════════════
    async createBranch() {
      if (!this.uid) {
        this.showSnackbar('Please sign in first', 'error')
        this.$router.replace({
          path: '/login',
          query: { redirect: this.$route.fullPath },
        })
        return
      }
      if (this.loading) return
      if (this.branchCreated) {
        await this.openStatusDialog(true)
        return
      }
      if (!this.createdBusinessId) {
        this.showSnackbar('Business not created yet — go back to step 1', 'error')
        this.step = 1
        return
      }
      if (!this.branch.name || !this.branch.location) {
        this.showSnackbar('Please fill all fields', 'warning')
        return
      }

      this.loading = true
      try {
        await api.post('/branches', {
          business_id: this.createdBusinessId,
          name: this.branch.name,
          location: this.branch.location,
          firebase_uid: this.uid,
        })
        this.branchCreated = true
        this.showSnackbar('Setup complete!')
        await this.openStatusDialog(true)
      } catch (error) {
        console.error('createBranch failed:', error)
        const status = error.response?.status
        const msg =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          'Failed to create branch'

        if (
          status === 402 ||
          status === 403 ||
          /subscription/i.test(msg)
        ) {
          await this.openStatusDialog(false)
          return
        }

        this.showSnackbar(msg, 'error')
      } finally {
        this.loading = false
      }
    },

    // ═══════════════════════════════════════════════════════════
    // ✅ skipSetup → go to the dashboard
    // ═══════════════════════════════════════════════════════════
    async skipSetup() {
      if (this.loading) return

      if (!this.uid) {
        this.$router.replace({
          path: '/login',
          query: { redirect: this.$route.fullPath },
        })
        return
      }

      this.showStatusDialog = false
      this.$router.push('/dashboard')
    },

    // ═══════════════════════════════════════════════════════════
    // ✅ checkExistingBusiness — authoritative business lookup
    //    Uses business_id ?? business.id, stricter null check,
    //    advances to step 2 if a business already exists, and
    //    sets businessChecked so the form can't submit blindly.
    // ═══════════════════════════════════════════════════════════
    async checkExistingBusiness(uid) {
      try {
        const { data } = await api.get(`/users/${uid}/profile`)
        const bizId = data?.business_id ?? data?.business?.id ?? null

        if (bizId != null && bizId !== '') {
          this.createdBusinessId = bizId
          this.hasExistingBusiness = true
          // Already has a business — jump past the business step.
          this.step = 2
          return true
        }

        this.hasExistingBusiness = false
        return false
      } catch (e) {
        if (e.response?.status === 404) {
          this.hasExistingBusiness = false
          return false
        }
        console.warn('Profile check failed:', e.message)
        this.showSnackbar(
          'Could not verify your business — please refresh before creating a new one.',
          'warning'
        )
        // Don't pretend there's no business; leave the flag false so the
        // user is warned, but keep businessChecked true so the form isn't
        // permanently blocked (they can still proceed if they're sure).
        this.hasExistingBusiness = false
        return false
      } finally {
        this.businessChecked = true
      }
    },
  },

  mounted() {
    this.authUnsubscribe = this.$fire.auth.onAuthStateChanged(async (user) => {
      if (!user) {
        this.authReady = true
        this.uid = null
        this.$router.replace({
          path: '/login',
          query: { redirect: this.$route.fullPath },
        })
        return
      }

      this.uid = user.uid
      localStorage.setItem('firebase_uid', user.uid)
      if (user.displayName) localStorage.setItem('user_name', user.displayName)
      if (user.email) localStorage.setItem('user_email', user.email)

      await this.checkExistingBusiness(user.uid)
      this.authReady = true
    })
  },

  beforeDestroy() {
    if (this.authUnsubscribe) {
      this.authUnsubscribe()
      this.authUnsubscribe = null
    }
  },
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  background: #0a0a0f;
  position: relative;
  overflow: hidden;
}

/* Ambient Background */
.ambient-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
}

.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.35;
  animation: float 20s infinite ease-in-out;
}
.orb-red {
  width: 600px;
  height: 600px;
  background: radial-gradient(circle, #d32f2f 0%, transparent 70%);
  top: -10%;
  right: -10%;
}
.orb-orange {
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, #ff6f00 0%, transparent 70%);
  bottom: -10%;
  left: -10%;
  animation-delay: -7s;
}
.orb-pink {
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, #c2185b 0%, transparent 70%);
  top: 40%;
  left: 30%;
  animation-delay: -14s;
  opacity: 0.2;
}
.noise-overlay {
  position: absolute;
  inset: 0;
  opacity: 0.03;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E");
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(30px, -50px) scale(1.1); }
  66% { transform: translate(-20px, 20px) scale(0.9); }
}

/* Glass Card */
.glass-card {
  background: rgba(20, 20, 30, 0.6) !important;
  backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5),
              0 0 0 1px rgba(255, 255, 255, 0.02) inset;
}

/* Logo */
.logo-glow { position: relative; }
.logo-glow::before {
  content: '';
  position: absolute;
  inset: -8px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(211, 47, 47, 0.4) 0%, transparent 70%);
  animation: pulse-glow 3s infinite ease-in-out;
}
@keyframes pulse-glow {
  0%, 100% { transform: scale(1); opacity: 0.6; }
  50% { transform: scale(1.2); opacity: 0.3; }
}
.logo-reveal { animation: fade-up 0.8s ease-out; }
@keyframes fade-up {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Progress Track */
.progress-track {
  position: relative;
  width: 200px;
  height: 4px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.progress-fill {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background: linear-gradient(90deg, #d32f2f, #ff5252);
  border-radius: 2px;
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}
.progress-step {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  border: 2px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  position: relative;
  z-index: 2;
  transition: all 0.4s ease;
}
.progress-step.active {
  background: linear-gradient(135deg, #d32f2f, #b71c1c);
  border-color: rgba(211, 47, 47, 0.5);
  color: white;
  box-shadow: 0 0 15px rgba(211, 47, 47, 0.4);
}

/* Modern Inputs */
.modern-input >>> .v-input__slot {
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  transition: all 0.3s ease;
}
.modern-input >>> .v-input__slot:hover {
  border-color: rgba(255, 255, 255, 0.15) !important;
  background: rgba(255, 255, 255, 0.05) !important;
}
.modern-input.v-input--is-focused >>> .v-input__slot {
  border-color: rgba(211, 47, 47, 0.6) !important;
  background: rgba(255, 255, 255, 0.05) !important;
  box-shadow: 0 0 0 3px rgba(211, 47, 47, 0.1);
}
.modern-input >>> .v-label {
  color: rgba(255, 255, 255, 0.4) !important;
}
.modern-input >>> .v-icon {
  color: rgba(255, 255, 255, 0.3) !important;
}
.modern-input.v-input--is-focused >>> .v-icon {
  color: rgba(211, 47, 47, 0.8) !important;
}

/* Button */
.hover-lift { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
.hover-lift:hover:not(.v-btn--disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(211, 47, 47, 0.4) !important;
}

/* Skip button — make it clearly visible on the dark background */
.skip-btn {
  border-color: rgba(255, 255, 255, 0.25) !important;
  color: rgba(255, 255, 255, 0.75) !important;
  transition: all 0.25s ease;
}
.skip-btn:hover:not(.v-btn--disabled) {
  border-color: rgba(255, 255, 255, 0.5) !important;
  color: #fff !important;
  background: rgba(255, 255, 255, 0.06) !important;
}

/* Utilities */
.z-10 { position: relative; z-index: 10; }
.tracking-tight { letter-spacing: -0.02em; }
.rounded-3xl { border-radius: 24px !important; }
.rounded-xl { border-radius: 16px !important; }
</style>
import moment from 'moment'

/**
 * Decides which dialog scenario to show based on subscription + branch state.
 *
 * @param {Object} opts
 * @param {Object} opts.subscription - payload from /subscriptions/status
 * @param {Number} opts.branchCount - number of branches the user has
 * @param {Number} opts.branchLimit - max branches allowed on their plan
 * @param {Boolean} opts.isNewUser - true if this is the first visit post-setup
 * @returns {String|null} scenario key or null (no dialog needed)
 */
export function decideScenario({
  subscription,
  branchCount,
  branchLimit,
  isNewUser = false,
}) {
  // 1. Brand-new user right after setup → welcome
  if (isNewUser) return 'new_user'

  const sub = subscription || {}
  const status = sub.status || (sub.active ? 'active' : 'none')

  // 2. No subscription at all
  if (!sub.active && status !== 'trialing') {
    // Did they ever have one?
    if (sub.expires_at) {
      const expiredDaysAgo = moment().diff(moment(sub.expires_at), 'days')
      if (expiredDaysAgo >= 0) return 'sub_expired'
    }
    return 'new_user'
  }

  // 3. On trial
  if (status === 'trialing' || sub.trial_ends_at) {
    const trialEnd = sub.trial_ends_at || sub.expires_at
    if (trialEnd) {
      const daysLeft = moment(trialEnd).diff(moment(), 'days', true)
      if (daysLeft < 0) return 'trial_expired'
      if (daysLeft <= 7) return 'trial_ending'
    }
  }

  // 4. Active sub but renewal is near
  if (sub.active && sub.expires_at) {
    const daysLeft = moment(sub.expires_at).diff(moment(), 'days', true)
    if (daysLeft < 0) return 'sub_expired'
    if (daysLeft <= 7) return 'sub_due'
  }

  // 5. Active sub but branch limit reached
  if (sub.active && branchLimit > 0 && branchCount >= branchLimit) {
    return 'branch_limit'
  }

  // 6. Everything's fine — no dialog needed
  return null
}
// Key formats that never belong in public files or on GitHub. Shared by the publish
// check (hosting) and the upload check (GitHub).

export const SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  // Stripe and Paystack secret and restricted keys, and Stripe webhook secrets.
  /\bsk_(?:live|test)_[0-9A-Za-z]{16,}/,
  /\brk_(?:live|test)_[0-9A-Za-z]{16,}/,
  /\bwhsec_[0-9A-Za-z]{16,}/,
  /\bgh[pousr]_[0-9A-Za-z]{30,}/,
  /\bgithub_pat_[0-9A-Za-z_]{40,}/,
  /\bnapi_[0-9a-z]{20,}/,
  /postgres(ql)?:\/\/[^:\s/]+:[^@\s]+@/,
  // Cloud and AI provider keys that would never belong in a public file.
  /\baws_secret_access_key\s*=/i,
  /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/,
  /\bsk-ant-[0-9A-Za-z_-]{20,}/,
  /\bsk-(?:proj-)?[0-9A-Za-z_-]{32,}/,
  /\bxox[abprs]-[0-9A-Za-z-]{10,}/,
  // Resend API keys and Sentry auth tokens.
  /\bre_[0-9A-Za-z]{6,}_[0-9A-Za-z]{16,}/,
  /\bsntry[su]_[0-9A-Za-z+/=_-]{20,}/,
  // Notion integration tokens (new and older formats).
  /\bntn_[0-9A-Za-z]{30,}/,
  // PostHog personal API keys (project keys, phc_, are public and fine).
  /\bphx_[0-9A-Za-z]{30,}/,
  /\bsecret_[0-9A-Za-z]{43}\b/,
  /"type"\s*:\s*"service_account"/
]

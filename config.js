/**
 * Consilya Public Release Site Configuration
 * ------------------------------------------
 * Update ONLY this file when you publish a new GitHub Release or add your links.
 * `scripts/package-github-release.ps1` updates version, size, date, and sha256 automatically.
 */
window.CONSILY_CONFIG = {
  version: "1.15.0",
  versionCode: 17,
  releaseDate: "December 17, 2026",
  minAndroid: "Android 7.0+ (API 24)",
  apkFileName: "Consilya-v1.15.0.apk",
  apkSizeLabel: "4.29 MB",
  sha256: "7851529fe4645e549f34d12cf677fca5c7eee316343874ed0da1c79c99af8c38",

  // Public GitHub Releases repo (your main Consilya source repo can remain private)
  githubRepo: "alhusseini-labs/consilya-releases",

  // Optional direct APK override (leave empty to auto-build from githubRepo + version + apkFileName)
  apkDownloadUrlOverride: "",

  // Optional Consilya Pro web checkout (Lemon Squeezy, Paddle, or Gumroad — Egypt-compatible payouts)
  // Paste your checkout link here once created; leave empty until store checkout is live.
  proCheckoutUrl: "",
  // Deployed Cloudflare Worker endpoint (`cloudflare-worker/`) for converting Purchase Keys into
  // device-bound offline CSLY-... keys on `site/activate.html`.
  activationApiUrl: "",
  proPriceLabel: "$9.99",
  proRegularPriceLabel: "$12.99",

  // Optional external links (leave empty string "" to hide a secondary button cleanly)
  feedbackFormUrl: "https://github.com/alhusseini-labs/consilya-releases/issues/new",
  supportUrl: "",      // e.g. "https://ko-fi.com/yourhandle"
  contactEmail: "consilyaapp@gmail.com",    // Global support & refund email (used across Privacy, Terms, and Footer)
};

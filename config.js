/**
 * Consilya Public Release Site Configuration
 * ------------------------------------------
 * Update ONLY this file when you publish a new GitHub Release or add your links.
 * `scripts/package-github-release.ps1` updates version, size, date, and sha256 automatically.
 */
window.CONSILY_CONFIG = {
  version: "1.8.0",
  versionCode: 10,
  releaseDate: "December 8, 2026",
  minAndroid: "Android 7.0+ (API 24)",
  apkFileName: "Consilya-v1.8.0.apk",
  apkSizeLabel: "3.15 MB",
  sha256: "17ee9d3718b3402401f7842c43ffbd0135f9d98a0956e528bae765d21baa0562",

  // Public GitHub Releases repo (your main Consilya source repo can remain private)
  githubRepo: "alhusseini-labs/consilya-releases",

  // Optional direct APK override (leave empty to auto-build from githubRepo + version + apkFileName)
  apkDownloadUrlOverride: "",

  // Optional external links (leave empty string "" to hide a secondary button cleanly)
  feedbackFormUrl: "", // e.g. "https://tally.so/r/your-form-id" or Google Form link
  supportUrl: "",      // e.g. "https://ko-fi.com/yourhandle"
  contactEmail: "",    // e.g. "hello@consilya.app"
};

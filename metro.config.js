// ===== Metro Bundler Configuration for Kaaze Pulse =====
// Required for EAS Build to properly bundle the app

const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

module.exports = config;

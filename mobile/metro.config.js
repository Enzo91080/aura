const { getDefaultConfig } = require('expo/metro-config');

// Standalone Expo project (not a monorepo)
module.exports = getDefaultConfig(__dirname);

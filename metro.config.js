const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Zustand v5 ESM files (esm/*.mjs) use import.meta.env which Metro cannot
// handle. Explicitly set condition names to prefer the react-native / CJS
// path and avoid resolving the `import` ESM condition.
config.resolver.unstable_conditionNames = ['require', 'react-native', 'default'];

module.exports = withNativeWind(config, { input: './global.css' });

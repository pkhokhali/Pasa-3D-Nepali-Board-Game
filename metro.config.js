// metro.config.js
// Extends Expo's default Metro config to include 3D asset file extensions
// so that .glb, .gltf, .obj, and .bin files are bundled correctly.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add 3D model and binary asset extensions
config.resolver.assetExts.push('glb', 'gltf', 'bin', 'obj', 'mtl');

module.exports = config;

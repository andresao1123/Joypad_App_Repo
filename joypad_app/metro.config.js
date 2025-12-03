// Metro configuration for SVG support via react-native-svg-transformer
const { getDefaultConfig } = require("expo/metro-config");

module.exports = (async () => {
  const config = await getDefaultConfig(__dirname);
  const { transformer, resolver, server } = config;
  const serverConfig = server || {};

  return {
    ...config,
    transformer: {
      ...transformer,
      babelTransformerPath: require.resolve("react-native-svg-transformer"),
    },
    resolver: {
      ...resolver,
      assetExts: resolver.assetExts.filter((ext) => ext !== "svg"),
      sourceExts: [...resolver.sourceExts, "svg"],
    },
    server: {
      ...serverConfig,
      host: "0.0.0.0",
    },
  };
})();

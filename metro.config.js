const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');
const { withUniwindConfig } = require('uniwind/metro');
const {
  wrapWithReanimatedMetroConfig,
} = require('react-native-reanimated/metro-config');

const config = getDefaultConfig(__dirname);
const defaultResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    moduleName === '../../primitives/portal/index.js' &&
    context.originModulePath?.includes(
      path.join('node_modules', 'heroui-native', 'lib', 'module', 'providers', 'hero-ui-native'),
    )
  ) {
    return context.resolveRequest(
      context,
      path.join(__dirname, 'node_modules', 'heroui-native', 'lib', 'module', 'primitives', 'portal', 'index.js'),
      platform,
    );
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withUniwindConfig(wrapWithReanimatedMetroConfig(config), {
  cssEntryFile: './global.css',
  dtsFile: './uniwind.d.ts',
});

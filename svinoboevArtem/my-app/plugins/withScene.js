const { withAppDelegate, withInfoPlist } = require('expo/config-plugins');

// iOS 27 роняет приложение без UIScene, а в шаблоне Expo 57 сцен ещё нет.
// Сам делегат сцены в Expo уже есть (ExpoAppSceneDelegate), плагин его только подключает.
// Если Expo начнёт делать это сам, плагин ничего не тронет и его можно удалить.

const CLASS = 'class AppDelegate: ExpoAppDelegate {';

// окно теперь создаёт сцена, поэтому старый запуск из AppDelegate убираю
const OLD_START =
  /\n#if os\(iOS\) \|\| os\(tvOS\)\n\s*window = UIWindow\([\s\S]*?factory\.startReactNative\([\s\S]*?\)\n#endif\n/;

function addScene(source) {
  if (source.includes('ExpoReactNativeFactoryProvider')) return source;
  if (!source.includes(CLASS) || !OLD_START.test(source)) {
    throw new Error('withScene: шаблон AppDelegate.swift изменился, проверь, нужен ли ещё этот плагин');
  }
  return source
    .replace(CLASS, 'class AppDelegate: ExpoAppDelegate, ExpoReactNativeFactoryProvider {')
    .replace(OLD_START, '');
}

module.exports = function withScene(config) {
  config = withInfoPlist(config, (mod) => {
    mod.modResults.UIApplicationSceneManifest ??= {
      UIApplicationSupportsMultipleScenes: false,
      UISceneConfigurations: {
        UIWindowSceneSessionRoleApplication: [
          {
            UISceneConfigurationName: 'Default Configuration',
            UISceneDelegateClassName: 'EXExpoAppSceneDelegate',
          },
        ],
      },
    };
    return mod;
  });

  return withAppDelegate(config, (mod) => {
    mod.modResults.contents = addScene(mod.modResults.contents);
    return mod;
  });
};

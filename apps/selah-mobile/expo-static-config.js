module.exports = {
  expo: {
    name: "Selah",
    slug: "selah-my",
    scheme: "selah",
    version: "1.0.0",
    runtimeVersion: "1.0.0",
    updates: {
      enabled: false,
      checkAutomatically: "NEVER",
      fallbackToCacheTimeout: 0,
    },
    assetBundlePatterns: [
      "assets/music/**/*",
      "assets/nature/**/*",
      "assets/scripture/**/*",
      "assets/content/**/*",
      "assets/audio/scenes/**/*",
      "assets/bible/**/*",
      "assets/images/**/*",
    ],
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    splash: {
      image: "./assets/icon.png",
      resizeMode: "contain",
      backgroundColor: "#08B8D8",
      imageWidth: 180,
    },
    ios: {
      bundleIdentifier: "my.selah.mobile",
      buildNumber: "5",
      supportsTablet: true,
      appleTeamId: "AJ2998VZH6",
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
        UIBackgroundModes: ["audio"],
        NSUserNotificationsUsageDescription:
          "Selah can send optional rest reminders and quiet-time notifications.",
      },
    },
    android: {
      package: "my.selah.mobile",
      versionCode: 1,
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#08B8D8",
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
    },
    web: {
      favicon: "./assets/favicon.png",
    },
    plugins: [
      "expo-router",
      "expo-sqlite",
      "expo-asset",
      [
        "expo-av",
        {
          microphonePermission: false,
        },
      ],
      [
        "expo-video",
        {
          supportsPictureInPicture: false,
          supportsBackgroundPlayback: false,
        },
      ],
      [
        "expo-screen-orientation",
        {
          initialOrientation: "PORTRAIT",
        },
      ],
      "expo-font",
      [
        "expo-notifications",
        {
          color: "#08B8D8",
        },
      ],
      "@react-native-community/datetimepicker",
    ],
    extra: {
      router: {},
      eas: {
        projectId: "ff5d98bc-8fd4-4078-a67d-6f05d93e914e",
      },
    },
    owner: "joshuazeng",
  },
};

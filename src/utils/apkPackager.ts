export interface CapacitorConfigSpec {
  appId: string;
  appName: string;
  webDir: string;
  bundledWebRuntime: boolean;
  android: {
    backgroundColor: string;
    allowMixedContent: boolean;
  };
}

const EXCLUDED_SEGMENTS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.playwright-cli',
  '.aistudio',
  '.cache',
  '.vite',
]);

const EXCLUDED_FILES = new Set([
  '.env',
  '.env.local',
  '.env.production',
  'bun.lock',
]);

export function shouldIncludeInSourceZip(relativePath: string): boolean {
  const normalized = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!normalized) return false;
  const parts = normalized.split('/');
  for (const part of parts) {
    if (EXCLUDED_SEGMENTS.has(part)) return false;
  }
  const fileName = parts[parts.length - 1];
  if (EXCLUDED_FILES.has(fileName)) return false;
  if (fileName.endsWith('.log')) return false;

  const top = parts[0];
  if (
    top === 'src' ||
    top === 'public' ||
    top === 'index.html' ||
    top === 'package.json' ||
    top === 'tsconfig.json' ||
    top === 'vite.config.ts' ||
    top === 'metadata.json' ||
    top === 'server.ts' ||
    top === '.env.example'
  ) {
    return true;
  }
  return false;
}

export function generateCapacitorConfig(
  appName = 'Zoro Motion',
  appId = 'com.zoromotion.editor'
): CapacitorConfigSpec {
  return {
    appId,
    appName,
    webDir: 'dist',
    bundledWebRuntime: false,
    android: {
      backgroundColor: '#09090b',
      allowMixedContent: true,
    },
  };
}

export function generateGithubApkWorkflow(): string {
  return `name: Build Android APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout source
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Setup Java 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17

      - name: Setup Android SDK
        uses: android-actions/setup-android@v3

      - name: Install dependencies & build web bundle
        run: |
          npm install
          npm run build

      - name: Add Capacitor Android & compile Debug APK
        run: |
          npm install @capacitor/core @capacitor/cli @capacitor/android
          npx cap add android
          npx cap sync android
          cd android
          chmod +x gradlew
          ./gradlew assembleDebug

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: zoro-motion-debug-apk
          path: android/app/build/outputs/apk/debug/app-debug.apk
`;
}

export function generateBuildApkReadme(appUrl: string): string {
  const safeUrl = appUrl || 'https://your-deployed-app-url';
  return `# Zoro Motion - Build Real Android APK from Source

This ZIP contains your complete \`src/\`, \`public/\`, \`capacitor.config.json\`, and automated APK build workflow.

## Method 1: Build APK Online Free via GitHub Actions (No PC Android Studio needed)
1. Create a new GitHub repository and upload all extracted files from this ZIP.
2. Open the **Actions** tab in your GitHub repository and run **Build Android APK** (or push to \`main\`).
3. When the workflow finishes (~3 min), download **zoro-motion-debug-apk** (\`app-debug.apk\`) directly to your phone!

## Method 2: Build APK Locally with Capacitor & Android Studio
\`\`\`bash
npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
\`\`\`
Your compiled APK will be output at:
\`android/app/build/outputs/apk/debug/app-debug.apk\`

## Method 3: Instant Android APK via PWABuilder (Using Live PWA URL)
1. Open https://www.pwabuilder.com
2. Paste your live app URL: \`${safeUrl}\`
3. Click **Package for Stores -> Android -> Generate Package** to download a signed \`.apk\`.
`;
}

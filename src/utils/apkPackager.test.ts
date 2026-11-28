import test from 'node:test';
import assert from 'node:assert/strict';
import {
  shouldIncludeInSourceZip,
  generateCapacitorConfig,
  generateGithubApkWorkflow,
  generateBuildApkReadme,
} from './apkPackager';

test('shouldIncludeInSourceZip includes src/public/config and excludes secrets/build dirs', () => {
  assert.equal(shouldIncludeInSourceZip('src/App.tsx'), true);
  assert.equal(shouldIncludeInSourceZip('public/pwa-512x512.png'), true);
  assert.equal(shouldIncludeInSourceZip('package.json'), true);
  assert.equal(shouldIncludeInSourceZip('vite.config.ts'), true);

  assert.equal(shouldIncludeInSourceZip('node_modules/react/index.js'), false);
  assert.equal(shouldIncludeInSourceZip('dist/index.html'), false);
  assert.equal(shouldIncludeInSourceZip('.env'), false);
  assert.equal(shouldIncludeInSourceZip('.env.local'), false);
  assert.equal(shouldIncludeInSourceZip('.playwright-cli/shot.png'), false);
  assert.equal(shouldIncludeInSourceZip('.git/HEAD'), false);
});

test('generateCapacitorConfig produces valid Android Capacitor config', () => {
  const cfg = generateCapacitorConfig('Zoro Motion', 'com.zoromotion.editor');
  assert.equal(cfg.appId, 'com.zoromotion.editor');
  assert.equal(cfg.appName, 'Zoro Motion');
  assert.equal(cfg.webDir, 'dist');
  assert.equal(cfg.android.backgroundColor, '#09090b');
});

test('generateGithubApkWorkflow and README include Gradle assembleDebug and APK artifact path', () => {
  const yml = generateGithubApkWorkflow();
  assert.ok(yml.includes('./gradlew assembleDebug'));
  assert.ok(yml.includes('android/app/build/outputs/apk/debug/app-debug.apk'));

  const readme = generateBuildApkReadme('https://example.run.app');
  assert.ok(readme.includes('https://example.run.app'));
  assert.ok(readme.includes('pwabuilder.com'));
});

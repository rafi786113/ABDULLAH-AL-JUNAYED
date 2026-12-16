const fs = require('fs');
const path = require('path');

let desktopConfig = {};
try {
  desktopConfig = JSON.parse(fs.readFileSync(path.join(__dirname, 'desktop-config.json'), 'utf8'));
} catch {
  desktopConfig = {};
}

function resolveGithubPublishConfig() {
  const fullRepo = (process.env.GITHUB_REPOSITORY || '').trim();
  if (fullRepo.includes('/')) {
    const [owner, repo] = fullRepo.split('/');
    if (owner && repo) {
      return {
        provider: 'github',
        owner,
        repo,
        releaseType: 'release',
      };
    }
  }

  const owner = (process.env.NOOR_GH_OWNER || desktopConfig.githubOwner || '').trim();
  const repo = (process.env.NOOR_GH_REPO || desktopConfig.githubRepo || '').trim();
  if (owner && repo) {
    return {
      provider: 'github',
      owner,
      repo,
      releaseType: 'release',
    };
  }

  return null;
}

const customFeedUrl = (process.env.NOOR_UPDATE_FEED_URL || desktopConfig.updateFeedUrl || '').trim();
const githubPublish = resolveGithubPublishConfig();

const publish = [];
if (customFeedUrl) {
  publish.push({
    provider: 'generic',
    url: customFeedUrl,
  });
} else if (githubPublish) {
  publish.push(githubPublish);
}

module.exports = {
  appId: 'com.noor.islamic.desktop',
  productName: 'Noor',
  copyright: 'Copyright © 2026 Noor',
  asar: true,
  npmRebuild: false,
  directories: {
    output: 'dist',
    buildResources: 'assets',
  },
  files: [
    'main.cjs',
    'preload.cjs',
    'loading.html',
    'offline.html',
    'desktop-config.json',
    'assets/**/*',
    '!dist/**',
  ],
  win: {
    icon: 'assets/icon.ico',
    target: [
      {
        target: 'nsis',
        arch: ['x64'],
      },
      {
        target: 'portable',
        arch: ['x64'],
      },
    ],
    artifactName: 'Noor-${version}-${arch}-${target}.${ext}',
    verifyUpdateCodeSignature: false,
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    perMachine: false,
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    shortcutName: 'Noor',
    uninstallDisplayName: 'Noor',
    installerIcon: 'assets/icon.ico',
    uninstallerIcon: 'assets/icon.ico',
    installerHeaderIcon: 'assets/icon.ico',
    deleteAppDataOnUninstall: false,
    runAfterFinish: true,
    artifactName: 'Noor-Setup-${version}.${ext}',
  },
  portable: {
    artifactName: 'Noor-Portable-${version}.exe',
  },
  ...(publish.length > 0 ? { publish } : {}),
};

import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { MakerDeb } from '@electron-forge/maker-deb';
import { MakerRpm } from '@electron-forge/maker-rpm';
import { VitePlugin } from '@electron-forge/plugin-vite';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { FuseV1Options, FuseVersion } from '@electron/fuses';

// Code signing and notarization only engage when the Apple credentials are in
// the environment, so a plain local `yarn make` still produces an unsigned
// build with no Apple account involved.
const appleId = process.env.APPLE_ID;
const appleIdPassword = process.env.APPLE_APP_SPECIFIC_PASSWORD;
const teamId = process.env.APPLE_TEAM_ID;

// Entitlements are deliberately left to @electron/osx-sign's per-file defaults.
// They differ per binary - the plugin helper needs
// allow-unsigned-executable-memory and disable-library-validation, which the
// main app does not - so pointing every file at one custom entitlements file
// would strip them from the helper. Hardened runtime is on by default, which
// notarization requires. The signing identity is auto-discovered: osx-sign
// picks the "Developer ID Application" certificate out of the keychain.
const macSigning =
  appleId && appleIdPassword && teamId
    ? { osxSign: {}, osxNotarize: { appleId, appleIdPassword, teamId } }
    : {};

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    ...macSigning,
  },
  rebuildConfig: {},
  makers: [
    new MakerSquirrel({}),
    new MakerZIP({}, ['darwin']),
    // Packager names the binary after productName ("Debugtron"), but these
    // makers default to looking for the lowercased package name. /usr/bin
    // still gets a lowercase "debugtron" symlink pointing at it.
    new MakerRpm({ options: { bin: 'Debugtron' } }),
    new MakerDeb({ options: { bin: 'Debugtron' } }),
  ],
  plugins: [
    new VitePlugin({
      // `build` can specify multiple entry builds, which can be Main process, Preload scripts, Worker process, etc.
      // If you are familiar with Vite configuration, it will look really familiar.
      build: [
        {
          // `entry` is just an alias for `build.lib.entry` in the corresponding file of `config`.
          entry: 'src/main.ts',
          config: 'vite.main.config.ts',
          target: 'main',
        },
        {
          entry: 'src/preload.ts',
          config: 'vite.preload.config.ts',
          target: 'preload',
        },
      ],
      renderer: [
        {
          name: 'main_window',
          config: 'vite.renderer.config.ts',
        },
      ],
    }),
    // Fuses are used to enable/disable various Electron functionality
    // at package time, before code signing the application
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
  publishers: [
    {
      name: "@electron-forge/publisher-github",
      config: {
        repository: {
          owner: "blgn94",
          name: "debugtron-custom",
        },
      },
    },
  ],
};

export default config;

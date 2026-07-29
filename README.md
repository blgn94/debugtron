# Debugtron

[![release](https://github.com/blgn94/debugtron-custom/actions/workflows/release.yml/badge.svg)](https://github.com/blgn94/debugtron-custom/actions/workflows/release.yml)
[![lint](https://github.com/blgn94/debugtron-custom/actions/workflows/lint.yml/badge.svg)](https://github.com/blgn94/debugtron-custom/actions/workflows/lint.yml)

Debugtron is a powerful desktop debugging tool for in-production Electron applications. Built with Electron, React, and TypeScript, it provides a comprehensive interface to discover, launch, and debug any Electron app with professional DevTools integration.

![Screenshot](assets/0.png)

> A fork of [pd4d10/debugtron](https://github.com/pd4d10/debugtron) by Rongjian Zhang, MIT licensed.

## ✨ Features

- **🔍 Automatic App Discovery**: Cross-platform detection of installed Electron applications with visual interface
- **🚀 One-Click Debug Sessions**: Launch any Electron app with debugging flags enabled, support multiple simultaneous sessions
- **🛠️ DevTools Integration**: Access Chrome DevTools for both Node.js main process and renderer processes
- **📊 Real-Time Monitoring**: Live stdout/stderr logging with professional terminal interface

## 🎯 Use Cases

- **Development & Testing**: Debug production builds, profile performance, and validate features
- **Production Support**: Investigate deployed app issues and reproduce customer problems
- **Quality Assurance**: Test apps without built-in debugging across different platforms

## 📦 Installation

**[📥 Download from GitHub Releases](https://github.com/blgn94/debugtron-custom/releases)**

| Platform | Architectures | Asset |
| --- | --- | --- |
| macOS | Apple Silicon, Intel | `Debugtron-<version>-darwin-<arch>.zip` |
| Windows | x64, ia32 | `Debugtron-<version>-win32-<arch>-Setup.exe` |
| Linux | x64, arm64 | `Debugtron-<version>-linux-<arch>.deb` / `.rpm` |

### macOS

Unzip and drag `Debugtron.app` into `/Applications`. If macOS reports that the
app is damaged, or that it cannot be checked for malicious software, the build
you downloaded is unsigned — clear the quarantine flag:

```sh
xattr -dr com.apple.quarantine /Applications/Debugtron.app
```

### Windows

Run the `Setup.exe` for your architecture. SmartScreen may warn about an unknown
publisher; choose **More info** → **Run anyway**.

### Linux

```sh
sudo dpkg -i Debugtron-*.deb   # Debian, Ubuntu
sudo rpm -i Debugtron-*.rpm    # Fedora, RHEL
```

Both packages install a lowercase `debugtron` command on your `PATH`.

## 🚀 Quick Start

1. **Launch Debugtron** - Open the application
2. **Select an App** - Choose from automatically discovered Electron applications
3. **Start Debugging** - Click to launch the app with debugging enabled
4. **Open DevTools** - Click "Inspect" buttons to open DevTools for different processes
5. **Monitor Logs** - View real-time application output in the integrated terminal

## 🔧 Development

### Prerequisites

- Node.js 22 (see [`.nvmrc`](.nvmrc); the build fails on newer majors)
- Yarn 1.22

### Setup

```sh
git clone https://github.com/blgn94/debugtron-custom.git
cd debugtron-custom
yarn install
```

### Scripts

| Command | Purpose |
| --- | --- |
| `yarn start` | Run the app in development with hot reload |
| `yarn package` | Package the app for the current platform, no installer |
| `yarn make` | Build the installers for the current platform into `out/make` |
| `yarn lint` | Run ESLint |
| `yarn type-check` | Run `tsc --noEmit` |

Add `--arch=<x64|arm64|ia32>` to `package` and `make` to target a specific
architecture.

### Project Structure

```
src/
├── main.ts                    # Main process entry point
├── preload.ts                 # Secure IPC preload script
├── main/
│   ├── actions.ts             # Redux thunk actions
│   ├── store.ts               # Main process store
│   └── targets/
│       ├── registry.ts        # Debug target registry
│       ├── local/             # Locally installed apps
│       │   ├── adapter.ts
│       │   └── platforms/     # Per-OS discovery (macos, win, linux)
│       └── remote/adb.ts      # Remote targets over adb
├── renderer/                  # React frontend
│   ├── app.tsx                # Root component
│   ├── session.tsx            # Debug session interface
│   ├── device-sidebar.tsx     # Target/device selection
│   ├── device-panel.tsx
│   └── xterm.tsx              # Integrated terminal
└── reducers/                  # Redux state (target, session)
```

## 🏷️ Releasing

Pushing a `v*` tag runs [`release.yml`](.github/workflows/release.yml), which
builds all six platform/architecture combinations, then publishes a single
GitHub Release with every installer attached. Tags containing a hyphen are
marked as prereleases automatically.

```sh
npm version 1.2.3 --no-git-tag-version
git commit -am "release: v1.2.3"
git push origin main
git tag v1.2.3 && git push origin v1.2.3
```

### macOS code signing

The macOS legs sign and notarize when these repository secrets are present, and
fall back to unsigned builds when they are not, so forks still build:

| Secret | Value |
| --- | --- |
| `MACOS_CERTIFICATE` | Base64 of the Developer ID Application `.p12` |
| `MACOS_CERTIFICATE_PWD` | Password used to export that `.p12` |
| `APPLE_ID` | Apple ID belonging to the signing team |
| `APPLE_APP_SPECIFIC_PASSWORD` | App-specific password from appleid.apple.com |
| `APPLE_TEAM_ID` | Apple Developer team ID |

The workflow verifies its own output with `codesign --verify`,
`xcrun stapler validate`, and `spctl --assess`, so a build that would fail
Gatekeeper fails the job instead of reaching users.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues, feature requests, or pull requests.

### Development Guidelines

- Use TypeScript with strict mode
- Follow the existing code style and patterns
- Write clear commit messages
- Test on multiple platforms when possible

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

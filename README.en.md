# Snowbreak Desktop Companion

[简体中文](README.md) · [Download v0.5.2](https://github.com/SigismundM30/Snowbreak-companion/releases/tag/v0.5.2) · [Report a problem](https://github.com/SigismundM30/Snowbreak-companion/issues)

An unofficial desktop pet for *Snowbreak: Containment Zone*, built on [Coopanion 0.2.31](https://github.com/Pal-AI-Lab/Coopanion).

![English character settings and action previews](docs/en.png)

**Windows x64 · English / 简体中文 · Free fan project**

Give Fenny a slice of cake, preview an outfit’s idle animations, or try a screen reaction with a built-in demo. You can do all three without an API key. The roster has 22 chibi characters in 43 outfits, plus two companions on comms. Each outfit has four unique idle actions, alongside 24 shared actions.

## Install in English

Choose **[SnowPet-v0.5.2-English-update-win-x64.zip](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.2/SnowPet-v0.5.2-English-update-win-x64.zip)**. The other update on this release is Chinese-only.

**Already on v0.5.1 or v0.5.2?** Quit Coopanion from the system tray, back up your folder and go straight to step 2.

1. **New users** need all five parts of the [v0.5.1 Windows base](https://github.com/SigismundM30/Snowbreak-companion/releases/tag/v0.5.1) — [.001](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.001) · [.002](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.002) · [.003](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.003) · [.004](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.004) · [.005](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.005). Save them together with their original names. Open **.001** with [7-Zip](https://www.7-zip.org/) and extract to a writable folder. Allow at least 20 GB for the downloads and extracted files. Keep the Chinese folder names.
2. [Download the v0.5.2 English update](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.2/SnowPet-v0.5.2-English-update-win-x64.zip) and extract it separately. Copy **everything inside** the `Update` folder into `尘白桌宠`, beside `启动桌宠.exe`. Merge folders and replace matching files. Leave `Coopanion/data` in place. This includes all original v0.5.2 changes. Do not install the Chinese patch on top.
3. Run **Start SnowPet.exe** and choose **English**. The app remembers your choice. To switch later, right-click the Coopanion tray icon and choose **Language / 语言…**. Changing languages restarts the app.

The update needs the base files. The source archives are for developers. Windows needs .NET Framework 4.8. If extraction fails, check all five filenames and compare each download against the SHA256SUMS file on its own release page.

## Try it

- Open **Snowbreak → Switch character**. Changing outfits keeps that character’s chat history. Under **Treats**, try cake or coffee. Under **Preview actions**, pick an animation.
- Open **Live Companion → Try a demo** to use sample images. Real observation starts only when enabled. Minimizing settings keeps it running. Close settings or press **Ctrl + Shift + F9** to stop local observation.
- The local viewer processes visible content on your device. Covering windows may be visible too. Stop before opening sensitive information. External chat and the separate screen feedback tool (`看屏反馈.exe`) may send messages or approved screenshots to your provider and incur fees. Stop that tool separately.
- Keep `Coopanion/data` private. It can contain credentials and chat logs. Existing conversations, custom names and imported content stay in their original language. Some outfit names are fan translations. Model replies depend on your provider.

## Source and credits

The version in the window header identifies the upstream Coopanion build. SnowPet uses its own release numbers. See [build instructions](docs/构建指南.md) (Chinese), [license](LICENSE) and [third-party credits](docs/第三方说明.md). Credit goes to Coopanion, Cortico, ShimejiSnow, SO1, dsh-pet and Node API for .NET. Game characters and artwork belong to their respective rights holders.

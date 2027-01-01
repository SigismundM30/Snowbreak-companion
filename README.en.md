# Snowbreak Desktop Companion

[简体中文](README.md) · [Download the full app](https://github.com/SigismundM30/Snowbreak-companion/releases/tag/v0.5.1) · [Report an issue](https://github.com/SigismundM30/Snowbreak-companion/issues)

Bring a *Snowbreak: Containment Zone* character to your Windows desktop. Change outfits, try a head pat, or give Fenny a slice of cake. The built-in interactions and local screen reactions work without an API key. This is a free, unofficial fan project built on [Coopanion](https://github.com/Pal-AI-Lab/Coopanion).

**English and Simplified Chinese are built into v0.5.1.** You only need the full app to get started.

## Download and install

Windows x64 · .NET Framework 4.8 · About 8.1 GiB to download · Allow 20 GB of free space

**Download all five parts** — [.001](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.001) · [.002](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.002) · [.003](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.003) · [.004](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.004) · [.005](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.005)

1. Save the five files together. Leave the names and numbered extensions unchanged. If you have an older download, replace .005 with the current part. The source archives are for developers.
2. Open **.001** in [7-Zip](https://www.7-zip.org/) and extract it to a folder you can write to. The other four parts are read automatically. Keep the Chinese folder names intact.
3. Open the extracted folder named **尘白桌宠** and double-click **Start SnowPet.exe**. Select **English**. The Chinese launcher opens the same app.
4. To switch languages later, right-click **Coopanion** beside the taskbar clock and choose **Language / 语言…**. Save your work first. The app restarts and remembers your selection.

<details><summary>Check the download with PowerShell</summary>

Download SHA256SUMS.txt from the [full release](https://github.com/SigismundM30/Snowbreak-companion/releases/tag/v0.5.1). In the folder with the five parts, run

~~~powershell
Get-FileHash -Algorithm SHA256 -Path '.\SnowPet-v0.5.1-win-x64.zip.*' |
    Sort-Object Path |
    Format-List Path, Hash
~~~

Compare each result to the matching filename in SHA256SUMS.txt. Download any mismatched part again.

</details>

## 1. Find your companion

The five-step guide opens on first launch. Use the arrow keys to move through it or press Escape to close it. To replay it, right-click the tray icon and choose **Quick start**, or select **Getting Started** on the Snowbreak settings page. If the tray icon is hidden, expand the arrow beside the clock.

![First launch and the tray menu](docs/first-run/en-1.png)

## 2. Pick a character or outfit

The name buttons in the guide only change its preview. To make a real change, choose **Switch character**. Search by name or outfit, then select a card. Each character has a separate profile. Changing outfits keeps that character’s chat history. Characters shown under Comms appear as terminals.

![Choosing a character](docs/first-run/en-2.png)

![Character and outfit picker](docs/runtime/en-picker.png)

## 3. Try an interaction

Tap a character’s head, cheek or hand. Drag the character to a new spot. Double-click the launcher again to open settings, then select **Snowbreak**. Choose **Treats** to offer food or **Preview actions** to play an animation. Reduced motion limits automatic animations.

![Head pats and other interactions](docs/first-run/en-3.png)

![Interaction settings](docs/runtime/en-fun.png)

![Treats and action previews](docs/en.png)

## 4. Set up chat if you want it

Skip this step to use the built-in reactions. For free-form chat, open **Connect a model / API** from the tray and follow your provider’s setup instructions. Never paste a key into chat. If set, the DEEPSEEK_API_KEY environment variable takes priority. External providers may receive messages and charge for usage. Generated answers depend on the model. Existing conversations, custom names and imported text keep their original language. Some outfit names are fan translations.

![Optional chat configuration](docs/first-run/en-4.png)

## 5. Try screen reactions

Start with **Live Companion → Try a demo**. It uses built-in images and does not read your desktop. To use a real window, check what is visible before starting. Choose whether to follow the foreground window or lock onto the next window you select. A locked target pauses when you switch away.

![Demo and local screen reactions](docs/first-run/en-5.png)

![Demo scenarios](docs/runtime/en-demos.png)

| If you want to… | Try this |
| --- | --- |
| React to a game or a document | Start in automatic mode, then choose the game or office mode if needed. |
| Reduce memory use | Try the 2B model or Lightweight mode. The latter recognizes fewer events. |
| Stop local observation | Close settings or press **Ctrl + Shift + F9**. Minimizing settings keeps observation running. |
| Use an external vision provider | Open **Screen feedback** from the tray. Approved screenshots can go to your provider. Stop scheduled requests in that panel separately. |

Local observation processes visible content on your device. Other windows can cover the target and appear in the image. Stop observation before entering passwords, making payments or opening private documents.

## Optional v0.5.2 update

[Download the shared content update](https://github.com/SigismundM30/Snowbreak-companion/releases/tag/v0.5.2) for five more chibis, eleven looks and improved turns. This brings the total to 22 chibis, 43 outfits and two characters on comms.

Quit Coopanion from the tray and back up the app folder. Extract the update separately. Copy **everything inside Update** into the folder containing **Start SnowPet.exe** or **启动桌宠.exe**. Merge folders and replace matching files. Your language is preserved. Earlier Chinese-only installations can use the same update to enable language selection.

## Troubleshooting

- **Missing launcher** — Check that all five files are together and that you extracted .001 instead of a source archive.
- **No character visible** — Use the tray menu to show the companion. Check click-through mode if clicks pass through the character.
- **No screen reaction** — Try the demo. Check the observation setting, selected window and interval. Unchanged screens may produce no comment.
- **Backing up** — Quit first. Keep Coopanion/data private. It can contain chat history, profiles and credentials. Never upload this folder with an issue report.

## Credits

The window header displays the underlying Coopanion version. This project has its own release numbers. See the [license](LICENSE) and [third-party credits](docs/第三方说明.md). Game characters and artwork belong to their respective rights holders.

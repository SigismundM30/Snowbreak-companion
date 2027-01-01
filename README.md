# 尘白桌宠 · Snowbreak Desktop Companion

**[English guide](README.en.md) · [Download for Windows](https://github.com/SigismundM30/Snowbreak-companion/releases/tag/v0.6.0) · 简体中文**

**在桌面上给里芙换身衣服，给芬妮送块蛋糕，或者让她看看你刚做好的图表。**

这是一个免费开源的《尘白禁区》非官方同人桌宠，基于 [Coopanion 0.2.31](https://github.com/Pal-AI-Lab/Coopanion) 修改。支持 Windows x64。换装、投喂、动作和本地实时陪伴都不需要 API 密钥。

[下载与安装](#下载与安装) · [体验实时陪伴](#体验实时陪伴) · [图文教程](docs/guide/README.md) · [使用指南](docs/使用指南.md) · [构建源码](docs/构建指南.md) · [参与开发](CONTRIBUTING.md) · [许可与来源](docs/第三方说明.md)

## v0.6.0 中英双语版

[下载累计更新包](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.6.0/SnowPet-v0.6.0-update-win-x64.zip) · [双语发布页](https://github.com/SigismundM30/Snowbreak-companion/releases/tag/v0.6.0) · [变更记录](CHANGELOG.md)

首次启动选择简体中文或 English。右键托盘图标点「Language / 语言…」可随时切换并重启。自定义名称和已有对话保留原文。

![中文版角色与动作设置](docs/zh.png)

晴、克罗瑞娜、薇蒂雅、妮塔和胧嫣现在可以用人形在桌面活动。更新包含 11 套新造型，改善了掉头时的身体朝向、脸型、长发和头饰跟随，也调整了聊天与读屏时的称呼。

## 这一版有什么

**v0.5.1 把实时陪伴放进了 Coopanion。** 右键桌宠、右键托盘图标，或在设置侧栏选择「实时陪伴」，都能进入同一个页面。你可以先点「模拟体验」看看效果，再决定是否开启真实读屏。

| 想做什么 | 试试这里 |
| --- | --- |
| 换装或换人 | 在「我的角色」里选择衣装。22 位人形角色共 43 套衣装，另有 2 位通讯终端角色。同一角色换装会沿用自己的档案 |
| 看看她在忙什么 | 在「动作预览」点播散步、小跑和待机动作。每套人形衣装都有 4 段专属待机，共 172 段，另有 24 种通用待机 |
| 陪她吃点东西 | 从「点心盒」选烤肉、蔬菜、饺子、蛋糕或咖啡，看看她的反应 |
| 安静工作或打游戏 | 在「日常陪伴」切换办公陪伴或安静陪玩。可以记住桌面位置、临时让开，再回到原位 |
| 让她跟着前台画面接话 | 打开「实时陪伴」，选自动、游戏或办公模式。也可以只锁定一个窗口，切走后暂停 |

## 下载与安装

运行环境为 **Windows 64 位系统和 .NET Framework 4.8**。普通使用不需要配置开发环境。

**已有 v0.5.1 或 v0.5.2** 请从托盘退出桌宠，备份原目录，直接从第 2 步开始。

1. 新用户先下载 [v0.5.1 完整版](https://github.com/SigismundM30/Snowbreak-companion/releases/tag/v0.5.1) 的五个分卷 [.001](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.001) · [.002](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.002) · [.003](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.003) · [.004](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.004) · [.005](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.5.1/SnowPet-v0.5.1-win-x64.zip.005)。保留文件名，放在一起，用 [7-Zip](https://www.7-zip.org/) 打开第一卷 .001 并解压到可写目录。建议预留 20 GB 以上空间。
2. [下载 v0.6.0 累计更新包](https://github.com/SigismundM30/Snowbreak-companion/releases/download/v0.6.0/SnowPet-v0.6.0-update-win-x64.zip)，单独解压，把 **Update 文件夹里面的全部内容** 复制到「尘白桌宠」内，与「启动桌宠.exe」同级。合并目录并替换同名文件，保留 Coopanion/data。无需另装 v0.5.2。
3. 双击 **启动桌宠.exe**，选择 **简体中文**。以后右键托盘图标，点 **Language / 语言…** 即可切换并重启。两个启动器打开的是同一套程序和档案。

**桌宠找不到了？** 在任务栏通知区域展开隐藏图标，右键 **Coopanion**，检查桌宠是否已显示。若角色看得到却点不到，请检查鼠标穿透。

## 体验实时陪伴

1. 右键桌宠，点 **实时陪伴**。在「模拟体验」点 **PPT 图表**、**Word 段落** 或 **平台跳跃**，观察角色气泡。模拟体验只使用内置示例。轻量模式推荐先试「切换装备」。
2. 想使用真实画面时，先确认前台窗口内容适合采集。选「跟随前台」或「只看一个窗口」，再点 **开启实时陪伴**。使用单窗口模式时，切到想让她陪看的程序。
3. **最小化设置会继续陪伴，关闭设置窗口会停止。** 也可点「停止陪伴」、用托盘停止或按 **Ctrl + Shift + F9**。

默认优先 8B。显存紧张时可选 2B 或轻量。普通点评默认间隔 15 秒，已有设置会保留。画面不变时她可能保持安静，重要事件可能提前触发。识别结果有时会出错。

## 隐私和费用

| 功能 | 运行方式 |
| --- | --- |
| 桌面互动 | 可直接使用内置动作与短句 |
| 内置实时陪伴 | 显式开启后在本机处理当前可见画面。切换前台应用时会重置观察状态。遮挡目标的其他窗口也可能出现在截图中 |
| 外部聊天与 `看屏反馈.exe` | 单独配置模型服务。授权后聊天内容或截图可能发送给服务商，并产生相应费用 |

涉及密码、支付或私人资料时，请先停用相关观察功能。**本地停止快捷键不控制外部看屏。** `Coopanion\data` 可能含配置、聊天记录和密钥，请勿公开分享或附在 Issue 中。

## 想自己改代码

| 入口 | 代码 |
| --- | --- |
| 启动器、启动画面 | [Launch.cs](开发/Launch.cs) 和 [Welcome.cs](开发/Welcome.cs) |
| 衣装与动作 | [开发/src](开发/src/) 和 [形象包构建脚本](开发/build.cjs) |
| 实时陪伴 | [设置页](运行版源码/build/console/snow-live.js) → [应用宿主](运行版源码/app/snow-live/embedded-main.cjs) → [本机识别库](native/) |
| 应用集成与角色右键菜单 | [运行版源码](运行版源码/) 和 [桌宠扩展](运行版源码/node_modules/cortico-world-desktop-pet/) |

[构建指南](docs/构建指南.md)包含独立编译本机识别库、重建启动器和在完整包副本中更新应用的步骤。原始游戏素材、模型权重和预编译程序均不随代码仓库分发。

## 许可与致谢

基于 Coopanion 的代码沿用 **AGPL-3.0-or-later**。根目录 [LICENSE](LICENSE) 保留上游许可与 Steamworks 附加许可。其他组件遵循各自许可。请阅读[变更记录](CHANGELOG.md)及[第三方声明](docs/第三方说明.md)。

感谢 [Coopanion](https://github.com/Pal-AI-Lab/Coopanion)、[Cortico](https://github.com/Pal-AI-Lab/Cortico)、ShimejiSnow、[SO1 互动扩展](https://github.com/so1lab/dsh-pet-so1-interactions)、[dsh-pet](https://github.com/PC2005-cloud/dsh-pet) 和 [Node API for .NET](https://github.com/microsoft/node-api-dotnet) 的开发者。

本作与《尘白禁区》官方无隶属关系。角色、名称、图像、模型及其他第三方内容的权利归各自权利人。项目代码的开源许可不覆盖这些独立素材。

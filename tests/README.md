# 换装时的菜单回归测试

在仓库根目录运行，依赖 Node.js 24、开发依赖中的 playwright-core 以及本机已安装的 Chromium、Edge 或 Chrome。Windows 上优先查找系统安装的 Edge 或 Chrome。若安装位置不同，可将环境变量 `SNOW_TEST_BROWSER` 设为浏览器可执行文件的完整路径。

```powershell
npm.cmd --prefix .\开发 ci --ignore-scripts --no-audit --no-fund
node .\tests\check-outfit-menu.cjs
```

首次安装依赖需要访问 npm。测试本身在离线、无界面的临时浏览器中运行，不会启动桌宠或实际读屏。使用本地模拟的角色、通信和形象模块，目录中无需游戏原画、模型或个人配置。已有依赖时只需运行第二条命令。

两组测试分别加载 `运行版源码/build/console/snow-page.js` 与 `运行版源码/node_modules/cortico-world-desktop-pet/web/`。如果修改了开发源码，请先同步生成的运行版文件。

- 点心和动作。正常回执应显示。发送后换人、换人后再切回来、旧操作延迟失败时，提示都应属于当前角色。
- 右键菜单。点心盒打开时换装应关闭旧菜单并解除静止。按 Esc 能正常关闭，切换角色时旧的拒收提示会消失。实时陪伴按钮仅请求打开设置。

两行 PASS 和退出码 0 表示通过。角色仅有合成的点击区域，没有动画。此测试不检查真实素材、真实窗口切换或读屏效果。

## 实时陪伴的游戏提示检查

在安装了 .NET Framework 和 Windows SDK 的 Windows x64 电脑上，从仓库根目录运行下面的命令。Windows.winmd 不在脚本默认位置时，可预先通过 SNOW_WINMD 指定路径。

~~~powershell
.\native\build.ps1 -RunHudTests
~~~

脚本把测试程序编译到仓库的 work 文件夹。35 个用例使用合成图、固定事件标签和模拟时间。不启动游戏，不访问桌面，不加载视觉模型。覆盖角落遮挡、常规隐私检查、经验值与击杀的跨帧确认、观战过滤、助攻、双持、去重及切换窗口清理。还会用 24 个模拟角色检查助攻、图表、游戏及办公点评、连续事件去重、称呼替换和换枪、连杀的事实保留。用户录像和逐帧数据不随仓库分发。

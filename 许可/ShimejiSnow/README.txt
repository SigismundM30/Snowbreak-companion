Shimeji Snow v1.0.0 — Windows x64

启动：完整解压后，双击本目录的 ShimejiSnow.exe，在角色选择器中确认角色。
已内置 Java 运行时，无需额外安装 Java。请保留 app、runtime、mods 与 EXE 的相对位置。
不要直接在压缩包中运行，也不要只复制 EXE。

使用：右键角色或托盘图标可打开设置、喂食、添加角色或退出。
快捷键：Ctrl+Alt+S 呼唤，Ctrl+Alt+G 集合，Ctrl+Alt+P 暂停/恢复，
        Ctrl+Alt+O 设置，Ctrl+Alt+F 喂食。

用户数据：默认设置和好感度保存在 %APPDATA%\ShimejiSnow\。
升级前正常退出旧版，将新版解压到新目录，保留上述用户数据目录。
如使用 -Dsnow.home，自定义目录中的 conf/ 状态需自行保留。
Mod、插件数据、快捷键与窗口规则等自定义文件请单独备份并按需迁入。

语言：简体中文、English、日本語、한국어。
简体中文以外的多语言文本均使用大语言模型进行 AI 翻译，
对译文的准确性与严谨性不作保证。

Mod：放在本目录的 mods/，下次启动生效。使用指南在 mods/，示例在 app/examples/。
仅安装可信来源的代码插件。

许可：Snow 自有代码为 BSD 3-Clause；上游、依赖和角色素材使用各自适用许可。
完整声明位于 app/LICENSE、app/licence.txt 和 app/originallicence.txt。

启动异常：查看 %TEMP%\ShimejiSnow_launch.log。
异常退出后可能出现安全模式提示；请先确认是否有另一个实例或等待确认的窗口。

资源更新：Chenxing 新版 37 张动作帧（源码提交 a480c11）。

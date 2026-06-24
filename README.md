# 循影：哪吒闹海｜工程替换素材总表

本工程为 H5 互动叙事项目。替换素材时，建议**保持路径、文件名与格式不变**，直接覆盖同名文件；这样通常不需要修改 `index.html`、`css/style.css`、`js/game.js` 等工程逻辑文件。

## 运行方式

本版本已按“扫码游玩 / H5 发布版”进一步优化：推荐将整个目录部署到 HTTPS 静态托管平台，再把 `index.html` 的线上地址生成二维码。

本地测试时，建议使用 VS Code Live Server、Python 静态服务器或任意本地静态服务器打开；直接双击 `index.html` 也可以预览，但 Service Worker 缓存与部分移动端音视频行为只有在 `http://` / `https://` 环境下更接近正式部署。

## 替换规则

1. 替换图片、视频、音频时，优先保持原文件名、原目录、原扩展名。扫码发布版中，大图已统一压缩为 `.webp`，替换时建议继续使用 WebP。
2. 横版场景图建议保持 16:9，当前多数场景图源比例为 `1672×941`，发布版以 WebP 形式加载。
3. 卡牌图建议继续使用竖版比例图片；若要保持较小体积，建议导出为 WebP。
4. 六轮选择 UI 的底图、边框素材位于 `assets/ui/`，对应样式入口在 `css/choice-ui-editable.css`。
5. 若需要调整剧情文字、轮次标题、Boss 名称、结局文案、素材引用路径，可编辑 `js/data.js`。


---

## 扫码游玩发布版优化说明

本版本针对手机扫码游玩做了以下优化：

1. 取消强制浏览器布局宽高，改为以 `1920×1080` 设计画布等比缩放到当前屏幕。
2. 增加竖屏提示层：手机竖屏打开时提示横屏体验，横屏后自动恢复游戏界面。
3. 增加“开始游玩”入口：首屏资源加载完成后，需要点击开始，以提升移动端音频播放兼容性。
4. 加载策略改为“首屏优先”：只阻塞加载开场首屏素材，其余剧情、战斗与结局图片在开始后后台预加载。
5. 大图资源从 PNG 压缩为 WebP，音频重新压缩为 96kbps MP3，开场视频重新压缩为 720p H.264 MP4。
6. 增加 `manifest.webmanifest` 与 `sw.js`：部署到 HTTPS 后可缓存核心文件，二次打开更快。
7. 视频标签已启用 `playsinline`、`webkit-playsinline`、`poster`，视频阶段不额外播放 BGM，使用 `assets/video/intro.mp4` 自带音轨。

正式部署建议见 `README_QR_DEPLOY.md`。

---

## 一、开场图片

| 用途 | 路径 | 当前尺寸 | 说明 |
|---|---|---:|---|
| 开场画面 1 | `assets/bg/intro/intro-1.webp` | 1672×941 | 开场图片轮播第 1 张 |
| 开场画面 2 | `assets/bg/intro/intro-2.webp` | 1672×941 | 开场图片轮播第 2 张 |
| 开场画面 3 | `assets/bg/intro/intro-3.webp` | 1672×941 | 开场图片轮播第 3 张 |

配置入口：`js/data.js` → `introImages`

---

## 二、开场视频

| 用途 | 路径 | 说明 |
|---|---|---|
| 开场视频 | `assets/video/intro.mp4` | 视频开场场景使用，保持 MP4 格式 |

HTML 引用入口：`index.html` → `<source src="assets/video/intro.mp4">`

---

## 三、视频后转场图片

| 用途 | 路径 | 当前尺寸 | 说明 |
|---|---|---:|---|
| 视频后转场 1 | `assets/bg/video-end/video-end-1.webp` | 1672×941 | 视频结束后的第 1 张转场图 |
| 视频后转场 2 | `assets/bg/video-end/video-end-2.webp` | 1672×941 | 视频结束后的第 2 张转场图 |
| 视频后转场 3 | `assets/bg/video-end/video-end-3.webp` | 1672×941 | 视频结束后的第 3 张转场图 |

配置入口：`js/data.js` → `videoEndImages`

---

## 四、六轮选择背景图

| 用途 | 路径 | 当前尺寸 | 说明 |
|---|---|---:|---|
| 第一轮背景 | `assets/bg/choice-round-01.webp` | 1672×941 | 第一轮｜海岸对峙 |
| 第二轮背景 | `assets/bg/choice-round-02.webp` | 1672×941 | 第二轮｜资源争夺 |
| 第三轮背景 | `assets/bg/choice-round-03.webp` | 1672×941 | 第三轮｜冲突爆发 |
| 第四轮背景 | `assets/bg/choice-round-04.webp` | 1672×941 | 第四轮｜海水异动 |
| 第五轮背景 | `assets/bg/choice-round-05.webp` | 1672×941 | 第五轮｜接近灵脉 |
| 第六轮背景 | `assets/bg/choice-round-06.webp` | 1672×941 | 第六轮｜最终选择 |

配置入口：`js/data.js` → `rounds[].bg`

---

## 五、六轮选择 UI 可替换底图与边框

这些素材用于六轮选择界面的左侧 UI 面板、标题区、轮次标签和选项按钮。替换同名 PNG 后，可直接改变 UI 外观。

| 用途 | 路径 | 当前尺寸 | 说明 |
|---|---|---:|---|
| 左侧主 UI 面板底图 | `assets/ui/choice-panel-bg.png` | 520×1040 | 建议透明 PNG；覆盖后作为主面板底图 |
| 左侧主 UI 面板边框图 | `assets/ui/choice-panel-border.png` | 520×1040 | 默认未启用整张边框图；可在 CSS 中开启 |
| 标题区底图 | `assets/ui/choice-title-bg.png` | 464×260 | 标题、轮次、描述所在区域底图 |
| 标题区边框图 | `assets/ui/choice-title-border.png` | 464×260 | 默认未启用整张边框图；可在 CSS 中开启 |
| 轮次标签底图 | `assets/ui/choice-round-label-bg.png` | 164×48 | “第一轮 / 第二轮”等标签底图 |
| 选项按钮默认底图 | `assets/ui/choice-option-bg.png` | 464×112 | 三个选择按钮的默认状态底图 |
| 选项按钮选中底图 | `assets/ui/choice-option-selected-bg.png` | 464×112 | 选择后的按钮状态底图 |

样式入口：`css/choice-ui-editable.css`

如需启用整张边框图，可在 `css/choice-ui-editable.css` 中把对应变量从 `none` 改为：

```css
--choice-panel-border-image: url("../assets/ui/choice-panel-border.png");
--choice-title-border-image: url("../assets/ui/choice-title-border.png");
```

也可在同一文件中调整边框粗细、颜色、背景尺寸、背景位置等变量。

---

## 六、Boss 过渡图

| 用途 | 路径 | 当前尺寸 | 说明 |
|---|---|---:|---|
| 镇压路线过渡图 | `assets/transition/transition-dragon.webp` | 1672×941 | 进入暴走·灵脉龙王前显示 |
| 守护路线过渡图 | `assets/transition/transition-greed.webp` | 1672×941 | 进入贪饕魇前显示 |
| 折中路线过渡图 | `assets/transition/transition-mirror.webp` | 1672×941 | 进入鉴我心前显示 |

配置入口：`js/data.js` → `transitions`

---

## 七、Boss 对战背景图

卡牌战斗阶段按 Boss 使用独立 WebP 背景，并以 `cover` 方式填充全部画面。替换时保持同名 WebP 即可。

| 用途 | 路径 | 当前尺寸 | 说明 |
|---|---|---:|---|
| 默认战斗背景 | `assets/bg/battle/battle-default.webp` | 1672×941 | 备用战斗背景 |
| 暴走·灵脉龙王战斗背景 | `assets/bg/battle/battle-dragon.webp` | 1672×941 | 龙王 Boss 战使用 |
| 贪饕魇战斗背景 | `assets/bg/battle/battle-greed.webp` | 1672×941 | 贪饕魇 Boss 战使用 |
| 鉴我心战斗背景 | `assets/bg/battle/battle-mirror.webp` | 1672×941 | 鉴我心 Boss 战使用 |

配置入口：`js/data.js` → `battleBackgrounds`

---

## 八、Boss 角色图

| 用途 | 路径 | 当前尺寸 | 说明 |
|---|---|---:|---|
| 暴走·灵脉龙王 | `assets/boss/dragon.webp` | 1672×941 | Boss 选择与战斗场景使用 |
| 贪饕魇 | `assets/boss/greed.webp` | 1672×941 | Boss 选择与战斗场景使用 |
| 鉴我心 | `assets/boss/mirror.webp` | 1448×1086 | Boss 选择与战斗场景使用 |

配置入口：`js/data.js` → `BOSSES`

---

## 九、卡牌图片

| 用途 | 路径 | 当前尺寸 | 说明 |
|---|---|---:|---|
| 火尖枪 | `assets/cards/huojianqiang.webp` | 1865×2048 | 攻击牌 |
| 混天绫 | `assets/cards/huntianling.webp` | 1197×1315 | 防御牌 |
| 莲心灯 | `assets/cards/lianxindeng.webp` | 1198×1313 | 回复牌 |
| 照心水 | `assets/cards/zhaoxinshui.webp` | 1198×1313 | 终局牌 |

配置入口：`js/data.js` → `CARD_DEFS`

---

## 十、结局图片

| 结局 | 路径 | 当前尺寸 | 说明 |
|---|---|---:|---|
| 镇海 | `assets/ending/zhenhai-1.webp` | 1672×941 | 镇海结局第 1 张 |
| 镇海 | `assets/ending/zhenhai-2.webp` | 1672×941 | 镇海结局第 2 张 |
| 镇海 | `assets/ending/zhenhai-3.webp` | 1672×941 | 镇海结局第 3 张 |
| 余潮 | `assets/ending/yuchao-1.webp` | 1672×941 | 余潮结局第 1 张 |
| 余潮 | `assets/ending/yuchao-2.webp` | 1672×941 | 余潮结局第 2 张 |
| 余潮 | `assets/ending/yuchao-3.webp` | 1672×941 | 余潮结局第 3 张 |
| 照心 | `assets/ending/zhaoxin-1.webp` | 1672×941 | 照心结局第 1 张 |
| 照心 | `assets/ending/zhaoxin-2.webp` | 1672×941 | 照心结局第 2 张 |
| 照心 | `assets/ending/zhaoxin-3.webp` | 1672×941 | 照心结局第 3 张 |
| 折戟 | `assets/ending/zheji-1.webp` | 1672×941 | 折戟失败结局第 1 张 |
| 折戟 | `assets/ending/zheji-2.webp` | 1672×941 | 折戟失败结局第 2 张 |
| 折戟 | `assets/ending/zheji-3.webp` | 1672×941 | 折戟失败结局第 3 张 |

配置入口：`js/data.js` → `ENDING_IMAGES`

---

## 十一、音频素材

| 用途 | 路径 | 说明 |
|---|---|---|
| 开场 BGM | `assets/audio/bgm_intro.mp3` | 开场图片阶段使用 |
| 六轮选择 BGM | `assets/audio/bgm_choice.mp3` | 六轮选择阶段使用 |
| 暴走·灵脉龙王战斗 BGM | `assets/audio/battle_dragon.mp3` | 对应 Boss 战斗阶段使用 |
| 贪饕魇战斗 BGM | `assets/audio/battle_greed.mp3` | 对应 Boss 战斗阶段使用 |
| 鉴我心战斗 BGM | `assets/audio/battle_mirror.mp3` | 对应 Boss 战斗阶段使用 |
| 镇海结局 BGM | `assets/audio/ending_zhenhai.mp3` | 镇海结局使用 |
| 余潮结局 BGM | `assets/audio/ending_yuchao.mp3` | 余潮结局使用 |
| 照心结局 BGM | `assets/audio/ending_zhaoxin.mp3` | 照心结局使用 |
| 折戟结局 BGM | `assets/audio/ending_zheji.mp3` | 折戟失败结局使用 |

音频播放规则：

- 加载页不播放音乐。
- 开场图片阶段播放 `introBgm`。
- 视频阶段不播放额外 BGM，仅播放 MP4 自带音轨；如移动端拦截自动播放，可点击画面播放。
- 视频后转场图、Boss 过渡图默认不播放音乐。
- 六轮选择、Boss 战、结局阶段只播放 `js/data.js` 中已配置的对应音频。
- `playBgm()` 在收到空路径时会主动停止当前音乐，避免未配置音频的阶段残留上一段 BGM。

配置入口：`js/data.js` → `introBgm`、`choiceBgm`、`bossBgm`、`endingBgm`

---

## 十二、预留 UI 素材

以下素材当前保留在工程中，属于可替换预留项；默认流程中未作为主要显示入口直接调用。如需启用，可在 CSS 或 JS 中接入。

| 用途 | 路径 | 当前尺寸 | 说明 |
|---|---|---:|---|
| 战斗背景旧版预留图 | `assets/ui/battle-bg.webp` | 1672×941 | 作为旧版预留与新增战斗背景初始拷贝来源，发布版已压缩为 WebP |
| 视频封面预留图 | `assets/ui/intro-poster.webp` | 1672×941 | 当前视频标签已绑定为 poster 封面 |

---

## 十三、可编辑配置入口

| 文件 | 可调整内容 |
|---|---|
| `css/choice-ui-editable.css` | 六轮选择 UI 底图、边框图、边框颜色、边框粗细、背景尺寸与位置 |
| `js/data.js` | 剧情轮次文案、选项文案、背景图路径、Boss 配置、卡牌配置、结局图片与音乐路径 |
| `css/style.css` | 全局布局、字体大小、动画、战斗界面样式等 |
| `index.html` | 页面结构、视频标签、场景 DOM 节点 |

一般素材替换只需要覆盖 `assets/` 下对应文件；不建议在无必要时修改 `js/game.js`，以免影响游戏流程。

---

## 旧版说明文件处理

本版本已删除旧版分散说明文件，仅保留根目录 `README.md` 作为统一说明入口。

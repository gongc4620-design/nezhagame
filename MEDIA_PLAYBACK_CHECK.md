# 音频与视频播放检验记录

本版已按“未置入音频的阶段保持静音、已置入音频/视频可正常播放”的要求进行检查与修正。

## 1. 已确认可解码的媒体文件

- `assets/video/intro.mp4`：H.264 视频流，1280×720，AAC 音频流。
- `assets/audio/bgm_intro.mp3`：MP3，约 96kbps。
- `assets/audio/bgm_choice.mp3`：MP3，约 96kbps。
- `assets/audio/battle_dragon.mp3`：MP3，约 96kbps。
- `assets/audio/battle_greed.mp3`：MP3，约 96kbps。
- `assets/audio/battle_mirror.mp3`：MP3，约 96kbps。
- `assets/audio/ending_zhenhai.mp3`：MP3，约 96kbps。
- `assets/audio/ending_yuchao.mp3`：MP3，约 96kbps。
- `assets/audio/ending_zhaoxin.mp3`：MP3，约 96kbps。
- `assets/audio/ending_zheji.mp3`：MP3，约 96kbps。

## 2. 阶段播放规则

| 阶段 | 播放规则 |
|---|---|
| 加载页 | 不播放音乐 |
| 开场图片 | 播放 `assets/audio/bgm_intro.mp3` |
| 开场视频 | 不叠加 BGM，播放 `assets/video/intro.mp4` 自带音轨 |
| 视频后转场图 | 不播放音乐 |
| 六轮选择 | 播放 `assets/audio/bgm_choice.mp3` |
| Boss 过渡图 | 默认不播放音乐 |
| Boss 战 | 根据 Boss 播放对应战斗 BGM |
| 结局 | 根据结局播放对应结局 BGM |

## 3. 已修正内容

- 移除开场视频标签中的 `muted` 属性，允许 MP4 原生音轨播放。
- 进入视频阶段时主动停止上一段 BGM，避免视频原声与背景音乐叠加。
- 进入视频后转场图、Boss 过渡图时主动停止上一段 BGM，保持未配置音频阶段静音。
- `playBgm()` 收到空路径时会主动执行 `stopBgm()`，避免空配置阶段残留上一段音乐。
- Service Worker 缓存名已更新，避免部署后沿用旧缓存导致代码未刷新。

## 4. 移动端说明

移动端浏览器可能限制自动播放带声音的视频。若视频自动播放被拦截，页面会提示“点击画面播放视频，或跳过动画”，点击视频画面即可使用原生视频音轨播放。

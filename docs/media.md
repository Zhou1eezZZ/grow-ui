# 音视频与图片

`grow-ui/media` 提供音频、视频和双图对比。静态网站引入 `media.js`，用自己的资源 URL。播放器基于浏览器媒体元素，渲染控制栏，不提供转码或流媒体服务。官网示例中的媒体文件与组件独立发布。

## grow-audio · 音频播放器

```html
<grow-audio heading="Polar Drift" artist="极光漂流"
  src="https://zhou1eezzz.github.io/grow-ui/assets/drift.mp3"
  cover="https://zhou1eezzz.github.io/grow-ui/assets/aurora.webp"
  preload="metadata"></grow-audio>
<script type="module" src="./media.js"></script>
```

`heading` 和 `artist` 分别显示标题和补充说明。封面可选，资源出错时隐藏封面，播放入口保留。播放、暂停、拖动、方向键、静音和速度控制均可使用。时间显示使用等宽数字，初次读取元数据之前不编造总长度。

## grow-video · 视频播放器

```html
<grow-video label="两片叶子沿同一根茎展开" muted
  src="https://zhou1eezzz.github.io/grow-ui/assets/signal.mp4"
  poster="https://zhou1eezzz.github.io/grow-ui/assets/signal.webp"></grow-video>
<script type="module" src="./media.js"></script>
```

视频默认行内播放，点画面可切换播放状态。用 `poster` 在开始前先显示封面。配有语音的内容应提供 `captions` 与 `srclang`，字幕文件用 WebVTT。全屏需要宿主允许，浏览器未提供全屏能力时隐藏入口。可用 `--grow-video-ratio` 提前给出画幅，例如 `4/3`。画框与内容比例不同时保留完整视频。

| 播放器共用接口 | 行为 |
| --- | --- |
| `src`、`.src` | 资源 URL，换源停止旧媒体。支持情况随浏览器和源文件编码变化 |
| `preload` | 默认 none，另可选 metadata 或 auto。设备策略可能改变预加载行为 |
| `loop`、`muted`、`disabled` | 循环、静音与禁用。禁用或移除组件时停止当前播放。默认不自动播放 |
| `.play()` | 在用户操作后请求播放，Promise 返回播放是否成功。浏览器不允许或解码失败时显示重试信息 |
| `.pause()`、`.toggle()`、`.paused` | 暂停、切换、读取播放状态 |
| `.duration`、`.currentTime` | 总长只读，当前位置可写。单位为秒，总长未知时为 0，进度条暂不可拖动 |
| `.muted`、`.playbackRate` | 程序控制音频输出和倍速。倍速限制在 0.5–2，界面提供 0.75、1、1.25、1.5、2 |
| `.media` | 内部原生媒体元素，只读入口。需要原生缓冲和播放时间等细粒度事件时直接监听 |
| `loadedmetadata`、`play`、`pause`、`ended`、`seeked` | 事件包含 currentTime 和 duration。失败时 error 事件包含媒体错误码 code |
| 样式部件 | player、cover、heading、artist、seek、play、mute、clock、speed、video、captions、fullscreen、error |

**交付前验证**　资源服务应支持按字节获取范围，错误状态要有清楚的提示。试一次还没读完就切换资源、拖到末尾再重播、关闭页面或切换列表。不要在每个时间更新事件读屏播报。

## grow-image-compare · 双图对比

```html
<grow-image-compare label="比较两种配色" value="45"
  before="https://zhou1eezzz.github.io/grow-ui/assets/aurora.webp"
  after="https://zhou1eezzz.github.io/grow-ui/assets/dune.webp"
  before-label="冷色" after-label="暖色"></grow-image-compare>
<script type="module" src="./media.js"></script>
```

用 `before` 和 `after` 给出相同构图或画幅的两张图。左图比例由 `.value` 控制，范围 0–100，默认各半。拖动时监听 input，松开时监听 change。底层沿用原生滑杆，按 Home、End 或方向键也能操作。`disabled` 用于只读展示。两个角标和 `label` 要说明比较对象，不能单靠颜色。修改 `--grow-compare-ratio` 改变容器比例，部件为 frame、before、after。

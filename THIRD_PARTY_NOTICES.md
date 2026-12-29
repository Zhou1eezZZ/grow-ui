# 许可与资源来源

## grow-ui 的原创部分

从 1.0.0 开始，grow-ui、Grow Icons 和 Grow Motion 的自研源代码以及 Grow Icons 的原创图标使用 [MIT 许可证](./LICENSE)。范围包括组件、官网、模板、示例中的自研代码、手写的图标路径与图标动效。三个独立安装包和两份 ZIP 发行件各自附有许可证。复制、修改或分发这些代码和图标时，请一并保留完整的版权与许可声明。

历史安装包保留发布时的文件和元数据。需要明确标为 MIT 的归档时，请从 [GitHub Releases](https://github.com/Zhou1eezZZ/grow-ui/releases) 选择 1.0.0 或后续注明相同许可的版本。

## 字体与标志

| 文件                             | 来源及适用范围                                                                                                                                                                                       |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `site/assets/manrope.woff2`      | [Manrope](https://github.com/googlefonts/manrope)，Copyright 2018 The Manrope Project Authors。官网正文字体。[SIL Open Font License 1.1](./site/assets/manrope-OFL.txt)                              |
| `site/assets/museomoderno.woff2` | [MuseoModerno](https://github.com/Omnibus-Type/MuseoModerno)，Copyright 2020 The MuseoModerno Project Authors。用于品牌字的字符子集。[SIL Open Font License 1.1](./site/assets/museomoderno-OFL.txt) |
| `site/assets/github.svg`         | 取自 [Simple Icons](https://simpleicons.org/)，用于指向代码仓库。它是 GitHub 品牌标志，单独存放在官网资源中。                                                                                        |

项目的代码许可不授予任何品牌或商标权。字体文件与第三方标志均不随三个运行包分发。SwiftUI 示例使用的系统符号由宿主系统提供。

## 示例媒体与设计研究

- `site/assets/aurora.webp`、`tide.webp`、`dune.webp` 与 `pods.webp` 是为示例生成的风景与产品图，记录见[素材生成说明](./docs/assets/illustration-prompts.json)。部分模板为方便离线演示而内嵌图片。
- `site/assets/drift.mp3` 为生成的试听音频。`signal.mp4` 与 `signal.webp` 由[演示录制脚本](./scripts/sample-video.mjs)制作。截图、录屏及示例媒体不在上述自研代码与图标的 MIT 范围内。用于实际产品时可换成自己的素材。
- [枯白啃设计的原作品](https://www.douyin.com/user/MS4wLjABAAAAY6n-fNMbIQlTQAyFIpcANJ0foSc5OD1jkw63JGsXSfk)、[作者站](https://vibedesign.tips/zh/)文章、原片、音轨及作者的设计资产归相应权利人所有。[逐期笔记](./docs/research/README.md)标出观察来源与项目实现，外部作品的链接与研究记录不构成对原作品的再许可。

开发工具与示例框架按其各自许可证提供。项目锁文件记录所用版本。三个运行包均无第三方运行时依赖。

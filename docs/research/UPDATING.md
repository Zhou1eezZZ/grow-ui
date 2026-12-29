# 怎样更新设计来源

[来源清单](./sources.json) 分开记录[枯白啃设计的抖音作品](https://www.douyin.com/user/MS4wLjABAAAAY6n-fNMbIQlTQAyFIpcANJ0foSc5OD1jkw63JGsXSfk)与[作者站的演示](https://vibedesign.tips/zh/)。官网更新速度、剪辑长度和抖音不同。用期号确认主题关联，用抖音作品 ID 计算主页覆盖率。登记来源只代表已核对元数据。审看进度应以逐条笔记为准。

## 在仓库根目录使用 Node.js 22 运行

```sh
node scripts/check-sources.mjs
node scripts/check-sources.mjs --online
node scripts/check-sources.mjs --douyin links.json
node --test tests/check-sources.test.mjs
```

- 默认离线检查字段、ID、期号、链接和交叉引用，显示已登记数量和缺口。
- `--online` 只读取[作者站中文索引](https://vibedesign.tips/api/search?list=1&lang=zh)，列出新增、未再出现、改题及改址的期次。标题不变时，正文或视频仍可能更新。
- `--douyin` 只比对本地整理的作品长链接。重复链接按作品 ID 合并，忽略分享参数。短链接请先在浏览器打开，复制对应作品页地址。清单可以只列新发现的几件。
- 两个选项可同时使用。工具不下载视频、不改写文件。退出码 `0` 表示检查通过且未发现新增差异，`1` 表示输入、网络或校验异常，`2` 表示发现待核对的变化。已知缺口不触发失败。

`links.json` 可直接写成 URL 数组，也可带当次主页作品数。以下用两条已登记的作品示范。

```json
{
  "reportedCount": 36,
  "items": [
    "https://www.douyin.com/video/7721496066662599999",
    "https://www.douyin.com/video/7721709783346138419"
  ]
}
```

## 留下一次生长的记录

[查看 1.0 的实际记录](../design/decisions.md)。每次更新把下面六项放在同一条记录里。若新作品没有可复用的做法，说明判断，允许只增加研究笔记。

| 项目 | 需要留下的证据 |
| --- | --- |
| 来源 | 作者、公开链接、日期、对应文章和片段时间 |
| 观察 | 动作之前、用户施力、对象变化、最终结果 |
| 假设 | 想改善哪一步，旧版在哪个条件下会让用户困惑 |
| 取舍 | 哪些约束来自任务，哪些是本库选择的实现参数 |
| 落点 | 组件、案例、动效参数、文档和对应版本 |
| 验证 | 一条顺利路径、一条失败或反悔路径、可访问方式与回归测试 |

网站索引可直接对照。抖音主页作品和原片需要结合实际可见内容复核，标题一致不能代替复看。记录缺口时保留上次确认日期。

## 发现变化后

1. 打开作品页核对作者、标题、发布时间、时长和期号。记录首尾及关键转折的时间点，区分作者给出的参数、画面观察与 grow-ui 的设计取舍。遇到缺页先核实可见范围，保留历史依据。
2. 更新 `sources.json`。抖音 `id` 使用字符串，`issue` 保留三位期号，独立作品写 `null`。抖音 `durationSeconds` 用详情页毫秒数除以 1000。作者站 `publishedAt` 取页面的 `VideoObject.uploadDate`，时长取该页演示视频容器的秒数。只保留公开页面地址。
3. 按实际核对日期修改 `checkedOn` 和主页统计 `douyin.reportedCount`。补齐笔记、相关指南和组件示例，重新运行离线检查与测试，再一并提交。未确认的候选链接不计入覆盖率。

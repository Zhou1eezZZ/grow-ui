# Grow Motion 体积报告

所有体积均按字节计算。前三列将每个入口的全部导出单独打包，最后两列统计浏览器直接加载该入口及其依赖时的文件数和逐文件 gzip 总量。入口之间共享代码，多入口同时加载时只计一次。

| 入口 | 单包原始 | 单包 gzip | 单包 Brotli | ESM 文件数 | ESM gzip |
| --- | ---: | ---: | ---: | ---: | ---: |
| `grow-motion` | 12667 | 5576 | 5085 | 8 | 7132 |
| `grow-motion/physics` | 2973 | 1407 | 1310 | 2 | 1592 |
| `grow-motion/value` | 4818 | 2175 | 1994 | 4 | 3114 |
| `grow-motion/gesture` | 3508 | 1699 | 1538 | 3 | 2210 |
| `grow-motion/shared` | 2842 | 1392 | 1250 | 3 | 1780 |
| `grow-motion/feedback` | 2251 | 1188 | 1069 | 2 | 1475 |

在 `motion/` 运行 `npm run build` 和 `npm run size` 即可复测。更新这份表可用 `npm run size -- --write`。构建面向 ES2022，压缩使用 Node 的 gzip 级别 9 与默认 Brotli。数值受构建工具与压缩库版本影响，不含 HTTP 头、应用代码与类型声明。

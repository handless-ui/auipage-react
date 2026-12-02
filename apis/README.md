# apis：文档源码

`docs/` 下的 HTML 是生成出来的，**不要直接改**。改这里，然后跑一次生成命令。

## 目录

```
apis/
├── site.json            站点常量：站点名、版本号、协议、仓库 / npm 链接、高亮 class 名
├── build.mjs            生成器（零依赖，只用 Node 内置模块）
├── layouts/page.html    页面骨架：head、body 分区、主容器
├── partials/            每页共用的片段
│   ├── topbar.html        顶栏 / 左侧导航栏
│   ├── mobile.html        小屏抽屉
│   ├── sidebar.html       文档目录树
│   ├── footer.html        页脚
│   └── scripts.html       页面底部脚本
└── pages/               每个页面只有自己的正文
    guide/adapter.html                      → docs/guide/adapter.html
    guide/api-chat-content.html             → docs/guide/api-chat-content.html
    guide/api-hooks.html                    → docs/guide/api-hooks.html
    guide/api-provider.html                 → docs/guide/api-provider.html
    guide/api-style.html                    → docs/guide/api-style.html
    guide/api-thread-list.html              → docs/guide/api-thread-list.html
    guide/api-tool.html                     → docs/guide/api-tool.html
    guide/app.html                          → docs/guide/app.html
    guide/backend.html                      → docs/guide/backend.html
    guide/changelog.html                    → docs/guide/changelog.html
    guide/installation.html                 → docs/guide/installation.html
    guide/quickstart.html                   → docs/guide/quickstart.html
    guide/runtime.html                      → docs/guide/runtime.html
    guide/tools.html                        → docs/guide/tools.html
    index.html                              → docs/index.html
```

`docs/agent-frame.html` 是首页“在线体验”用的助手 iframe 外壳（手写文件，生成器不覆盖）；它引用 `docs/assets/agent/`，不要当旧产物删除。

## 改东西时去哪儿

| 想改的内容 | 改哪个文件 |
| --- | --- |
| 某页正文 | `pages/` 下对应文件 |
| 导航项、顺序、分组 | `partials/sidebar.html`（文档树）、`partials/topbar.html`（顶栏）、`partials/mobile.html`（小屏抽屉，导航与顶栏同步） |
| 页脚布局、生态外链（框架 / 兄弟库） | `partials/footer.html` |
| 站点标题、描述、主题色、favicon | `layouts/page.html` 的 head 部分 |
| 版本号、协议、GitHub 仓库、npm 地址、站点名、高亮 class 名 | `site.json` |
| 页面样式 | `docs/assets/css/docs.css`（`assets/` 是手写的，不参与生成） |
| 代码着色语言映射、调色板 | `docs/assets/js/docs.js` |
| 站内助手的检索索引 | `apis/search-index.mjs`（`docs:build` 会自动重建）；分词规则在 `apis/search-tokenize.mjs` |

新增页面：在 `pages/` 下按输出路径建文件，再把链接加进 `partials/sidebar.html`。

## 命令

```bash
npm run docs:build                # 生成 docs/，并重建助手检索索引
npm run docs:index                # 只重建 docs/assets/agent/index.json
npm run docs:dev                  # 生成 + 本地预览：http://localhost:20001/docs/ （改 apis 自动重建页面；助手索引需另跑 `docs:index`）
node apis/build.mjs --check       # 只检查站内死链，不动文件
```

预览必须以**仓库根目录**为服务器根：页面里的 demo 会去 `../dist`、`../node_modules` 取真实构建产物，
服务根设在 `docs/` 只会拿到 404（若服务器再把 404 兜底成 HTML，控制台就会报 `Unexpected token '<'`）。
`npm run docs:dev` 已经按这个前提起好了服务器；换工具的话，在仓库根跑 `oipage-cli serve -p 20001`
或 `python3 -m http.server 20001`，再打开 `/docs/index.html` 也一样。


## 页面写法

- 首行是 front-matter：`<!--meta { "title": "…", "desc": "…", "section": "guide", "demos": false }-->`
  - `section`：当前页属于哪一组导航，给 `{{in:…}}` 用
  - `demos`：是否需要底部演示脚本（`{{#if demos}}` 包住的 runtime.js）
  - `toc`：`"inline"` 正文里插旧式目录、`"rail"` 正文右侧加 sticky 页内目录并启用 chips / 左侧树小节、不写或 `false` 不生成
- 正文里 `{{base}}` 表示「到站点根的相对前缀」，页面在第几级目录都不用改；
  资源的 `?v=` 由生成器算指纹，不用手写版本号。
- 目录自动生成：从每个带 `.idx` 的 `<section>` 里取标题，并按序号补 `id="s-01"`；
  少于 3 节不生成目录。目录文案想比标题短，就在 section 上加 `data-toc-label="短名"`。
- 首页的 `[data-demo]` 不再随页面立即加载；`runtime.js` 等它进入视野附近后，在空闲窗口再拉
  `dist` / CDN，期间使用固定高度骨架和“应用资源正在拉取中...”提示，失败时显示静态预览与重试。
- 代码示例里出现 `{{ }}` 这种像模板的写法，用 `{{#raw}}…{{/raw}}` 包住，会原样输出。

## 代码着色

代码块由 [`@oipage/shader`](https://gitee.com/oi-contrib/oipage-shader) 在浏览器端着色，不预先编译 HTML。

- `npm run docs:build` 会把 `node_modules/@oipage/shader/dist/shader.min.js` 拷到 `docs/assets/vendor/shader.min.js`，所以 `docs/` 单独发布也能用。升级 shader 后必须重新跑一次，否则站点里仍是旧版本。
- `@oipage/shader` 0.2 起内置 `typescript` / `ts` / `jsx` / `tsx`，TS 类型与 JSX 标签走独立规则，不再退回普通 JS。
- `docs/assets/js/docs.js` 读取每个代码块 `.code-head .file` 的标签，按扩展名映射语言：`.ts` → `typescript`，`.tsx` → `tsx`，`.jsx` → `jsx`，`.js/.mjs/.cjs` → `javascript`，`.vue/.svelte/.html` → `html`，`.css` → `css`，`.json` → `json`，`terminal` → `shell`，`part` → `json`。
- 代码块原始文本会写进 `pre[data-code]`；复制按钮拿的是未着色源码，不会被高亮 span 干扰。
- 配色在 `docs.js` 的 `LIGHT` 对象里，想换主题只改这一处；`type` / `tag` / `attrKey` / `attrValue` 是 TS 与 JSX 专用色，漏掉就会落到关键字或函数名的颜色上。代码块内部行内颜色不要再用全局 `span { color: … !important }` 覆盖。

## 导航高亮

导航项的 class 三选一：

- `class="{{active:guide/installation.html}}"`：只有这一页高亮
- `class="{{in:guide}}"`：`section` 为 `guide` 的页面都高亮
- `class="{{on:guide/a.html|guide/b.html}}"`：列出的页面高亮（不规则分组用这个）

## 生成时还会做什么

- 每个产物顶部插一条「本文件由 apis 生成」的注释横幅。
- 检查站内 href / src 是否指向存在的文件、有没有从首页点不到的孤立页；
  `--strict` 下有告警以退出码 1 结束，可以挂进 CI。

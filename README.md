# @auipage/react

**用 React 做智能体应用，不用从零搭状态机。**

消息流、会话列表、工具调用、流式拼接，这些容易写错的部分归库；界面、品牌、后端，仍然归你。

[![npm](https://img.shields.io/npm/v/@auipage/react.svg)](https://www.npmjs.com/package/@auipage/react)
[![license](https://img.shields.io/npm/l/@auipage/react.svg)](https://github.com/handless-ui/auipage-react/blob/master/LICENSE)
[![downloads](https://img.shields.io/npm/dm/@auipage/react.svg)](https://www.npmjs.com/package/@auipage/react)
[![headless](https://img.shields.io/badge/headless-0%20CSS-a3e635)](https://github.com/handless-ui/auipage-react)

<img src="./docs/assets/img/readme-hero.svg" alt="智能体应用五层架构：界面层、装配层、接缝层、状态层、模型层" width="1200">

> 五层里只有 01 和 05 是你的业务：写页面、写后端。中间三层交给库。

## 设计原理：只接管中间一层

<img src="./docs/assets/img/design-principles.svg" alt="三条设计原则：状态机归库、三套接缝归你、外观归你" width="1200">

聊天 UI 库常常把气泡、输入框、侧栏一起打包，最后你还要花时间把它拆掉。  
`@auipage/react` 反过来：**只做容易写错的那一层**。

- **状态机归库**：流式片段怎么拼、会话怎么切、工具怎么从 pending 走到 result，这些不需要你重新发明。
- **三套接缝归你**：`ChatTransport` / `MessageHistory` / `ThreadList` 都由你实现，HTTP、SSE、WebSocket、数据库、权限都挡在组件树外。
- **外观归你**：组件只挂稳定的 `aui-*` class 与 `data-*`，**不带任何 CSS**；消息用 render-prop 逐条交回，工具卡片就是你自己写的一个 React 组件。

所以它不是“再来一个聊天 UI 库”，而是一层**可以拆掉的状态底座**：只换 UI 不用碰适配器，只换后端不用碰组件树。

适合这些场景：给现有产品加 AI 侧栏、做多会话智能体工作台、后端模型和协议经常换、已经有自己的设计系统。

## 五层职责

| 层 | 谁负责 | 说明 |
| --- | --- | --- |
| `01` 界面层 | 你 | `ChatContent` + `ThreadList` 搭结构，CSS 写外观 |
| `02` 装配层 | 库 | `AuiRuntimeProvider` 创建 `AuiPage` 与 store |
| `03` 接缝层 | 你 + 库 | `ChatTransport` / `MessageHistory` / `ThreadList` 三套适配器 |
| `04` 状态层 | 库 | 流式拼接、当前会话、工具生命周期 |
| `05` 模型层 | 你 | 你的智能体后端，按 `ContentPart` 一段段返回 |

## 一条消息走完的路

> **0.2.0 新增**：`Composer.Stop` / `Composer.Cancel`、`taskStatus` 四态、工具 `taskId / stop / cancel` 控制句柄，以及 `contentVersion` 滚动策略。

<img src="./docs/assets/img/message-flow.svg" alt="一条消息从输入框、适配器、状态拼装、状态通知、插槽渲染到上屏的六步数据流" width="1200">

一次发送，库只接管 03–04 两步，其余四步都在你的代码里：

1. **输入框提交**：`Composer.Send` 调 `sendMessage()`，trim 空值、执行中重复发送都会被挡掉。
2. **适配器开流**：`ChatTransport.run()` 返回 `AsyncGenerator<ContentPart>`，你的后端按段吐出 text / tool-call。
3. **拼装片段**：`runtime.ChatContent.append()` 把同 role 的 text 并进同一条消息，tool-call 建稳定 `pending` part。
4. **状态通知**：zustand store 更新 `messages / threads / isExecuting`；`Viewport` 订阅 `contentVersion`，只在用户停留底部时跟随，流式文本和工具结果都会正确滚动。
5. **插槽渲染**：`Messages` 把整条消息交给你的 render-prop，`Parts` 把每个片段交给你的组件，类型分支由你决定。
6. **上屏**：你的 React 组件与 CSS 决定气泡、工具卡、动效和品牌，库到这里就退出。

## 5 分钟起步

```bash
npm install @auipage/react
```

**第一步：填三条缝。** 先用内存数据把页面跑起来，再逐个换真实实现。

```ts
import {
    ChatTransportAdapter, MessageHistoryAdapter, ThreadListAdapter,
} from "@auipage/react";

export const adapter = {
    ChatTransport: new ChatTransportAdapter({
        async *run() {
            yield { type: "text", text: "你好，我是这条链路里的第一段流。" };
        },
    }),
    MessageHistory: new MessageHistoryAdapter({
        async load() { return []; },
        async append() {},
    }),
    ThreadList: new ThreadListAdapter({
        async list() { return []; },
        async new() { return { threadId: "t1", title: "新会话" }; },
        async archive() {}, async unarchive() {}, async delete() {},
    }),
};
```

**第二步：挂 Provider，搭两棵树。**

```tsx
import { AuiRuntimeProvider, ChatContent, ThreadList } from "@auipage/react";
import { adapter } from "./adapter";

export default function App() {
    return (
        <AuiRuntimeProvider adapter={adapter} tools={[]}>
            <div className="app">
                <aside className="app-side">
                    <ThreadList.Root>
                        <ThreadList.New>新建会话</ThreadList.New>
                        <ThreadList.Items>
                            {({ thread }) => (
                                <ThreadList.Item.Root>
                                    <ThreadList.Item.Trigger>
                                        <ThreadList.Item.Title>{thread.title}</ThreadList.Item.Title>
                                    </ThreadList.Item.Trigger>
                                </ThreadList.Item.Root>
                            )}
                        </ThreadList.Items>
                    </ThreadList.Root>
                </aside>

                <main className="app-main">
                    <ChatContent.Root>
                        <ChatContent.Viewport>
                            <ChatContent.Messages>
                                {() => <ChatContent.Parts />}
                            </ChatContent.Messages>
                        </ChatContent.Viewport>
                        <ChatContent.Composer.Root>
                            <ChatContent.Composer.Input />
                            <ChatContent.Composer.Send>发送</ChatContent.Composer.Send>
                            <ChatContent.Composer.Stop>停止</ChatContent.Composer.Stop>
                            <ChatContent.Composer.Cancel>取消</ChatContent.Composer.Cancel>
                        </ChatContent.Composer.Root>
                    </ChatContent.Root>
                </main>
            </div>
        </AuiRuntimeProvider>
    );
}
```

**第三步：写一份普通 CSS。** 库不提供皮肤，但给了完整的 class 钩子：

```css
.app { display: grid; grid-template-columns: 240px minmax(0, 1fr); height: 100vh; }
.app-side { border-right: 1px solid #e5e7eb; padding: 16px; overflow: auto; }
.app-main { display: flex; flex-direction: column; min-height: 0; }
.aui-chat-content-root { display: flex; flex-direction: column; flex: 1; min-height: 0; }
.aui-chat-content-viewport { flex: 1; overflow: auto; padding: 24px; }
```

到这里，你已经有一个能新建会话、能流式回复、能换后端的智能体应用骨架。  
完整六步、真实后端、工具接入和验收清单，见 **[做一个智能体应用](https://handless-ui.github.io/auipage-react/guide/app.html)**。

## 真实界面

<img src="./docs/assets/img/readme-workbench.webp" alt="由 @auipage/react 组件与一份普通 CSS 渲染的智能体工作台" width="1000">

上图不是设计稿：左侧会话、右侧消息流、底部输入区全部由本库组件 + 一份普通 CSS 渲染，消息是真实逐字流式输出。

## 三条接缝，决定你能换什么

| 接缝 | 你实现什么 | 换掉它意味着 |
| --- | --- | --- |
| `ChatTransport` | `run() => AsyncGenerator<ContentPart>` | 换模型、换 SSE / WebSocket、加服务端 Agent |
| `MessageHistory` | `load(threadId)` / `append(threadId, group)` | 换数据库、加历史压缩、做多端同步 |
| `ThreadList` | `list` / `new` / `archive` / `unarchive` / `delete` | 换会话存储、团队空间、权限过滤 |

只换 UI 不用碰适配器；只换后端不用碰组件树。

## 组件地图

| 导出 | 是什么 |
| --- | --- |
| `AuiRuntimeProvider` | 装配 `AuiPage` + zustand store，向下提供 context |
| `ChatContent` | `Root` / `Viewport` / `Messages` / `Parts` + `Composer.{Root,Input,Send,Stop,Cancel}` |
| `ThreadList` | `Root` / `New` / `Items` / `Item.{Root,Trigger,Title,Archive,UnArchive,Delete}` |
| `AuiPage` / `toModelMessages` | 直接复用 core 的编排器与历史消息转换 |
| `defineTool` | 定义前端工具，`render` 是一个 React 组件 |
| `generator` | 把回调式流读取包成 `AsyncGenerator` |
| `useAuiContext` 等 | 取 context / message / thread |

没有几十个 props 的“智能组件”；消息和片段都交回给你渲染。

## 文档

- **[做一个智能体应用](https://handless-ui.github.io/auipage-react/guide/app.html)** —— 从空目录到可运行：五层、六步、真后端、验收清单
- [安装与接入](https://handless-ui.github.io/auipage-react/guide/installation.html) —— 依赖、三步接入、CDN
- [适配器](https://handless-ui.github.io/auipage-react/guide/adapter.html) —— 三套接缝的真实接法
- [组件 API](https://handless-ui.github.io/auipage-react/guide/components.html) —— 组件树、render-prop、样式钩子
- [前端工具](https://handless-ui.github.io/auipage-react/guide/tools.html) —— `defineTool` 与 tool-call 生命周期
- [数据流与状态](https://handless-ui.github.io/auipage-react/guide/runtime.html) —— 一条消息在库内怎么走

文档源码在 `apis/pages/`，`docs/` 是生成产物；本地预览：`npm run docs:dev`。

## 不打包，直接引用

```html
<script src="https://unpkg.com/react@18.3.1/umd/react.production.min.js"></script>
<script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
<script src="https://unpkg.com/@auipage/react@latest/dist/auipage-react.iife.js"></script>
<script>
    const { AuiRuntimeProvider, ChatContent, ThreadList } = AuipageReact;
</script>
```

IIFE 构建在加载时就把全局 `React` 当参数接收，**React 必须先于本库执行**；React 19 目前没有 UMD 构建，请锁 18。

## License

MIT © [zxl20070701](https://zxl20070701.github.io/notebook/home.html) · 走一步，再走一步

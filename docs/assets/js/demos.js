/* @auipage/react 文档 demo
 *
 * 首页 LIVE WORKBENCH 直接复用 auipage-master 的完整站内助手产物：
 * 会话分组、归档、模型设置、演示模型、Ollama / OpenAI 兼容网关、移动端抽屉都在里面。
 */
(function () {
    "use strict";

    function frameUrl() {
        var script = document.currentScript;
        if (!script || !script.src) return "agent-frame.html";
        return new URL("../../agent-frame.html", script.src).href;
    }

    function mount(container) {
        if (!container || container.__auiMounted) return;
        container.__auiMounted = true;

        var frame = document.createElement("iframe");
        frame.className = "demo-app-frame";
        frame.title = "auipage 完整助手示例";
        frame.src = frameUrl();
        frame.loading = "eager";
        frame.setAttribute("allow", "clipboard-write");
        container.appendChild(frame);
    }

    window.AuiDemo = { mount: mount };
})();

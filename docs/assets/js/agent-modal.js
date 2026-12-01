/* @auipage/react 文档首页：Hero / 04 节入口 → 完整助手弹框
 *
 * 只负责外壳：打开、关闭、ESC、遮罩、焦点归还、首次懒加载 iframe。
 * 助手 UI 与模型设置全部由 docs/agent-frame.html 里的 @auipage/agent 成品提供。
 */
(function () {
    "use strict";

    var script = document.currentScript;
    var modal = document.querySelector("[data-agent-modal]");
    if (!modal) return;

    // 页面正文在 .shell / main 的栅格里，弹框要提到 body 层，避免被左侧 rail 的层叠上下文压住
    if (modal.parentNode !== document.body) document.body.appendChild(modal);

    var panel = modal.querySelector(".agent-modal-panel");
    var frame = modal.querySelector("[data-agent-frame]");
    var closeBtn = modal.querySelector(".agent-modal-close");
    var frameSrc = (script && script.getAttribute("data-agent-frame")) || "./agent-frame.html";
    var lastFocus = null;
    var loaded = false;

    function focusables() {
        return Array.prototype.slice.call(panel.querySelectorAll("button, [href], [tabindex]:not([tabindex='-1'])"))
            .filter(function (el) { return !el.hasAttribute("disabled") && el.offsetParent !== null; });
    }

    function open(trigger) {
        if (!modal.hidden) return;
        lastFocus = trigger || document.activeElement;

        if (!loaded && frame) {
            frame.src = frameSrc;
            loaded = true;
        }

        modal.hidden = false;
        document.body.classList.add("agent-modal-open");
        // 强制一次布局，确保 hidden 解除后的初始态被浏览器采样，过渡才会从 opacity:0 开始
        void modal.offsetWidth;
        modal.classList.add("is-open");
        window.setTimeout(function () {
            if (closeBtn) closeBtn.focus({ preventScroll: true });
        }, 60);
    }

    function close() {
        if (modal.hidden) return;
        modal.classList.remove("is-open");
        document.body.classList.remove("agent-modal-open");
        modal.hidden = true;
        if (lastFocus && typeof lastFocus.focus === "function") {
            lastFocus.focus({ preventScroll: true });
        }
    }

    document.addEventListener("click", function (event) {
        var closer = event.target.closest("[data-agent-close]");
        if (closer) {
            event.preventDefault();
            close();
            return;
        }

        var trigger = event.target.closest("[data-agent-open]");
        if (!trigger) return;
        if (event.target.closest("a[href]")) return;
        event.preventDefault();
        open(trigger);
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !modal.hidden) {
            event.preventDefault();
            close();
            return;
        }

        if (event.key !== "Tab" || modal.hidden) return;
        var list = focusables();
        if (!list.length) return;
        var first = list[0];
        var last = list[list.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        var trigger = event.target.closest('[data-agent-open][role="button"]');
        if (!trigger || event.target.closest("a, button")) return;
        event.preventDefault();
        open(trigger);
    });
})();

/* Runtime loader — @auipage/react 文档
 *
 * 首页工作台按“可见性触发 + 空闲执行”加载真实 IIFE 产物：
 *   · localhost / 127.0.0.1 → 项目自己的 node_modules 与 dist
 *   · 线上域名 → CDN（unpkg → jsdelivr → npmmirror 依次降级）
 *   · ?cdn=1 → 强制走 CDN
 *   · file:// → 直接显示失败态与静态预览
 */
(function () {
    "use strict";

    var script = document.currentScript;
    var base = (script && script.getAttribute("data-base")) || "";
    var demo = (script && script.getAttribute("data-demo")) || "assets/js/demos.js";
    var version = (script && script.getAttribute("data-version")) || "0.2.0";
    var el = document.querySelector('[data-demo="workbench"]');
    if (!el) return;

    var host = location.hostname;
    var isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "";
    var forceCdn = /(\?|&)cdn=1/.test(location.search);
    var preferLocal = isLocal && !forceCdn;
    var root = base + "../";

    var LOCAL = {
        react: root + "node_modules/react/umd/react.production.min.js",
        reactDom: root + "node_modules/react-dom/umd/react-dom.production.min.js",
        lib: root + "dist/auipage-react.iife.js"
    };

    var CDN = {
        react: [
            "https://unpkg.com/react@18.3.1/umd/react.production.min.js",
            "https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js",
            "https://registry.npmmirror.com/react/18.3.1/files/umd/react.production.min.js"
        ],
        reactDom: [
            "https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js",
            "https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js",
            "https://registry.npmmirror.com/react-dom/18.3.1/files/umd/react-dom.production.min.js"
        ],
        lib: [
            "https://unpkg.com/@auipage/react@" + version + "/dist/auipage-react.iife.js",
            "https://cdn.jsdelivr.net/npm/@auipage/react@" + version + "/dist/auipage-react.iife.js",
            "https://registry.npmmirror.com/@auipage/react/" + version + "/files/dist/auipage-react.iife.js"
        ]
    };

    var started = false;
    var loading = false;
    var done = false;
    var depsReady = false;
    var demoReady = false;

    function overlay() { return el.querySelector("[data-demo-overlay]"); }
    function loadingBox() { return el.querySelector("[data-demo-loading]"); }
    function errorBox() { return el.querySelector("[data-demo-error]"); }
    function statusEl() { return el.querySelector("[data-demo-status]"); }
    function forceBtn() { return el.querySelector("[data-demo-force]"); }

    function setState(next) {
        el.setAttribute("data-demo-state", next);
        el.setAttribute("aria-busy", next === "queued" || next === "loading" ? "true" : "false");

        var ov = overlay();
        if (ov) {
            ov.hidden = next === "idle" || next === "ready";
            ov.setAttribute("aria-hidden", ov.hidden ? "true" : "false");
        }
        var lb = loadingBox();
        if (lb) lb.hidden = next !== "queued" && next !== "loading" && next !== "paused";
        var eb = errorBox();
        if (eb) eb.hidden = next !== "error";
        var fb = forceBtn();
        if (fb) fb.hidden = next !== "paused";
        var hint = el.querySelector(".demo-hint");
        if (hint) {
            hint.textContent = next === "paused"
                ? "当前网络较慢或省流模式开启，点击按钮加载示例。"
                : "首次打开需要加载可交互示例运行时，不影响上方文档阅读。";
        }
        var spinner = el.querySelector(".demo-spinner");
        if (spinner) spinner.hidden = next === "paused";
        if (statusEl()) {
            if (next === "paused") statusEl().textContent = "示例尚未加载";
            else if (next === "queued" || next === "loading") statusEl().textContent = "应用资源正在拉取中...";
        }
    }

    function shouldPause() {
        var c = navigator.connection;
        if (!c) return false;
        return c.saveData === true || c.effectiveType === "slow-2g" || c.effectiveType === "2g";
    }

    function banner(text) {
        var node = document.createElement("div");
        node.className = "banner";
        node.textContent = text;
        document.body.insertBefore(node, document.body.firstChild.nextSibling);
    }

    function loadScript(url, name) {
        return new Promise(function (resolve, reject) {
            var s = document.createElement("script");
            var timer = setTimeout(function () {
                cleanup();
                reject(new Error(name + " timeout"));
            }, 8000);
            function cleanup() {
                clearTimeout(timer);
                s.onload = null;
                s.onerror = null;
                if (s.parentNode) s.parentNode.removeChild(s);
            }
            s.src = url;
            s.async = false;
            s.onload = function () { cleanup(); resolve(name); };
            s.onerror = function () { cleanup(); reject(new Error(name + " :: " + url)); };
            document.head.appendChild(s);
        });
    }

    function loadAny(urls, name) {
        var i = 0;
        function next() {
            if (i >= urls.length) return Promise.reject(new Error(name + " unavailable"));
            return loadScript(urls[i++], name).catch(next);
        }
        return next();
    }

    function sequence(list) {
        return list.reduce(function (chain, item) {
            return chain.then(function () { return loadAny(item.urls, item.name); });
        }, Promise.resolve());
    }

    function withTimeout(promise, ms) {
        return new Promise(function (resolve, reject) {
            var timer = setTimeout(function () { reject(new Error("runtime timeout")); }, ms);
            promise.then(function (value) { clearTimeout(timer); resolve(value); }, function (err) {
                clearTimeout(timer);
                reject(err);
            });
        });
    }

    var plan = preferLocal ? [
        { name: "react", urls: [LOCAL.react] },
        { name: "react-dom", urls: [LOCAL.reactDom] },
        { name: "auipage-react", urls: [LOCAL.lib] }
    ] : [
        { name: "react", urls: CDN.react },
        { name: "react-dom", urls: CDN.reactDom },
        { name: "auipage-react", urls: CDN.lib }
    ];

    function ensureDeps() {
        if (depsReady) return Promise.resolve();
        return withTimeout(sequence(plan), 26000).then(function () { depsReady = true; });
    }

    function ensureDemo() {
        if (demoReady) return Promise.resolve();
        return loadScript(new URL(base + demo, document.baseURI).href, "demos").then(function () {
            demoReady = true;
        });
    }

    function loadNow() {
        if (loading || done) return;
        loading = true;
        setState("loading");
        ensureDeps()
            .then(ensureDemo)
            .then(function () {
                if (!window.AuiDemo || typeof window.AuiDemo.mount !== "function") {
                    throw new Error("AuiDemo.mount missing");
                }
                var target = el.querySelector("[data-demo-mount]") || el;
                return window.AuiDemo.mount(target);
            })
            .then(function () {
                done = true;
                loading = false;
                setState("ready");
            })
            .catch(function (err) {
                loading = false;
                console.error("[docs] demo failed:", err);
                setState("error");
            });
    }

    function start() {
        if (started || done) return;
        started = true;
        if (shouldPause()) {
            setState("paused");
            return;
        }
        setState("queued");
        if (window.requestIdleCallback) {
            window.requestIdleCallback(loadNow, { timeout: 2500 });
        } else {
            setTimeout(loadNow, 350);
        }
    }

    el.addEventListener("click", function (e) {
        var btn = e.target.closest ? e.target.closest("[data-demo-retry], [data-demo-force]") : null;
        if (!btn) return;
        if (btn.hasAttribute("data-demo-force")) started = true;
        loadNow();
    });

    if (location.protocol === "file:") {
        setState("error");
        banner("当前是 file:// 打开：组件需要 React 与 IIFE 产物，请在项目根起一个静态服务。");
        return;
    }

    if (!("IntersectionObserver" in window)) {
        setTimeout(start, 900);
        return;
    }

    var io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
                io.disconnect();
                start();
                return;
            }
        }
    }, { rootMargin: "600px 0px", threshold: 0 });

    io.observe(el);
})();

/* ============================================================
   营造 · 中国古建筑文化站   交互脚本
   作者：计算机科学与技术（专升本）17班  何鑫
   说明：原生 JavaScript，无任何依赖。包含导航、滚动显现、
        数字滚动、图片灯箱、背景音乐、表单校验等交互。
   ============================================================ */
(function () {
    "use strict";

    /* ---------- 1. 顶部导航：滚动变色 ---------- */
    var header = document.querySelector(".site-header");
    var backtop = document.querySelector(".backtop");

    function onScroll() {
        var y = window.pageYOffset || document.documentElement.scrollTop;
        if (header) {
            header.classList.toggle("is-solid", y > 60);
        }
        if (backtop) {
            backtop.classList.toggle("is-show", y > 600);
        }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- 2. 移动端菜单 ---------- */
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.querySelector(".nav");
    if (toggle && nav) {
        toggle.addEventListener("click", function () {
            var open = nav.classList.toggle("is-open");
            toggle.classList.toggle("is-open", open);
            document.body.style.overflow = open ? "hidden" : "";
        });
        nav.addEventListener("click", function (e) {
            if (e.target.tagName === "A") {
                nav.classList.remove("is-open");
                toggle.classList.remove("is-open");
                document.body.style.overflow = "";
            }
        });
    }

    /* ---------- 3. 滚动显现 ---------- */
    var revealItems = document.querySelectorAll(".reveal");
    if (revealItems.length) {
        if ("IntersectionObserver" in window) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-in");
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
            revealItems.forEach(function (el) { io.observe(el); });
        } else {
            revealItems.forEach(function (el) { el.classList.add("is-in"); });
        }
    }

    /* ---------- 4. 数字增长动画 ---------- */
    var counters = document.querySelectorAll("[data-count]");
    if (counters.length && "IntersectionObserver" in window) {
        var cio = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                var target = parseFloat(el.getAttribute("data-count"));
                var decimal = (el.getAttribute("data-count").split(".")[1] || "").length;
                var start = null;
                var dur = 1400;

                function step(ts) {
                    if (!start) start = ts;
                    var p = Math.min((ts - start) / dur, 1);
                    // 缓出曲线，收尾更自然
                    var eased = 1 - Math.pow(1 - p, 3);
                    el.textContent = (target * eased).toFixed(decimal);
                    if (p < 1) requestAnimationFrame(step);
                    else el.textContent = target.toFixed(decimal);
                }
                requestAnimationFrame(step);
                cio.unobserve(el);
            });
        }, { threshold: 0.5 });
        counters.forEach(function (el) { cio.observe(el); });
    }

    /* ---------- 5. 图片灯箱 ---------- */
    var lightbox = document.querySelector(".lightbox");
    if (lightbox) {
        var lbImg = lightbox.querySelector("img");
        var lbCap = lightbox.querySelector(".lightbox__cap");
        var items = document.querySelectorAll(".gal-item");

        function openBox(item) {
            var img = item.querySelector("img");
            lbImg.src = img.getAttribute("src");
            lbImg.alt = img.getAttribute("alt") || "";
            lbCap.textContent = item.getAttribute("data-cap") || "";
            lightbox.classList.add("is-open");
            document.body.style.overflow = "hidden";
        }
        function closeBox() {
            lightbox.classList.remove("is-open");
            document.body.style.overflow = "";
        }

        items.forEach(function (item) {
            item.addEventListener("click", function () { openBox(item); });
        });
        lightbox.addEventListener("click", function (e) {
            if (e.target === lightbox || e.target.classList.contains("lightbox__close")) closeBox();
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") closeBox();
        });
    }

    /* ---------- 6. 背景音乐开关 ---------- */
    var bgm = document.getElementById("bgm");
    var audioBtn = document.querySelector(".audio-btn");
    if (bgm && audioBtn) {
        bgm.volume = 0.35;
        audioBtn.addEventListener("click", function () {
            if (bgm.paused) {
                bgm.play().then(function () {
                    audioBtn.classList.add("is-playing");
                    audioBtn.querySelector("em").textContent = "音乐 开";
                }).catch(function () {
                    audioBtn.querySelector("em").textContent = "点击播放";
                });
            } else {
                bgm.pause();
                audioBtn.classList.remove("is-playing");
                audioBtn.querySelector("em").textContent = "音乐 关";
            }
        });
    }

    /* ---------- 7. 回到顶部 ---------- */
    if (backtop) {
        backtop.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    /* ---------- 8. 参观预约表单校验 ---------- */
    var form = document.getElementById("visit-form");
    if (form) {
        var msg = form.querySelector(".form-msg");

        function show(text, isError) {
            msg.textContent = text;
            msg.classList.add("is-show");
            msg.classList.toggle("is-error", !!isError);
        }

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var name = form.elements.name.value.trim();
            var email = form.elements.email.value.trim();
            var date = form.elements.date.value;
            var emailOk = /^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(email);

            if (name.length < 2) {
                show("请填写真实的姓名，至少 2 个字。", true);
                form.elements.name.focus();
                return;
            }
            if (!emailOk) {
                show("邮箱格式好像不太对，请检查后再提交。", true);
                form.elements.email.focus();
                return;
            }
            if (!date) {
                show("请选择计划参观的日期。", true);
                form.elements.date.focus();
                return;
            }
            show("提交成功，感谢 " + name + "！我们会在两个工作日内把《营造参访手册》发送到 " + email + "。", false);
            form.reset();
        });
    }

    /* ---------- 9. 页脚年份自动更新 ---------- */
    var yearEl = document.getElementById("year");
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    /* ---------- 10. 根据当前文件名高亮导航 ---------- */
    var page = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav a").forEach(function (a) {
        var href = a.getAttribute("href");
        if (href === page) a.classList.add("is-active");
    });
})();

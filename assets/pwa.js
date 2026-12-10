(function () {
    const standalone =
        window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    const isIos =
        /iphone|ipad|ipod/i.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    let deferredPrompt = null;
    let button = null;

    function toast(message) {
        if (window.QuranAccount && typeof window.QuranAccount.toast === "function") {
            window.QuranAccount.toast(message);
        }
    }

    function hideButton() {
        if (button) {
            button.hidden = true;
        }
    }

    function showButton() {
        if (button && !standalone) {
            button.hidden = false;
        }
    }

    function install() {
        if (deferredPrompt) {
            const prompt = deferredPrompt;
            deferredPrompt = null;
            prompt.prompt();
            prompt.userChoice
                .then(function (choice) {
                    if (choice && choice.outcome === "accepted") {
                        hideButton();
                        toast("Aplikasi berhasil dipasang");
                    } else {
                        showButton();
                    }
                })
                .catch(function () {
                    showButton();
                });
            return;
        }
        if (isIos) {
            toast("Buka menu Bagikan, lalu pilih Tambahkan ke Layar Utama");
        } else {
            toast("Gunakan menu browser untuk memasang aplikasi ini");
        }
    }

    function createButton() {
        const menu = document.getElementById("menu-button");
        if (!menu || !menu.parentNode) {
            return;
        }
        const actions = document.createElement("div");
        actions.className = "header-actions";
        button = document.createElement("button");
        button.type = "button";
        button.className = "install-button";
        button.hidden = true;
        button.title = "Install aplikasi Al-Qur'an";
        button.setAttribute("aria-label", "Install aplikasi Al-Qur'an");
        button.innerHTML =
            '<span class="install-label">Install<span class="install-quran"> Qur\'an</span></span>' +
            '<span class="ic ic-download" aria-hidden="true"></span>';
        button.addEventListener("click", install);
        menu.parentNode.insertBefore(actions, menu);
        actions.appendChild(button);
        actions.appendChild(menu);
        if (deferredPrompt || isIos) {
            showButton();
        }
    }

    window.addEventListener("beforeinstallprompt", function (event) {
        event.preventDefault();
        deferredPrompt = event;
        showButton();
    });

    window.addEventListener("appinstalled", function () {
        deferredPrompt = null;
        hideButton();
    });

    if ("serviceWorker" in navigator) {
        window.addEventListener("load", function () {
            navigator.serviceWorker.register("/sw.js").catch(function () {});
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", createButton);
    } else {
        createButton();
    }
})();

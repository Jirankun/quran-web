(function () {
    const menuButton = document.getElementById("menu-button");
    if (!menuButton || !window.Quran) {
        return;
    }

    const layer = document.createElement("div");
    const isReader = Boolean(document.getElementById("reader"));
    const escapeHtml = window.Quran.escapeHtml;
    const infoPath = isReader ? "../informasi/" : "./informasi/";
    layer.className = "menu-layer";
    layer.innerHTML =
        '<div class="menu-dropdown" hidden>' +
        '<div class="menu-view menu-main">' +
        '<button class="menu-item" type="button" data-menu-view="random"><span class="ic ic-reset" aria-hidden="true"></span><span>Acak Ayat</span></button>' +
        '<button class="menu-item" type="button" data-menu-view="search"><span class="ic ic-search" aria-hidden="true"></span><span>Cari</span></button>' +
        '<button class="menu-item" type="button" data-menu-view="bookmarks"><span class="ic ic-bookmarks" aria-hidden="true"></span><span>Bookmark</span></button>' +
        '<button class="menu-item" type="button" data-menu-view="settings"><span class="ic ic-settings" aria-hidden="true"></span><span>Pengaturan</span></button>' +
        '<a class="menu-item" href="' +
        infoPath +
        '"><span class="ic ic-information" aria-hidden="true"></span><span>Info</span></a>' +
        "</div>" +
        '<div class="menu-view menu-bookmarks" hidden>' +
        '<p class="menu-title">Bookmark</p>' +
        '<ul class="bookmark-list" id="bookmark-list"></ul>' +
        '<p class="menu-hint" id="bookmark-hint"></p>' +
        "</div>" +
        "</div>" +
        '<div class="key-backdrop" id="key-backdrop" hidden>' +
        '<section class="key-dialog" role="dialog" aria-modal="true" aria-label="Kunci identitas">' +
        '<h2 class="key-title" id="key-title">Kunci identitas</h2>' +
        '<p class="key-text" id="key-text"></p>' +
        '<form class="key-form" id="key-form" novalidate>' +
        '<textarea class="key-input" id="key-input" rows="1" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Kata kunci" aria-label="Kata kunci"></textarea>' +
        '<p class="key-hint" id="key-hint" role="status"></p>' +
        '<div class="key-actions">' +
        '<button class="key-submit" id="key-submit" type="submit">Buka</button>' +
        '<button class="key-cancel" id="key-cancel" type="button">Batal</button>' +
        "</div>" +
        "</form>" +
        '<div class="key-blocked" id="key-blocked" hidden>' +
        '<p class="key-blocked-text" id="key-blocked-text"></p>' +
        '<a class="key-report" id="key-report" href="mailto:jirankun@proton.me">Lapor</a>' +
        "</div>" +
        "</section>" +
        "</div>" +
        '<div class="settings-backdrop" hidden>' +
        '<section class="settings-popup" role="dialog" aria-modal="true" aria-label="Pengaturan">' +
        '<div class="settings-head"><h2 class="settings-title">Pengaturan</h2></div>' +
        '<div class="settings-body">' +
        '<p class="settings-label">Akun</p>' +
        '<div class="account-panel">' +
        '<div class="account-signed" id="account-signed" hidden>' +
        '<span class="ic ic-person account-signed-icon" aria-hidden="true"></span>' +
        '<span class="account-signed-name" id="account-signed-name"></span>' +
        '<button class="account-logout" id="account-logout" type="button">Keluar</button>' +
        "</div>" +
        '<form class="account-form" id="account-form">' +
        '<input class="account-input" id="account-input" type="text" maxlength="40" autocomplete="off" autocapitalize="words" placeholder="Nama Identitas" aria-label="Nama Identitas">' +
        '<button class="account-submit" id="account-submit" type="submit">Masuk</button>' +
        "</form>" +
        '<p class="account-warning" id="account-warning" hidden>Mohon jangan gunakan alamat Email</p>' +
        '<p class="account-hint" id="account-hint">Identitas dipakai untuk menyimpan bookmark dan bacaan terakhir.</p>' +
        "</div>" +
        '<p class="settings-label settings-label-gap">Mode</p>' +
        '<div class="mode-group" role="group" aria-label="Mode baca">' +
        '<button class="mode-option is-active" type="button" data-mode="baca" aria-pressed="true">Baca</button>' +
        '<button class="mode-option" type="button" data-mode="hafalan" aria-pressed="false">Hafalan</button>' +
        "</div>" +
        '<div class="hafalan-options" hidden>' +
        '<button class="switch-row" type="button" id="switch-arab" aria-pressed="false">' +
        "<span>Sembunyikan Arab</span>" +
        '<span class="switch-track" aria-hidden="true"></span>' +
        "</button>" +
        '<button class="switch-row" type="button" id="switch-translation" aria-pressed="false">' +
        "<span>Sembunyikan terjemahan</span>" +
        '<span class="switch-track" aria-hidden="true"></span>' +
        "</button>" +
        "</div>" +
        '<p class="settings-label settings-label-gap">Tampilan</p>' +
        '<button class="settings-action" id="open-size" type="button">Atur ukuran huruf</button>' +
        "</div>" +
        '<div class="settings-foot"><button class="settings-close" id="settings-close" type="button">Tutup</button></div>' +
        "</section>" +
        "</div>" +
        '<div class="size-backdrop" hidden>' +
        '<section class="size-sheet" role="dialog" aria-modal="true" aria-label="Atur ukuran huruf">' +
        '<div class="size-head">' +
        '<button class="size-back" id="size-back" type="button" aria-label="Kembali">' +
        '<span class="ic ic-chevron-back" aria-hidden="true"></span>' +
        "</button>" +
        '<h2 class="size-title">Atur ukuran huruf</h2>' +
        "</div>" +
        '<div class="size-tabs" role="tablist" aria-label="Bagian ukuran huruf">' +
        '<button class="size-tab is-active" type="button" role="tab" data-size-tab="arab" aria-selected="true">Arab</button>' +
        '<button class="size-tab" type="button" role="tab" data-size-tab="translation" aria-selected="false">Arti</button>' +
        '<button class="size-tab" type="button" role="tab" data-size-tab="tafsir" aria-selected="false">Tafsir</button>' +
        "</div>" +
        '<div class="size-body">' +
        '<div class="size-slider-row">' +
        '<div class="size-control">' +
        '<div class="size-ticks" id="size-ticks" aria-hidden="true"></div>' +
        '<input id="size-range" class="size-range" type="range" min="28" max="48" step="2" aria-label="Ukuran arab">' +
        "</div>" +
        '<span class="size-value" id="size-value"></span>' +
        "</div>" +
        "</div>" +
        "</section>" +
        "</div>" +
        '<div class="random-backdrop" hidden>' +
        '<section class="random-dialog" role="dialog" aria-modal="true" aria-label="Acak Ayat">' +
        '<button class="random-close" id="random-close" type="button" aria-label="Tutup">' +
        '<span class="ic ic-close" aria-hidden="true"></span>' +
        "</button>" +
        '<div class="random-spinner" id="random-spinner" aria-hidden="true">' +
        '<span class="random-ring"></span>' +
        '<span class="ic ic-reset random-rest"></span>' +
        "</div>" +
        '<p class="random-text" id="random-text">Mencari ayat...</p>' +
        '<div class="random-actions" id="random-actions">' +
        '<button class="random-open" id="random-open" type="button">Buka</button>' +
        '<button class="random-again" id="random-again" type="button">Acak lagi</button>' +
        "</div>" +
        "</section>" +
        "</div>" +
        '<div class="search-backdrop" hidden>' +
        '<section class="search-panel" role="dialog" aria-modal="true" aria-label="Cari">' +
        '<div class="search-head">' +
        '<h2 class="search-title">Cari</h2>' +
        '<button class="search-close" id="search-close" type="button" aria-label="Tutup">' +
        '<span class="ic ic-close" aria-hidden="true"></span>' +
        "</button>" +
        "</div>" +
        '<div class="search-body">' +
        '<input class="search-input" id="search-input" type="search" autocomplete="off" placeholder="Yasin, 36, atau Yasin.01" aria-label="Cari surah atau ayat">' +
        '<p class="search-hint" id="search-hint">Contoh:<br><strong>Yasin</strong> — nama surah<br><strong>36</strong> — nomor surah<br><strong>36.1</strong> atau <strong>Yasin.01</strong> — surah + ayat</p>' +
        '<ul class="search-results" id="search-results"></ul>' +
        "</div>" +
        "</section>" +
        "</div>";
    document.body.appendChild(layer);

    const dropdown = layer.querySelector(".menu-dropdown");
    const mainView = layer.querySelector(".menu-main");
    const bookmarksView = layer.querySelector(".menu-bookmarks");
    const bookmarkList = layer.querySelector("#bookmark-list");
    const bookmarkHint = layer.querySelector("#bookmark-hint");
    const searchBackdrop = layer.querySelector(".search-backdrop");
    const searchClose = layer.querySelector("#search-close");
    const searchInput = layer.querySelector("#search-input");
    const searchHint = layer.querySelector("#search-hint");
    const searchResults = layer.querySelector("#search-results");
    const backdrop = layer.querySelector(".settings-backdrop");
    const settingsClose = layer.querySelector("#settings-close");
    const hafalanOptions = layer.querySelector(".hafalan-options");
    const toggleArab = layer.querySelector("#switch-arab");
    const toggleTranslation = layer.querySelector("#switch-translation");
    const openSizeButton = layer.querySelector("#open-size");
    const sizeBackdrop = layer.querySelector(".size-backdrop");
    const sizeBack = layer.querySelector("#size-back");
    const sizeTabs = layer.querySelectorAll(".size-tab");
    const sizeRange = layer.querySelector("#size-range");
    const sizeTicks = layer.querySelector("#size-ticks");
    const sizeValue = layer.querySelector("#size-value");
    const randomBackdrop = layer.querySelector(".random-backdrop");
    const randomClose = layer.querySelector("#random-close");
    const randomSpinner = layer.querySelector("#random-spinner");
    const randomText = layer.querySelector("#random-text");
    const randomOpen = layer.querySelector("#random-open");
    const randomAgain = layer.querySelector("#random-again");
    const accountSigned = layer.querySelector("#account-signed");
    const accountSignedName = layer.querySelector("#account-signed-name");
    const accountForm = layer.querySelector("#account-form");
    const accountInput = layer.querySelector("#account-input");
    const accountSubmit = layer.querySelector("#account-submit");
    const accountLogout = layer.querySelector("#account-logout");
    const accountHint = layer.querySelector("#account-hint");
    const accountWarning = layer.querySelector("#account-warning");
    const keyBackdrop = layer.querySelector("#key-backdrop");
    const keyTitle = layer.querySelector("#key-title");
    const keyText = layer.querySelector("#key-text");
    const keyForm = layer.querySelector("#key-form");
    const keyInput = layer.querySelector("#key-input");
    const keyHint = layer.querySelector("#key-hint");
    const keySubmit = layer.querySelector("#key-submit");
    const keyCancel = layer.querySelector("#key-cancel");
    const keyBlocked = layer.querySelector("#key-blocked");
    const keyBlockedText = layer.querySelector("#key-blocked-text");
    const keyReport = layer.querySelector("#key-report");
    const modeButtons = layer.querySelectorAll(".mode-option");

    const sizeFields = {
        arab: { label: "Ukuran arab", min: 28, max: 48, step: 2 },
        translation: { label: "Ukuran arti", min: 16, max: 30, step: 1 },
        tafsir: { label: "Ukuran tafsir", min: 16, max: 30, step: 1 },
    };
    let activeSizeField = "arab";
    let lastVibrate = 0;

    const STORAGE_KEY = "quran-settings";
    const defaults = {
        mode: "baca",
        arab: 34,
        translation: 22,
        tafsir: 20,
        blurArab: true,
        blurTranslation: true,
    };

    function clamp(value, min, max, fallback) {
        const number = Number(value);
        if (!Number.isFinite(number)) {
            return fallback;
        }
        return Math.min(max, Math.max(min, Math.round(number)));
    }

    function loadSettings() {
        const loaded = {};
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const data = JSON.parse(raw);
                if (data && typeof data === "object") {
                    if (data.mode === "hafalan" || data.mode === "baca") {
                        loaded.mode = data.mode;
                    }
                    loaded.arab = clamp(data.arab, 28, 48, defaults.arab);
                    loaded.translation = clamp(data.translation, 16, 30, defaults.translation);
                    loaded.tafsir = clamp(data.tafsir, 16, 30, defaults.tafsir);
                    loaded.blurArab = Boolean(data.blurArab);
                    loaded.blurTranslation = Boolean(data.blurTranslation);
                }
            }
        } catch (error) {
            loaded.mode = defaults.mode;
        }
        const settings = {
            mode: loaded.mode || defaults.mode,
            arab: loaded.arab || defaults.arab,
            translation: loaded.translation || defaults.translation,
            tafsir: loaded.tafsir || defaults.tafsir,
            blurArab: Boolean(loaded.blurArab),
            blurTranslation: Boolean(loaded.blurTranslation),
        };
        if (!settings.blurArab && !settings.blurTranslation) {
            settings.blurArab = true;
            settings.blurTranslation = true;
        }
        return settings;
    }

    const settings = loadSettings();

    function saveSettings() {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        } catch (error) {
            return;
        }
    }

    function applySizeField() {
        const field = sizeFields[activeSizeField];
        const value = settings[activeSizeField];
        const steps = Math.round((field.max - field.min) / field.step);
        const fill = steps === 0 ? 100 : ((value - field.min) / (field.max - field.min)) * 100;

        sizeRange.min = String(field.min);
        sizeRange.max = String(field.max);
        sizeRange.step = String(field.step);
        sizeRange.value = String(value);
        sizeRange.setAttribute("aria-label", field.label);
        sizeRange.style.setProperty("--fill", fill + "%");
        sizeValue.textContent = value + " px";

        let ticks = "";
        for (let i = 0; i <= steps; i += 1) {
            ticks += '<span class="size-tick"></span>';
        }
        sizeTicks.innerHTML = ticks;

        sizeTabs.forEach(function (tab) {
            const active = tab.getAttribute("data-size-tab") === activeSizeField;
            tab.classList.toggle("is-active", active);
            tab.setAttribute("aria-selected", String(active));
        });
    }

    function applySettings() {
        const hafalan = settings.mode === "hafalan";
        document.documentElement.style.setProperty("--arab-size", settings.arab + "px");
        document.documentElement.style.setProperty("--translation-size", settings.translation + "px");
        document.documentElement.style.setProperty("--tafsir-size", settings.tafsir + "px");
        document.body.classList.toggle("hafalan-mode", hafalan);
        document.body.classList.toggle("hafalan-arab", hafalan && settings.blurArab);
        document.body.classList.toggle("hafalan-terjemahan", hafalan && settings.blurTranslation);

        if (!hafalan) {
            document.querySelectorAll(".ayah.arab-open, .ayah.translation-open").forEach(function (ayah) {
                ayah.classList.remove("arab-open");
                ayah.classList.remove("translation-open");
            });
        } else {
            if (!settings.blurArab) {
                document.querySelectorAll(".ayah.arab-open").forEach(function (ayah) {
                    ayah.classList.remove("arab-open");
                });
            }
            if (!settings.blurTranslation) {
                document.querySelectorAll(".ayah.translation-open").forEach(function (ayah) {
                    ayah.classList.remove("translation-open");
                });
            }
        }

        hafalanOptions.hidden = !hafalan;
        const bothHidden = settings.blurArab && settings.blurTranslation;
        toggleArab.setAttribute("aria-pressed", String(settings.blurArab));
        toggleTranslation.setAttribute("aria-pressed", String(settings.blurTranslation));
        toggleArab.disabled = !bothHidden && settings.blurArab;
        toggleTranslation.disabled = !bothHidden && settings.blurTranslation;
        applySizeField();

        modeButtons.forEach(function (button) {
            const active = button.getAttribute("data-mode") === settings.mode;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
        });

        document.querySelectorAll(".arab-eye, .translation-eye").forEach(function (eye) {
            const type = eye.getAttribute("data-reveal");
            const block = eye.closest(".ayah");
            const open = Boolean(block && block.classList.contains(type + "-open"));
            const label = type === "arab" ? "teks Arab" : "terjemahan";
            eye.querySelector(".ic").className = "ic " + (open ? "ic-eye-off" : "ic-eye");
            eye.setAttribute("aria-pressed", String(open));
            eye.setAttribute("aria-label", (open ? "Sembunyikan " : "Tampilkan ") + label + " ayat ini");
        });
    }

    function positionMenu() {
        const header = document.querySelector(".site-header");
        if (!header) {
            return;
        }
        const headerRect = header.getBoundingClientRect();
        const buttonRect = menuButton.getBoundingClientRect();
        dropdown.style.top = Math.max(0, headerRect.bottom) + "px";
        dropdown.style.right = Math.max(0, document.documentElement.clientWidth - buttonRect.right) + "px";
    }

    function openMenu() {
        positionMenu();
        dropdown.hidden = false;
        menuButton.setAttribute("aria-expanded", "true");
        mainView.hidden = false;
        bookmarksView.hidden = true;
    }

    function closeMenu() {
        dropdown.hidden = true;
        menuButton.setAttribute("aria-expanded", "false");
    }

    window.addEventListener(
        "scroll",
        function () {
            if (!dropdown.hidden) {
                positionMenu();
            }
        },
        { passive: true },
    );

    window.addEventListener("resize", function () {
        if (!dropdown.hidden) {
            positionMenu();
        }
    });

    function openSettings() {
        closeMenu();
        backdrop.hidden = false;
        applySettings();
        syncAccountUI();
        settingsClose.focus();
    }

    const EMAIL_PATTERN = /[^\s@]+@[^\s@]+\.[^\s@]+/;

    function updateAccountWarning() {
        const isEmail = EMAIL_PATTERN.test(accountInput.value);
        accountWarning.hidden = !isEmail;
        return isEmail;
    }

    const REPORT_EMAIL = "jirankun@proton.me";
    let keyMode = "unlock";
    let keyName = "";

    function formatBlockedAt(value) {
        const time = Date.parse(String(value || ""));
        if (!time) {
            return "waktu tidak tercatat";
        }
        try {
            return new Date(time).toLocaleString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            });
        } catch (error) {
            return "waktu tidak tercatat";
        }
    }

    function growKeyInput() {
        keyInput.style.height = "auto";
        keyInput.style.height = Math.min(132, keyInput.scrollHeight || 0) + "px";
    }

    function openKeyPrompt(mode, name) {
        keyMode = mode;
        keyName = name;
        keyBackdrop.hidden = false;
        keyForm.hidden = false;
        keyBlocked.hidden = true;
        keyInput.value = "";
        keyHint.textContent = "";
        if (mode === "create") {
            keyTitle.textContent = "Buat kunci identitas";
            keyText.textContent =
                'Identitas "' +
                name +
                '" belum dikunci. Buat kata kunci 10–20 karakter agar hanya kamu yang bisa mengubah data ini.';
            keyInput.placeholder = "Kata kunci baru (10–20 karakter)";
            keySubmit.textContent = "Simpan kunci";
        } else {
            keyTitle.textContent = "Identitas sudah dimiliki";
            keyText.textContent = 'Identitas "' + name + '" sudah dimiliki. Verifikasi jika ini Anda.';
            keyInput.placeholder = "Kata kunci identitas";
            keySubmit.textContent = "Buka";
        }
        keySubmit.disabled = false;
        growKeyInput();
        window.setTimeout(function () {
            keyInput.focus();
        }, 0);
    }

    function openBlocked(name, blockedAt) {
        keyMode = "unlock";
        keyName = name;
        keyBackdrop.hidden = false;
        keyForm.hidden = true;
        keyBlocked.hidden = false;
        keyBlockedText.textContent =
            'Identitas "' +
            name +
            '" sudah di blokir pada "' +
            formatBlockedAt(blockedAt) +
            '" dikarenakan percobaan 5 kali berulang, silahkan Lapor ke admin.';
        keyReport.href =
            "mailto:" +
            REPORT_EMAIL +
            "?subject=" +
            encodeURIComponent("Lapor Blokir Identitas") +
            "&body=" +
            encodeURIComponent("Nama Identitas : " + name + "\n\nPermintaan : ");
        window.setTimeout(function () {
            keyReport.focus();
        }, 0);
    }

    function closeKeyPrompt() {
        keyBackdrop.hidden = true;
        keyInput.value = "";
        keyHint.textContent = "";
        growKeyInput();
    }

    function cancelKeyPrompt() {
        const wasCreate = keyMode === "create";
        closeKeyPrompt();
        if (wasCreate && window.QuranAccount) {
            Promise.resolve(window.QuranAccount.logout()).then(function (done) {
                if (done !== false) {
                    accountHint.textContent = "Kunci belum dibuat. Identitas tidak dipakai.";
                }
                syncAccountUI();
            });
        }
    }

    keyInput.addEventListener("input", function () {
        growKeyInput();
        if (keyHint.textContent) {
            keyHint.textContent = "";
        }
    });

    keyForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!window.QuranAccount) {
            return;
        }
        const secret = keyInput.value.trim();
        if (secret.length < 10) {
            keyHint.textContent = "Kata kunci minimal 10 karakter.";
            keyInput.focus();
            return;
        }
        if (secret.length > 20) {
            keyHint.textContent = "Kata kunci maksimal 20 karakter.";
            keyInput.focus();
            return;
        }
        keySubmit.disabled = true;
        keySubmit.textContent = "Memeriksa...";
        const action =
            keyMode === "create"
                ? window.QuranAccount.setKey(secret)
                : window.QuranAccount.unlock(keyName, secret);
        Promise.resolve(action)
            .then(function () {
                closeKeyPrompt();
                syncAccountUI();
                accountHint.classList.remove("is-error");
                accountHint.textContent =
                    keyMode === "create"
                        ? "Kunci identitas tersimpan."
                        : "Masuk sebagai " + keyName + ".";
            })
            .catch(function (error) {
                const data = error && error.data ? error.data : {};
                if (data.blocked) {
                    openBlocked(keyName, data.blockedAt);
                    return;
                }
                keyInput.value = "";
                growKeyInput();
                if (keyMode === "unlock" && typeof data.attemptsLeft === "number") {
                    keyHint.textContent = "Tersisa " + data.attemptsLeft + " percobaan.";
                } else {
                    keyHint.textContent = (error && error.message) || "Gagal. Coba lagi.";
                }
                keyInput.focus();
            })
            .finally(function () {
                keySubmit.disabled = false;
                keySubmit.textContent = keyMode === "create" ? "Simpan kunci" : "Buka";
            });
    });

    keyCancel.addEventListener("click", cancelKeyPrompt);

    function syncAccountUI() {
        const account = window.QuranAccount;
        const name = account ? account.getName() : "";
        const signed = Boolean(name);
        const online = navigator.onLine !== false;
        accountSigned.hidden = !signed;
        accountForm.hidden = signed;
        accountSignedName.textContent = name;
        accountLogout.disabled = !signed || !online;
        accountLogout.title = online ? "" : "Tidak bisa keluar saat offline";
        if (signed) {
            accountHint.classList.remove("is-error");
            accountHint.textContent = "Bookmark dan bacaan terakhir tersimpan untuk identitas ini.";
        } else {
            accountHint.classList.remove("is-error");
            accountHint.textContent = "Identitas dipakai untuk menyimpan bookmark dan bacaan terakhir.";
        }
    }

    function renderBookmarks() {
        const account = window.QuranAccount;
        const name = account ? account.getName() : "";
        const items = account ? account.getState().bookmarks : [];
        if (!name) {
            bookmarkList.innerHTML =
                '<li class="bookmark-item">' +
                '<span class="bookmark-login-text">login untuk menyimpan bookmark</span>' +
                '<button class="login-button" type="button">login</button>' +
                "</li>";
            bookmarkHint.textContent = "";
            return;
        }
        if (!items.length) {
            bookmarkList.innerHTML = "";
            bookmarkHint.textContent = "Belum ada bookmark. Tandai ayat dengan ikon bookmark.";
            return;
        }
        bookmarkHint.textContent = items.length + " dari 50 bookmark.";
        bookmarkList.innerHTML = items
            .map(function (item) {
                const surah = Quran.surahs[item.surah - 1];
                const surahName = surah ? surah[2] : "Surah " + item.surah;
                const href = account.ayahHref(item.surah, item.ayah);
                return (
                    '<li class="bookmark-item">' +
                    '<a class="bookmark-link" href="' +
                    href +
                    '">' +
                    '<span class="bookmark-name">' +
                    escapeHtml(surahName) +
                    "</span>" +
                    '<span class="bookmark-meta">Ayat ' +
                    item.ayah +
                    "</span>" +
                    "</a>" +
                    '<button class="bookmark-remove" type="button" data-bookmark-surah="' +
                    item.surah +
                    '" data-bookmark-ayah="' +
                    item.ayah +
                    '" aria-label="Hapus bookmark ' +
                    escapeHtml(surahName) +
                    " ayat " +
                    item.ayah +
                    '"><span class="ic ic-close" aria-hidden="true"></span></button>' +
                    "</li>"
                );
            })
            .join("");
    }

    function closeSettings() {
        backdrop.hidden = true;
        menuButton.focus();
    }

    function openSize() {
        backdrop.hidden = true;
        sizeBackdrop.hidden = false;
        applySettings();
        sizeBack.focus();
    }

    function closeSize() {
        sizeBackdrop.hidden = true;
        backdrop.hidden = false;
        applySettings();
        openSizeButton.focus();
    }

    let randomTarget = null;
    let randomTick = 0;
    let randomFinish = 0;

    function randomPick() {
        const surah = Quran.surahs[Math.floor(Math.random() * Quran.surahs.length)];
        const ayah = 1 + Math.floor(Math.random() * surah[3]);
        return { surah: surah[0], name: surah[2], ayah: ayah };
    }

    function randomLabel(item) {
        return item.name + " \u00b7 Ayat " + item.ayah;
    }

    function clearRandomTimers() {
        window.clearInterval(randomTick);
        window.clearTimeout(randomFinish);
        randomTick = 0;
        randomFinish = 0;
    }

    function setRandomButtonsDisabled(disabled) {
        randomOpen.disabled = disabled;
        randomAgain.disabled = disabled;
    }

    function startRandom() {
        clearRandomTimers();
        randomTarget = randomPick();
        setRandomButtonsDisabled(true);
        randomSpinner.classList.remove("is-done");
        randomSpinner.classList.add("is-spinning");
        randomText.textContent = "Mencari ayat...";
        randomTick = window.setInterval(function () {
            randomText.textContent = randomLabel(randomPick());
        }, 55);
        randomFinish = window.setTimeout(function () {
            clearRandomTimers();
            randomSpinner.classList.remove("is-spinning");
            randomSpinner.classList.add("is-done");
            randomText.textContent = randomLabel(randomTarget);
            setRandomButtonsDisabled(false);
        }, 1400);
    }

    function openRandom() {
        closeMenu();
        randomBackdrop.hidden = false;
        startRandom();
        randomClose.focus();
    }

    function closeRandom() {
        clearRandomTimers();
        randomBackdrop.hidden = true;
        randomSpinner.classList.remove("is-spinning");
        randomSpinner.classList.remove("is-done");
        menuButton.focus();
    }

    function currentReaderSurah() {
        return Number(new URLSearchParams(window.location.search).get("surah"));
    }

    function openRandomTarget() {
        if (!randomTarget) {
            return;
        }
        const target = randomTarget;
        if (
            isReader &&
            currentReaderSurah() === target.surah &&
            typeof Quran.focusAyah === "function" &&
            Quran.focusAyah(target.ayah)
        ) {
            closeRandom();
            window.history.pushState(
                null,
                "",
                "?surah=" + target.surah + "&ayah=" + target.ayah + "#ayah-" + target.ayah,
            );
            return;
        }
        closeRandom();
        window.location.href = isReader
            ? "?surah=" + target.surah + "&ayah=" + target.ayah + "#ayah-" + target.ayah
            : Quran.surahPath(target.surah, target.ayah);
    }

    function normalizeSearch(value) {
        return String(value)
            .toLowerCase()
            .replace(/['’`]/g, "")
            .replace(/-/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function resolveSurahByName(value) {
        const raw = String(value).trim();
        if (!raw) {
            return [];
        }
        if (/^\d{1,3}$/.test(raw)) {
            const number = Number(raw);
            return number >= 1 && number <= 114 ? [number] : [];
        }
        const normalized = normalizeSearch(raw);
        const compact = normalized.replace(/\s+/g, "");
        const exact = [];
        const partial = [];
        Quran.surahs.forEach(function (surah) {
            const latin = normalizeSearch(surah[2]);
            const latinCompact = latin.replace(/\s+/g, "");
            if (latin === normalized || latinCompact === compact) {
                exact.push(surah[0]);
            } else if (
                latin.indexOf(normalized) !== -1 ||
                latinCompact.indexOf(compact) !== -1 ||
                String(surah[1]).indexOf(raw) !== -1
            ) {
                partial.push(surah[0]);
            }
        });
        return exact.length ? exact : partial;
    }

    function searchRef(value) {
        const raw = String(value).trim();
        const numeric = raw.match(/^(\d{1,3})\s*[.:,\- ]\s*(\d{1,3})$/);
        if (numeric) {
            const surah = Number(numeric[1]);
            const ayah = Number(numeric[2]);
            if (surah < 1 || surah > 114) {
                return { error: "Nomor surah harus 1–114." };
            }
            const count = Quran.surahs[surah - 1][3];
            if (ayah < 1 || ayah > count) {
                return { error: "Surah " + surah + " hanya sampai ayat " + count + "." };
            }
            return { surah: surah, ayah: ayah };
        }
        const named = raw.match(/^(.+?)\s*[.:]\s*(\d{1,3})$/);
        if (!named) {
            return null;
        }
        const surahs = resolveSurahByName(named[1].trim());
        if (!surahs.length) {
            return { error: "Nama surah tidak ditemukan." };
        }
        if (surahs.length > 1) {
            return { error: "Nama surah lebih dari satu. Pilih salah satu.", matches: surahs };
        }
        const surah = surahs[0];
        const ayah = Number(named[2]);
        const count = Quran.surahs[surah - 1][3];
        if (ayah < 1 || ayah > count) {
            return { error: "Surah " + surah + " hanya sampai ayat " + count + "." };
        }
        return { surah: surah, ayah: ayah };
    }

    function searchSurahs(query) {
        const raw = String(query).trim();
        if (!raw) {
            return [];
        }
        if (/^\d{1,3}$/.test(raw)) {
            const number = Number(raw);
            if (number < 1 || number > 114) {
                return [];
            }
            const prefix = String(number);
            return Quran.surahs
                .filter(function (surah) {
                    return String(surah[0]).indexOf(prefix) === 0;
                })
                .slice(0, 30);
        }
        return resolveSurahByName(raw)
            .slice(0, 30)
            .map(function (number) {
                return Quran.surahs[number - 1];
            });
    }

    function searchResultRow(surah, ayah) {
        const data = Quran.surahs[surah - 1];
        const isAyah = Boolean(ayah);
        return (
            '<li><button class="search-result" type="button" data-surah="' +
            surah +
            '" data-ayah="' +
            (ayah || "") +
            '">' +
            '<span class="search-result-number">' +
            (isAyah ? surah + ":" + ayah : surah) +
            "</span>" +
            '<span class="search-result-copy">' +
            '<span class="search-result-name">' +
            escapeHtml(data[2]) +
            "</span>" +
            '<span class="search-result-meta">' +
            (isAyah ? "Ayat " + ayah + " dari " + data[3] : data[3] + " ayat") +
            "</span>" +
            "</span>" +
            '<span class="search-result-arabic" lang="ar" dir="rtl">' +
            escapeHtml(data[1]) +
            "</span>" +
            "</button></li>"
        );
    }

    function showSearchGuide() {
        searchHint.innerHTML =
            "Contoh:<br>" +
            "<strong>Yasin</strong> — nama surah<br>" +
            "<strong>36</strong> — nomor surah<br>" +
            "<strong>36.1</strong> atau <strong>Yasin.01</strong> — surah + ayat";
    }

    function renderSearch() {
        const value = searchInput.value.trim();
        if (!value) {
            showSearchGuide();
            searchResults.innerHTML = "";
            return;
        }
        const ref = searchRef(value);
        const surahs = searchSurahs(value);
        let html = "";
        let hint = "";
        if (ref && ref.error) {
            hint = ref.error;
            if (ref.matches && ref.matches.length) {
                html = ref.matches
                    .map(function (number) {
                        return searchResultRow(number, 0);
                    })
                    .join("");
            }
        } else if (ref) {
            html = searchResultRow(ref.surah, ref.ayah);
            hint = Quran.surahs[ref.surah - 1][2] + ", ayat " + ref.ayah + ".";
        } else if (surahs.length) {
            html = surahs
                .map(function (surah) {
                    return searchResultRow(surah[0], 0);
                })
                .join("");
            hint = surahs.length + " surah ditemukan.";
        } else if (/^\d{1,3}$/.test(value)) {
            hint = "Nomor surah harus 1–114.";
        } else {
            hint = "Tidak ditemukan. Coba nama surah, nomor surah, atau nama.ayat.";
        }
        searchHint.textContent = hint;
        searchResults.innerHTML = html;
    }

    function openSearch() {
        closeMenu();
        searchInput.value = "";
        renderSearch();
        searchBackdrop.hidden = false;
        searchInput.focus();
    }

    function closeSearch() {
        searchBackdrop.hidden = true;
        menuButton.focus();
    }

    function openSearchTarget(surah, ayah) {
        closeSearch();
        if (isReader && currentReaderSurah() === surah) {
            if (!ayah) {
                window.scrollTo(0, 0);
                window.history.pushState(null, "", "?surah=" + surah);
                return;
            }
            if (typeof Quran.focusAyah === "function" && Quran.focusAyah(ayah)) {
                window.history.pushState(
                    null,
                    "",
                    "?surah=" + surah + "&ayah=" + ayah + "#ayah-" + ayah,
                );
                return;
            }
        }
        window.location.href = isReader
            ? "?surah=" + surah + (ayah ? "&ayah=" + ayah + "#ayah-" + ayah : "")
            : Quran.surahPath(surah, ayah);
    }

    menuButton.addEventListener("click", function () {
        if (dropdown.hidden) {
            openMenu();
        } else {
            closeMenu();
        }
    });

    layer.querySelector('[data-menu-view="random"]').addEventListener("click", openRandom);

    layer.querySelector('[data-menu-view="search"]').addEventListener("click", openSearch);

    layer.querySelector('[data-menu-view="bookmarks"]').addEventListener("click", function () {
        mainView.hidden = true;
        bookmarksView.hidden = false;
        renderBookmarks();
    });

    layer.querySelector('[data-menu-view="settings"]').addEventListener("click", function () {
        openSettings();
    });

    randomClose.addEventListener("click", closeRandom);

    randomAgain.addEventListener("click", startRandom);

    randomOpen.addEventListener("click", openRandomTarget);

    searchClose.addEventListener("click", closeSearch);

    searchInput.addEventListener("input", renderSearch);

    searchInput.addEventListener("keydown", function (event) {
        if (event.key !== "Enter") {
            return;
        }
        event.preventDefault();
        const first = searchResults.querySelector(".search-result");
        if (first) {
            openSearchTarget(
                Number(first.getAttribute("data-surah")),
                Number(first.getAttribute("data-ayah")),
            );
        }
    });

    searchResults.addEventListener("click", function (event) {
        const item = event.target.closest(".search-result");
        if (!item) {
            return;
        }
        openSearchTarget(Number(item.getAttribute("data-surah")), Number(item.getAttribute("data-ayah")));
    });

    settingsClose.addEventListener("click", closeSettings);

    accountInput.addEventListener("input", updateAccountWarning);

    accountForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!window.QuranAccount) {
            return;
        }
        const name = accountInput.value.trim();
        if (!name) {
            accountInput.focus();
            return;
        }
        if (updateAccountWarning()) {
            accountInput.focus();
            return;
        }
        accountSubmit.disabled = true;
        accountSubmit.textContent = "Memeriksa...";
        accountHint.classList.remove("is-error");
        accountHint.textContent = "Memeriksa identitas...";
        window.QuranAccount.identify(name)
            .then(function (result) {
                accountInput.value = "";
                updateAccountWarning();
                syncAccountUI();
                if (result && result.status === "locked") {
                    accountHint.textContent = "Identitas dikunci. Masukkan kata kunci.";
                    openKeyPrompt("unlock", result.name || name);
                    return;
                }
                accountHint.textContent = "Masuk sebagai " + result.name + ".";
                if (result && result.needsKey) {
                    openKeyPrompt("create", result.name || name);
                }
            })
            .catch(function (error) {
                const data = error && error.data ? error.data : {};
                if (data.blocked) {
                    accountHint.classList.remove("is-error");
                    accountHint.textContent = "Identitas diblokir.";
                    openBlocked(name, data.blockedAt);
                    return;
                }
                accountHint.classList.add("is-error");
                accountHint.textContent =
                    error && error.message ? error.message : "Gagal masuk. Coba lagi.";
            })
            .finally(function () {
                accountSubmit.disabled = false;
                accountSubmit.textContent = "Masuk";
            });
    });

    accountLogout.addEventListener("click", function () {
        if (!window.QuranAccount || accountLogout.disabled) {
            return;
        }
        let loggedOut = false;
        let logoutError = false;
        accountLogout.disabled = true;
        accountLogout.textContent = "Keluar...";
        Promise.resolve(window.QuranAccount.logout())
            .then(function (done) {
                if (done === false) {
                    return;
                }
                loggedOut = true;
                accountInput.value = "";
                updateAccountWarning();
            })
            .catch(function () {
                logoutError = true;
            })
            .finally(function () {
                accountLogout.textContent = "Keluar";
                syncAccountUI();
                if (logoutError) {
                    accountHint.classList.add("is-error");
                    accountHint.textContent = "Gagal keluar. Coba lagi.";
                } else if (loggedOut) {
                    accountHint.textContent = "Kamu sudah keluar.";
                }
            });
    });

    window.addEventListener("online", syncAccountUI);

    window.addEventListener("offline", syncAccountUI);

    bookmarkList.addEventListener("click", function (event) {
        const remove = event.target.closest(".bookmark-remove");
        if (remove) {
            event.preventDefault();
            const surah = Number(remove.getAttribute("data-bookmark-surah"));
            const ayah = Number(remove.getAttribute("data-bookmark-ayah"));
            if (window.QuranAccount) {
                window.QuranAccount.toggleBookmark(surah, ayah);
            }
            return;
        }
        if (event.target.closest(".bookmark-link")) {
            closeMenu();
        }
    });

    document.addEventListener("account:changed", function () {
        syncAccountUI();
        renderBookmarks();
    });

    document.addEventListener("account:need-login", function () {
        openSettings();
        window.setTimeout(function () {
            accountInput.focus();
        }, 0);
    });

    modeButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            settings.mode = button.getAttribute("data-mode");
            applySettings();
            saveSettings();
        });
    });

    toggleArab.addEventListener("click", function () {
        if (toggleArab.disabled) {
            return;
        }
        settings.blurArab = !settings.blurArab;
        applySettings();
        saveSettings();
    });

    toggleTranslation.addEventListener("click", function () {
        if (toggleTranslation.disabled) {
            return;
        }
        settings.blurTranslation = !settings.blurTranslation;
        applySettings();
        saveSettings();
    });

    openSizeButton.addEventListener("click", openSize);

    sizeBack.addEventListener("click", closeSize);

    sizeTabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            activeSizeField = tab.getAttribute("data-size-tab");
            applySizeField();
        });
    });

    sizeRange.addEventListener("input", function () {
        const field = sizeFields[activeSizeField];
        const nextValue = clamp(sizeRange.value, field.min, field.max, defaults[activeSizeField]);
        const now = Date.now();
        if (
            nextValue !== settings[activeSizeField] &&
            now - lastVibrate > 30 &&
            typeof navigator !== "undefined" &&
            typeof navigator.vibrate === "function"
        ) {
            navigator.vibrate(10);
            lastVibrate = now;
        }
        settings[activeSizeField] = nextValue;
        applySettings();
        saveSettings();
    });

    document.addEventListener("click", function (event) {
        if (!dropdown.hidden && !dropdown.contains(event.target) && !menuButton.contains(event.target)) {
            closeMenu();
        }
        if (event.target === backdrop) {
            closeSettings();
        }
        if (event.target === searchBackdrop) {
            closeSearch();
        }
        if (event.target === sizeBackdrop) {
            closeSize();
        }
        if (event.target === keyBackdrop) {
            cancelKeyPrompt();
        }
        const eye = event.target.closest(".eye-button");
        if (eye) {
            const block = eye.closest(".ayah");
            const type = eye.getAttribute("data-reveal");
            if (block && type) {
                block.classList.toggle(type + "-open");
                applySettings();
            }
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape") {
            return;
        }
        if (!keyBackdrop.hidden) {
            cancelKeyPrompt();
        } else if (!sizeBackdrop.hidden) {
            closeSize();
        } else if (!searchBackdrop.hidden) {
            closeSearch();
        } else if (!backdrop.hidden) {
            closeSettings();
        } else if (!dropdown.hidden) {
            closeMenu();
        }
    });

    document.addEventListener("quran:rendered", applySettings);

    applySettings();
})();

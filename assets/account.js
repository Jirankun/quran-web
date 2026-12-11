(function () {
    const WORKER_URL = "https://quran-worker.zhyllanfyllah.my.id";
    const IDENTITY_KEY = "quran-identity";
    const TOKEN_KEY = "quran-session";
    const CACHE_KEY = "quran-account-state";
    const OUTBOX_KEY = "quran-account-outbox";
    const MAX_BOOKMARKS = 50;
    const isReader = Boolean(document.getElementById("reader"));

    let identity = "";
    let token = "";
    let account = { name: "", lastRead: null, bookmarks: [] };
    let outbox = { name: "", bookmarks: {}, lastRead: null };
    let flushPromise = null;
    let syncPromise = null;
    let toastTimer = 0;

    const escapeHtml = window.Quran.escapeHtml;

    function normalizeState(value, fallbackName) {
        const source = value && typeof value === "object" ? value : {};
        const last = source.lastRead;
        const lastRead =
            last && Number.isInteger(Number(last.surah)) && Number.isInteger(Number(last.ayah))
                ? { surah: Number(last.surah), ayah: Number(last.ayah), at: Number(last.at) || Date.now() }
                : null;
        const bookmarks = Array.isArray(source.bookmarks)
            ? source.bookmarks
                  .filter(function (item) {
                      return item && Number.isInteger(Number(item.surah)) && Number.isInteger(Number(item.ayah));
                  })
                  .map(function (item) {
                      return {
                          surah: Number(item.surah),
                          ayah: Number(item.ayah),
                          at: Number(item.at) || 0,
                      };
                  })
                  .slice(0, MAX_BOOKMARKS)
            : [];
        return {
            name: typeof source.name === "string" && source.name ? source.name : fallbackName || "",
            lastRead: lastRead,
            bookmarks: bookmarks,
        };
    }

    function emptyAccount() {
        return { name: "", lastRead: null, bookmarks: [] };
    }

    function emptyOutbox() {
        return { name: "", bookmarks: {}, lastRead: null };
    }

    function bookmarkKey(surah, ayah) {
        return surah + ":" + ayah;
    }

    function validBookmark(surah, ayah) {
        return (
            Number.isInteger(surah) &&
            surah >= 1 &&
            surah <= 114 &&
            Number.isInteger(ayah) &&
            ayah >= 1 &&
            ayah <= 300
        );
    }

    function hasPending() {
        return Boolean(identity && (outbox.lastRead || Object.keys(outbox.bookmarks).length));
    }

    function pendingRemovals() {
        const removed = {};
        Object.keys(outbox.bookmarks).forEach(function (key) {
            if (outbox.bookmarks[key] === "remove") {
                removed[key] = true;
            }
        });
        return removed;
    }

    function saveOutbox() {
        try {
            if (!identity || !hasPending()) {
                window.localStorage.removeItem(OUTBOX_KEY);
                return;
            }
            outbox.name = identity;
            window.localStorage.setItem(OUTBOX_KEY, JSON.stringify(outbox));
        } catch (error) {
            return;
        }
    }

    function loadOutbox() {
        outbox = emptyOutbox();
        if (!identity) {
            try {
                window.localStorage.removeItem(OUTBOX_KEY);
            } catch (error) {}
            return;
        }
        try {
            const raw = window.localStorage.getItem(OUTBOX_KEY);
            if (!raw) {
                return;
            }
            const data = JSON.parse(raw);
            if (!data || data.name !== identity) {
                window.localStorage.removeItem(OUTBOX_KEY);
                return;
            }
            const bookmarks = {};
            if (data.bookmarks && typeof data.bookmarks === "object") {
                Object.keys(data.bookmarks).forEach(function (key) {
                    const parts = key.split(":");
                    const surah = Number(parts[0]);
                    const ayah = Number(parts[1]);
                    const action = data.bookmarks[key];
                    if (validBookmark(surah, ayah) && (action === "add" || action === "remove")) {
                        bookmarks[bookmarkKey(surah, ayah)] = action;
                    }
                });
            }
            const last = data.lastRead;
            const surah = last ? Number(last.surah) : 0;
            const ayah = last ? Number(last.ayah) : 0;
            const lastRead = validBookmark(surah, ayah)
                ? { surah: surah, ayah: ayah, at: Number(last.at) || Date.now() }
                : null;
            outbox = { name: identity, bookmarks: bookmarks, lastRead: lastRead };
        } catch (error) {
            outbox = emptyOutbox();
            try {
                window.localStorage.removeItem(OUTBOX_KEY);
            } catch (ignore) {}
        }
    }

    function queueBookmark(surah, ayah, action) {
        if (outbox.name !== identity) {
            outbox = emptyOutbox();
        }
        outbox.bookmarks[bookmarkKey(surah, ayah)] = action;
        saveOutbox();
    }

    function queueLastRead(surah, ayah, at) {
        if (outbox.name !== identity) {
            outbox = emptyOutbox();
        }
        outbox.lastRead = { surah: surah, ayah: ayah, at: at };
        saveOutbox();
    }

    function applyOutbox() {
        if (!identity) {
            return;
        }
        if (outbox.lastRead) {
            account.lastRead = {
                surah: outbox.lastRead.surah,
                ayah: outbox.lastRead.ayah,
                at: outbox.lastRead.at,
            };
        }
        Object.keys(outbox.bookmarks).forEach(function (key) {
            const parts = key.split(":");
            const surah = Number(parts[0]);
            const ayah = Number(parts[1]);
            const action = outbox.bookmarks[key];
            if (!validBookmark(surah, ayah) || (action !== "add" && action !== "remove")) {
                return;
            }
            const index = account.bookmarks.findIndex(function (item) {
                return item.surah === surah && item.ayah === ayah;
            });
            if (action === "add" && index === -1) {
                account.bookmarks.unshift({ surah: surah, ayah: ayah, at: Date.now() });
            }
            if (action === "remove" && index !== -1) {
                account.bookmarks.splice(index, 1);
            }
        });
        account.bookmarks = account.bookmarks.slice(0, MAX_BOOKMARKS);
        saveCache();
    }

    function mergeServer(server, local, options) {
        const removed = (options && options.removed) || {};
        const map = {};
        server.bookmarks.concat(local.bookmarks).forEach(function (item) {
            const id = item.surah + ":" + item.ayah;
            if (removed[id]) {
                return;
            }
            if (!map[id] || map[id].at < item.at) {
                map[id] = item;
            }
        });
        const bookmarks = Object.keys(map)
            .map(function (id) {
                return map[id];
            })
            .sort(function (a, b) {
                return b.at - a.at;
            })
            .slice(0, MAX_BOOKMARKS);
        let lastRead = server.lastRead || local.lastRead || null;
        if (server.lastRead && local.lastRead && local.lastRead.at > server.lastRead.at) {
            lastRead = local.lastRead;
        }
        return {
            name: server.name || local.name || identity,
            lastRead: lastRead,
            bookmarks: bookmarks,
        };
    }

    function saveCache() {
        try {
            if (!identity) {
                window.localStorage.removeItem(CACHE_KEY);
                window.localStorage.removeItem(OUTBOX_KEY);
                return;
            }
            window.localStorage.setItem(CACHE_KEY, JSON.stringify(account));
        } catch (error) {
            return;
        }
    }

    function loadCache() {
        try {
            const storedIdentity = window.localStorage.getItem(IDENTITY_KEY);
            const storedToken = window.localStorage.getItem(TOKEN_KEY);
            if (!storedIdentity || !storedToken) {
                window.localStorage.removeItem(IDENTITY_KEY);
                window.localStorage.removeItem(TOKEN_KEY);
                window.localStorage.removeItem(CACHE_KEY);
                window.localStorage.removeItem(OUTBOX_KEY);
                return;
            }
            identity = storedIdentity;
            token = storedToken;
            const raw = window.localStorage.getItem(CACHE_KEY);
            if (raw) {
                account = normalizeState(JSON.parse(raw), identity);
            } else {
                account = normalizeState({ name: identity }, identity);
            }
        } catch (error) {
            identity = "";
            account = emptyAccount();
            outbox = emptyOutbox();
            try {
                window.localStorage.removeItem(CACHE_KEY);
                window.localStorage.removeItem(OUTBOX_KEY);
            } catch (ignore) {}
        }
    }

    async function api(path, options) {
        const init = {
            method: (options && options.method) || "GET",
            headers: {},
        };
        if (token) {
            init.headers.Authorization = "Bearer " + token;
        }
        if (options && options.body) {
            init.headers["Content-Type"] = "application/json";
            init.body = JSON.stringify(options.body);
        }
        const controller = typeof AbortController === "function" ? new AbortController() : null;
        let timer = 0;
        if (controller) {
            timer = window.setTimeout(function () {
                controller.abort();
            }, 12000);
            init.signal = controller.signal;
        }
        try {
            const response = await window.fetch(WORKER_URL + path, init);
            let data = null;
            try {
                data = await response.json();
            } catch (error) {
                data = null;
            }
            if (!response.ok || !data || data.ok !== true) {
                const error = new Error((data && data.error) || "Tidak dapat terhubung ke server.");
                error.status = response.status;
                error.data = data && typeof data === "object" ? data : null;
                if (response.status === 401 && !(options && options.keepSession) && identity) {
                    expireSession();
                }
                throw error;
            }
            return data;
        } finally {
            if (timer) {
                window.clearTimeout(timer);
            }
        }
    }

    async function flush() {
        if (!identity || navigator.onLine === false || !hasPending()) {
            return true;
        }
        if (flushPromise) {
            return flushPromise;
        }
        flushPromise = (async function () {
            let failed = false;
            while (!failed && hasPending()) {
                if (outbox.lastRead) {
                    const item = outbox.lastRead;
                    try {
                        await api("/last-read", {
                            method: "POST",
                            body: { surah: item.surah, ayah: item.ayah },
                        });
                        if (
                            outbox.lastRead &&
                            outbox.lastRead.surah === item.surah &&
                            outbox.lastRead.ayah === item.ayah &&
                            outbox.lastRead.at === item.at
                        ) {
                            outbox.lastRead = null;
                            saveOutbox();
                        }
                    } catch (error) {
                        failed = true;
                    }
                }
                if (failed) {
                    break;
                }
                const keys = Object.keys(outbox.bookmarks);
                if (!keys.length) {
                    continue;
                }
                for (let index = 0; index < keys.length; index += 1) {
                    const key = keys[index];
                    const action = outbox.bookmarks[key];
                    const parts = key.split(":");
                    const surah = Number(parts[0]);
                    const ayah = Number(parts[1]);
                    if (!validBookmark(surah, ayah) || (action !== "add" && action !== "remove")) {
                        delete outbox.bookmarks[key];
                        saveOutbox();
                        continue;
                    }
                    try {
                        await api("/bookmarks", {
                            method: "POST",
                            body: {
                                surah: surah,
                                ayah: ayah,
                                action: action,
                            },
                        });
                        if (outbox.bookmarks[key] === action) {
                            delete outbox.bookmarks[key];
                            saveOutbox();
                        }
                    } catch (error) {
                        if (error && error.status === 409) {
                            if (outbox.bookmarks[key] === action) {
                                delete outbox.bookmarks[key];
                                saveOutbox();
                                const bookmarkIndex = account.bookmarks.findIndex(function (item) {
                                    return item.surah === surah && item.ayah === ayah;
                                });
                                if (bookmarkIndex !== -1) {
                                    account.bookmarks.splice(bookmarkIndex, 1);
                                    saveCache();
                                    announce();
                                }
                                toast("Bookmark server penuh. Bookmark terakhir tidak tersimpan.");
                            }
                            continue;
                        }
                        failed = true;
                        break;
                    }
                }
            }
            return !hasPending();
        })().finally(function () {
            flushPromise = null;
        });
        return flushPromise;
    }

    function sync() {
        if (!identity || navigator.onLine === false) {
            return Promise.resolve(false);
        }
        if (syncPromise) {
            return syncPromise;
        }
        syncPromise = flush()
            .then(function () {
                if (hasPending()) {
                    return false;
                }
                return refresh().then(function (ok) {
                    return ok !== false && !hasPending();
                });
            })
            .catch(function () {
                return false;
            })
            .finally(function () {
                syncPromise = null;
            });
        return syncPromise;
    }

    function scheduleSync() {
        if (navigator.onLine === false) {
            toast("Tersimpan di perangkat. Akan disinkronkan saat online.");
            return;
        }
        sync().then(function (ok) {
            if (!ok) {
                toast("Tersimpan di perangkat. Akan disinkronkan otomatis.");
            }
        });
    }

    function announce() {
        renderResume();
        document.dispatchEvent(
            new CustomEvent("account:changed", {
                detail: { name: identity, account: account },
            }),
        );
    }

    function toast(message) {
        let element = document.getElementById("account-toast");
        if (!element) {
            element = document.createElement("div");
            element.id = "account-toast";
            element.className = "account-toast";
            element.setAttribute("role", "status");
            document.body.appendChild(element);
        }
        element.textContent = message;
        element.classList.add("is-visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () {
            element.classList.remove("is-visible");
        }, 2800);
    }

    function needLogin() {
        toast("Silahkan Login Terlebih dahulu");
        document.dispatchEvent(new CustomEvent("account:need-login"));
    }

    function ayahHref(surah, ayah) {
        const query = "?surah=" + surah + "&ayah=" + ayah + "#ayah-" + ayah;
        return isReader ? query : "surah/" + query;
    }

    function timeAgo(value) {
        const time = Number(value);
        if (!time) {
            return "Baru saja";
        }
        const diff = Math.max(0, Date.now() - time);
        const minutes = Math.floor(diff / 60000);
        if (minutes < 1) {
            return "Baru saja";
        }
        if (minutes < 60) {
            return minutes + " menit lalu";
        }
        const hours = Math.floor(minutes / 60);
        if (hours < 24) {
            return hours + " jam lalu";
        }
        const days = Math.floor(hours / 24);
        if (days < 30) {
            return days + " hari lalu";
        }
        try {
            return new Date(time).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
            });
        } catch (error) {
            return "Sebelumnya";
        }
    }

    function renderResume() {
        const resume = document.getElementById("resume");
        if (!resume) {
            return;
        }
        if (!identity) {
            resume.hidden = false;
            resume.innerHTML =
                '<div class="resume-link resume-link-login">' +
                '<span class="resume-copy">' +
                '<span class="resume-kicker">Lanjut baca</span>' +
                '<span class="resume-meta">login untuk menyimpan bacaan terakhir</span>' +
                "</span>" +
                '<button class="login-button" type="button">login</button>' +
                "</div>";
            return;
        }
        const last = account.lastRead;
        if (!last) {
            resume.hidden = true;
            resume.innerHTML = "";
            return;
        }
        const surah = window.Quran && window.Quran.surahs ? window.Quran.surahs[last.surah - 1] : null;
        const name = surah ? surah[2] : "Surah " + last.surah;
        const arabic = surah ? surah[1] : "";
        resume.hidden = false;
        resume.innerHTML =
            '<a class="resume-link" href="' +
            ayahHref(last.surah, last.ayah) +
            '">' +
            '<span class="resume-copy">' +
            '<span class="resume-kicker">Lanjut baca</span>' +
            '<span class="resume-title">' +
            escapeHtml(name) +
            ' <span class="resume-ayah">&middot; Ayat ' +
            last.ayah +
            "</span></span>" +
            '<span class="resume-meta">' +
            escapeHtml(identity) +
            " &middot; " +
            escapeHtml(timeAgo(last.at)) +
            "</span>" +
            "</span>" +
            '<span class="resume-arabic" lang="ar" dir="rtl">' +
            escapeHtml(arabic) +
            "</span>" +
            '<span class="ic ic-chevron-forward resume-arrow" aria-hidden="true"></span>' +
            "</a>";
    }

    document.addEventListener("click", function (event) {
        if (event.target.closest(".login-button")) {
            document.dispatchEvent(new CustomEvent("account:need-login"));
        }
    });

    function beginSession(data) {
        const user = data && data.user && typeof data.user === "object" ? data.user : {};
        if (typeof user.name === "string" && user.name) {
            identity = user.name;
        }
        if (typeof data.token === "string" && data.token) {
            token = data.token;
        }
        account = normalizeState(user, identity);
        loadOutbox();
        applyOutbox();
        try {
            window.localStorage.setItem(IDENTITY_KEY, identity);
            window.localStorage.setItem(TOKEN_KEY, token);
        } catch (error) {}
        saveCache();
        announce();
        if (hasPending()) {
            scheduleSync();
        }
        return account;
    }

    async function identify(rawName) {
        const name = String(rawName == null ? "" : rawName)
            .trim()
            .replace(/\s+/g, " ");
        if (name.length < 2) {
            throw new Error("Identitas minimal 2 karakter.");
        }
        if (name.length > 40) {
            throw new Error("Identitas maksimal 40 karakter.");
        }
        const data = await api("/identify", {
            method: "POST",
            body: { name: name },
            keepSession: true,
        });
        if (data.status === "locked") {
            return { status: "locked", name: data.name || name };
        }
        beginSession(data);
        return {
            status: data.status || "open",
            name: identity,
            needsKey: Boolean(data.needsKey),
        };
    }

    function cleanSecret(secret) {
        const value = String(secret == null ? "" : secret).trim();
        if (value.length < 10) {
            throw new Error("Kata kunci minimal 10 karakter.");
        }
        if (value.length > 20) {
            throw new Error("Kata kunci maksimal 20 karakter.");
        }
        return value;
    }

    async function unlock(rawName, secret) {
        const name = String(rawName == null ? "" : rawName)
            .trim()
            .replace(/\s+/g, " ");
        const data = await api("/unlock", {
            method: "POST",
            body: { name: name, secret: cleanSecret(secret) },
            keepSession: true,
        });
        beginSession(data);
        return account;
    }

    async function setKey(secret) {
        const data = await api("/key", {
            method: "POST",
            body: { secret: cleanSecret(secret) },
            keepSession: true,
        });
        if (data.user) {
            account = normalizeState(data.user, identity);
            applyOutbox();
            saveCache();
            announce();
        }
        return true;
    }

    async function refresh() {
        if (!identity || navigator.onLine === false) {
            return false;
        }
        if (hasPending()) {
            const done = await flush();
            if (!done || hasPending()) {
                return false;
            }
        }
        try {
            const data = await api("/state");
            if (!identity) {
                return false;
            }
            account = mergeServer(normalizeState(data.user, identity), account, { removed: pendingRemovals() });
            applyOutbox();
            announce();
            return true;
        } catch (error) {
            return false;
        }
    }

    function expireSession() {
        if (!identity && !token) {
            return;
        }
        identity = "";
        token = "";
        account = emptyAccount();
        outbox = emptyOutbox();
        try {
            window.localStorage.removeItem(IDENTITY_KEY);
            window.localStorage.removeItem(TOKEN_KEY);
            window.localStorage.removeItem(CACHE_KEY);
            window.localStorage.removeItem(OUTBOX_KEY);
        } catch (error) {}
        toast("Sesi berakhir. Masuk kembali dengan kunci identitas.");
        announce();
    }

    async function logout() {
        if (navigator.onLine === false) {
            toast("Tidak bisa keluar saat offline. Sambungkan internet terlebih dahulu.");
            return false;
        }
        if (hasPending()) {
            const done = await flush();
            if (!done || hasPending()) {
                toast("Perubahan belum tersimpan. Coba lagi.");
                return false;
            }
        }
        try {
            await api("/logout", { method: "POST", keepSession: true });
        } catch (error) {}
        identity = "";
        token = "";
        account = emptyAccount();
        outbox = emptyOutbox();
        try {
            window.localStorage.removeItem(IDENTITY_KEY);
            window.localStorage.removeItem(TOKEN_KEY);
            window.localStorage.removeItem(CACHE_KEY);
            window.localStorage.removeItem(OUTBOX_KEY);
        } catch (error) {}
        announce();
        return true;
    }

    function setLastRead(surah, ayah) {
        if (!identity) {
            needLogin();
            return false;
        }
        const nextSurah = Number(surah);
        const nextAyah = Number(ayah);
        if (!Number.isInteger(nextSurah) || !Number.isInteger(nextAyah)) {
            return false;
        }
        account.lastRead = { surah: nextSurah, ayah: nextAyah, at: Date.now() };
        saveCache();
        queueLastRead(nextSurah, nextAyah, account.lastRead.at);
        announce();
        scheduleSync();
        return true;
    }

    function toggleBookmark(surah, ayah) {
        if (!identity) {
            needLogin();
            return null;
        }
        const nextSurah = Number(surah);
        const nextAyah = Number(ayah);
        if (!Number.isInteger(nextSurah) || !Number.isInteger(nextAyah)) {
            return null;
        }
        const index = account.bookmarks.findIndex(function (item) {
            return item.surah === nextSurah && item.ayah === nextAyah;
        });
        const added = index === -1;
        if (added && account.bookmarks.length >= MAX_BOOKMARKS) {
            toast("Bookmark sudah mencapai batas " + MAX_BOOKMARKS + ".");
            return null;
        }
        if (added) {
            account.bookmarks.unshift({ surah: nextSurah, ayah: nextAyah, at: Date.now() });
        } else {
            account.bookmarks.splice(index, 1);
        }
        saveCache();
        queueBookmark(nextSurah, nextAyah, added ? "add" : "remove");
        announce();
        scheduleSync();
        return added;
    }

    function isBookmarked(surah, ayah) {
        const nextSurah = Number(surah);
        const nextAyah = Number(ayah);
        return account.bookmarks.some(function (item) {
            return item.surah === nextSurah && item.ayah === nextAyah;
        });
    }

    function isLastRead(surah, ayah) {
        return Boolean(
            account.lastRead && account.lastRead.surah === Number(surah) && account.lastRead.ayah === Number(ayah),
        );
    }

    window.QuranAccount = {
        identify: identify,
        unlock: unlock,
        setKey: setKey,
        refresh: refresh,
        logout: logout,
        setLastRead: setLastRead,
        toggleBookmark: toggleBookmark,
        isBookmarked: isBookmarked,
        isLastRead: isLastRead,
        ayahHref: ayahHref,
        needLogin: needLogin,
        toast: toast,
        getName: function () {
            return identity;
        },
        getState: function () {
            return account;
        },
    };

    loadCache();
    loadOutbox();
    applyOutbox();
    renderResume();
    window.setTimeout(function () {
        announce();
        if (identity && navigator.onLine !== false) {
            sync();
        }
    }, 0);
    window.addEventListener("online", function () {
        if (identity) {
            sync();
        }
    });
    document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible" && identity && navigator.onLine !== false) {
            sync();
        }
    });
})();

const reader = document.getElementById("reader");
const state = document.getElementById("state");

const params = new URLSearchParams(window.location.search);
const surahNumber = Number(params.get("surah"));
// Naikkan bila isi data/ berubah; URL data di-_headers immutable 1 tahun.
const DATA_VERSION = "2";

let currentSurah = null;
let tafsirData = null;
let tafsirRequest = null;

if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
}

const escapeHtml = window.Quran.escapeHtml;

function formatText(value) {
    if (!value) {
        return "Teks tidak tersedia.";
    }
    return escapeHtml(value).replace(/\n/g, "<br>");
}

const ARABIC_WORD = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+/g;
const TOKEN_SPLIT =
    /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+|[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF]+)/g;
const ARABIC_CHAR = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const ARABIC_SKIP = ["على", "الى", "الا"];
const INDONESIAN_SKIP = [
    "yang",
    "dan",
    "dengan",
    "untuk",
    "dari",
    "pada",
    "dalam",
    "adalah",
    "akan",
    "tidak",
    "telah",
    "sudah",
    "juga",
    "atau",
    "karena",
    "maka",
    "bagi",
    "oleh",
    "sebagai",
    "mereka",
    "kami",
    "kita",
    "para",
    "orang",
    "secara",
    "dapat",
    "bisa",
    "agar",
    "supaya",
    "setelah",
    "sebelum",
    "ketika",
    "saat",
    "serta",
    "bahwa",
    "hanya",
    "lebih",
    "sangat",
    "semua",
    "segala",
    "antara",
    "tanpa",
    "masih",
    "belum",
    "bila",
    "jika",
    "kalau",
    "namun",
    "tetapi",
    "tapi",
    "kepada",
    "terhadap",
    "tentang",
    "seperti",
    "yaitu",
    "yakni",
    "ialah",
    "merupakan",
    "dapat",
    "tersebut",
    "demikian",
    "kalian",
    "beliau",
    "dia",
    "ini",
    "itu",
    "apa",
    "jika",
];

function normalizeArabic(word) {
    return word
        .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640]/g, "")
        .replace(/[أإآٱ]/g, "ا")
        .replace(/ى/g, "ي");
}

function ayahWords(ayahText) {
    const words = {};
    const matches = ayahText.match(ARABIC_WORD) || [];
    matches.forEach(function (word) {
        const key = normalizeArabic(word);
        if (key.length >= 3 && ARABIC_SKIP.indexOf(key) === -1) {
            words[key] = true;
        }
    });
    return words;
}

function translationWords(text) {
    const words = {};
    const matches = (text || "").match(/[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF]+/g) || [];
    matches.forEach(function (word) {
        const key = word.toLowerCase();
        if (key.length >= 4 && INDONESIAN_SKIP.indexOf(key) === -1) {
            words[key] = true;
        }
    });
    return words;
}

function formatTafsir(value, ayahText, translationText) {
    if (!value) {
        return "Tafsir tidak tersedia.";
    }
    const arabicWords = ayahWords(ayahText);
    const translationKeys = translationWords(translationText);
    return value
        .split(TOKEN_SPLIT)
        .map(function (part, index) {
            if (index % 2 === 1) {
                if (ARABIC_CHAR.test(part)) {
                    if (arabicWords[normalizeArabic(part)]) {
                        return '<mark class="tafsir-mark">' + escapeHtml(part) + "</mark>";
                    }
                } else if (translationKeys[part.toLowerCase()]) {
                    return '<mark class="tafsir-mark">' + escapeHtml(part) + "</mark>";
                }
            }
            return escapeHtml(part).replace(/\n/g, "<br>");
        })
        .join("");
}

function copyText(value) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        return navigator.clipboard.writeText(value).catch(function () {
            return legacyCopy(value);
        });
    }
    return legacyCopy(value);
}

function legacyCopy(value) {
    return new Promise(function (resolve, reject) {
        const field = document.createElement("textarea");
        field.value = value;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.top = "-1000px";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        let copied = false;
        try {
            copied = document.execCommand("copy");
        } catch (error) {
            copied = false;
        }
        document.body.removeChild(field);
        if (copied) {
            resolve();
        } else {
            reject(new Error("copy"));
        }
    });
}

function showCopyResult() {
    if (window.QuranAccount && typeof window.QuranAccount.toast === "function") {
        window.QuranAccount.toast("Disalin");
    }
}

function ayahShareUrl(ayah) {
    const url = new URL(window.location.href);
    url.searchParams.set("surah", String(surahNumber));
    url.searchParams.set("ayah", String(ayah));
    url.hash = "ayah-" + ayah;
    return url.href;
}

function showCopyError() {
    if (window.QuranAccount) {
        window.QuranAccount.toast("Gagal menyalin tautan");
    }
}

function copyShareLink(url) {
    return copyText(url).then(showCopyResult).catch(showCopyError);
}

function shareCurrentPage(ayah) {
    const url = ayahShareUrl(ayah);
    if (typeof window.history.replaceState === "function") {
        window.history.replaceState(null, "", url);
    }
    if (typeof navigator.share === "function") {
        navigator.share({ title: document.title, url: url }).catch(function (error) {
            if (error && error.name === "AbortError") {
                return;
            }
            copyShareLink(url);
        });
        return;
    }
    copyShareLink(url);
}

function showError(message) {
    state.className = "state";
    state.innerHTML =
        "<span>" + escapeHtml(message) + "</span>" + '<a class="state-link" href="../">Kembali ke daftar surah</a>';
}

function ayahBlock(ayah, arabic, translation) {
    return (
        '<li class="ayah" id="ayah-' +
        ayah +
        '" data-ayah="' +
        ayah +
        '">' +
        '<div class="ayah-bar">' +
        '<span class="ayah-number">' +
        ayah +
        "</span>" +
        '<div class="ayah-bar-actions">' +
        '<div class="ayah-actions">' +
        '<button class="ayah-action ayah-bookmark" type="button" data-bookmark="' +
        ayah +
        '" aria-pressed="false" aria-label="Tandai bookmark ayat ' +
        ayah +
        '">' +
        '<span class="ic ic-bookmark" aria-hidden="true"></span>' +
        "</button>" +
        '<button class="ayah-action ayah-share" type="button" data-share="' +
        ayah +
        '" aria-label="Bagikan tautan ayat ' +
        ayah +
        '">' +
        '<span class="ic ic-share" aria-hidden="true"></span>' +
        "</button>" +
        '<button class="ayah-action ayah-check" type="button" data-check="' +
        ayah +
        '" aria-pressed="false" aria-label="Tandai sudah sampai ayat ' +
        ayah +
        '">' +
        '<span class="ic ic-check" aria-hidden="true"></span>' +
        "</button>" +
        "</div>" +
        '<button class="tafsir-toggle" type="button" aria-expanded="false">' +
        "<span>Tafsir</span>" +
        '<span class="ic ic-chevron-down" aria-hidden="true"></span>' +
        "</button>" +
        "</div>" +
        "</div>" +
        '<div class="ayah-arabic-wrap">' +
        '<button class="eye-button arab-eye" type="button" data-reveal="arab" aria-label="Tampilkan teks Arab ayat ini" aria-pressed="false">' +
        '<span class="ic ic-eye" aria-hidden="true"></span>' +
        "</button>" +
        '<p class="ayah-arabic" lang="ar" dir="rtl">' +
        formatText(arabic) +
        "</p>" +
        "</div>" +
        '<div class="ayah-translation-wrap">' +
        '<button class="eye-button translation-eye" type="button" data-reveal="translation" aria-label="Tampilkan terjemahan ayat ini" aria-pressed="false">' +
        '<span class="ic ic-eye" aria-hidden="true"></span>' +
        "</button>" +
        '<p class="ayah-translation">' +
        formatText(translation) +
        "</p>" +
        "</div>" +
        '<div class="tafsir" hidden></div>' +
        "</li>"
    );
}

function navLink(number, label, direction) {
    if (!number) {
        return '<span class="nav-item nav-disabled"></span>';
    }
    const icon = '<span class="ic ic-chevron-' + direction + '" aria-hidden="true"></span>';
    const body =
        '<span class="nav-label">' +
        '<span class="nav-kicker">' +
        label +
        "</span>" +
        '<span class="nav-name">Surah ' +
        number +
        "</span>" +
        "</span>";
    return (
        '<a class="nav-item" href="?surah=' +
        number +
        '">' +
        (direction === "back" ? icon + body : body + icon) +
        "</a>"
    );
}

function render(surah) {
    const number = Number(surah.number);
    const translation = surah.translations && surah.translations.id;
    const ayahCount = Number(surah.number_of_ayah);
    currentSurah = surah;

    document.title = surah.name_latin + " - Al-Qur'an";

    const ayahs = [];
    for (let i = 1; i <= ayahCount; i += 1) {
        ayahs.push(ayahBlock(i, surah.text[i], translation ? translation.text[i] : ""));
    }

    reader.innerHTML =
        '<section class="surah-head">' +
        '<p class="surah-index">Surah ' +
        number +
        "</p>" +
        '<h1 class="surah-name" lang="ar" dir="rtl">' +
        escapeHtml(surah.name) +
        "</h1>" +
        '<p class="surah-latin">' +
        escapeHtml(surah.name_latin) +
        "</p>" +
        '<p class="surah-meta">' +
        ayahCount +
        " ayat &middot; " +
        escapeHtml(translation ? translation.name : "") +
        "</p>" +
        "</section>" +
        '<ol class="ayah-list">' +
        ayahs.join("") +
        "</ol>" +
        '<nav class="surah-nav">' +
        navLink(number > 1 ? number - 1 : null, "Sebelumnya", "back") +
        navLink(number < 114 ? number + 1 : null, "Berikutnya", "forward") +
        "</nav>" +
        '<div class="to-top"><a href="#"><span class="ic ic-arrow-up" aria-hidden="true"></span>Kembali ke atas</a></div>';

    syncAyahActions();

    if (typeof document.dispatchEvent === "function" && typeof CustomEvent === "function") {
        document.dispatchEvent(new CustomEvent("quran:rendered"));
    }

    const initialAyah =
        Number(new URLSearchParams(window.location.search).get("ayah")) ||
        Number((window.location.hash || "").replace("#ayah-", ""));
    if (Number.isInteger(initialAyah) && initialAyah >= 1 && initialAyah <= ayahCount) {
        window.requestAnimationFrame(function () {
            window.scrollTo(0, 0);
            window.requestAnimationFrame(function () {
                focusAyah(initialAyah);
            });
        });
    }

    updateToTop();
}

function syncAyahActions() {
    const account = window.QuranAccount;
    const signed = Boolean(account && account.getName && account.getName());
    reader.querySelectorAll(".ayah-bookmark").forEach(function (button) {
        const ayah = Number(button.getAttribute("data-bookmark"));
        const active = signed && account.isBookmarked(surahNumber, ayah);
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
        button.setAttribute("aria-label", (active ? "Hapus bookmark ayat " : "Tandai bookmark ayat ") + ayah);
        const icon = button.querySelector(".ic");
        if (icon) {
            icon.className = "ic " + (active ? "ic-bookmark-filled" : "ic-bookmark");
        }
    });
    reader.querySelectorAll(".ayah-check").forEach(function (button) {
        const ayah = Number(button.getAttribute("data-check"));
        const active = signed && account.isLastRead(surahNumber, ayah);
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
        button.setAttribute("aria-label", active ? "Ayat terakhir dibaca" : "Tandai sudah sampai ayat " + ayah);
        const icon = button.querySelector(".ic");
        if (icon) {
            icon.className = "ic " + (active ? "ic-check-filled" : "ic-check");
        }
    });
}

let blinkTimer = 0;
let cancelScrollWait = null;

function blinkBlock(block) {
    block.classList.remove("blink");
    block.offsetWidth;
    block.classList.add("blink");
    window.clearTimeout(blinkTimer);
    blinkTimer = window.setTimeout(function () {
        block.classList.remove("blink");
    }, 2400);
}

function afterScroll(callback) {
    if (typeof cancelScrollWait === "function") {
        cancelScrollWait();
    }
    let done = false;
    let idleTimer = 0;
    let maxTimer = 0;
    function cleanup() {
        window.clearTimeout(idleTimer);
        window.clearTimeout(maxTimer);
        window.removeEventListener("scroll", onScroll);
        cancelScrollWait = null;
    }
    function finish() {
        if (done) {
            return;
        }
        done = true;
        cleanup();
        callback();
    }
    function cancel() {
        if (done) {
            return;
        }
        done = true;
        cleanup();
    }
    function onScroll() {
        window.clearTimeout(idleTimer);
        idleTimer = window.setTimeout(finish, 160);
    }
    cancelScrollWait = cancel;
    window.addEventListener("scroll", onScroll, { passive: true });
    idleTimer = window.setTimeout(finish, 600);
    maxTimer = window.setTimeout(finish, 1800);
}

function focusAyah(ayah, behavior) {
    const block = reader.querySelector('.ayah[data-ayah="' + ayah + '"]');
    if (!block) {
        return false;
    }
    const rect = block.getBoundingClientRect();
    const needsScroll = rect.top < 0 || rect.bottom > window.innerHeight;
    if (needsScroll && typeof block.scrollIntoView === "function") {
        block.scrollIntoView({ behavior: behavior || "smooth", block: "center" });
        if (behavior === "instant") {
            blinkBlock(block);
        } else {
            afterScroll(function () {
                blinkBlock(block);
            });
        }
    } else {
        blinkBlock(block);
    }
    return true;
}

window.Quran.focusAyah = focusAyah;

window.addEventListener("hashchange", function () {
    const ayah = Number((window.location.hash || "").replace("#ayah-", ""));
    if (Number.isInteger(ayah) && ayah >= 1) {
        focusAyah(ayah);
    }
});

window.addEventListener("popstate", function () {
    const nextParams = new URLSearchParams(window.location.search);
    const nextSurah = Number(nextParams.get("surah"));
    if (nextSurah !== surahNumber) {
        window.location.reload();
        return;
    }
    const nextAyah = Number(nextParams.get("ayah"));
    if (Number.isInteger(nextAyah) && nextAyah >= 1) {
        focusAyah(nextAyah);
    }
});

function loadTafsir() {
    if (tafsirData) {
        return Promise.resolve(tafsirData);
    }
    if (!tafsirRequest) {
        tafsirRequest = fetch("../data/tafsir/" + surahNumber + ".json?v=" + DATA_VERSION)
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("tafsir");
                }
                return response.json();
            })
            .then(function (data) {
                tafsirData = data && typeof data === "object" ? data : {};
                return tafsirData;
            })
            .catch(function (error) {
                tafsirRequest = null;
                throw error;
            });
    }
    return tafsirRequest;
}

function fillTafsir(block) {
    if (!tafsirData) {
        return;
    }
    const ayahNumber = Number(block.closest(".ayah").getAttribute("data-ayah"));
    const arabic = currentSurah && currentSurah.text ? currentSurah.text[ayahNumber] : "";
    const translation =
        currentSurah && currentSurah.translations && currentSurah.translations.id
            ? currentSurah.translations.id.text[ayahNumber]
            : "";
    block.innerHTML = formatTafsir(tafsirData[String(ayahNumber)], arabic, translation);
    block.dataset.loaded = "true";
}

function toggleTafsir(event) {
    const button = event.target.closest(".tafsir-toggle");
    if (!button) {
        return;
    }
    const block = button.closest(".ayah").querySelector(".tafsir");
    const open = block.hidden;
    block.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    button.querySelector("span").textContent = open ? "Tutup" : "Tafsir";
    if (!open || block.dataset.loaded === "true") {
        return;
    }
    if (tafsirData) {
        fillTafsir(block);
        return;
    }
    block.textContent = "Memuat tafsir...";
    loadTafsir()
        .then(function () {
            fillTafsir(block);
        })
        .catch(function () {
            block.textContent = "Tafsir tidak dapat dimuat. Sambungkan internet lalu coba lagi.";
        });
}

reader.addEventListener("click", toggleTafsir);

reader.addEventListener("click", function (event) {
    const bookmark = event.target.closest(".ayah-bookmark");
    if (bookmark) {
        if (window.QuranAccount) {
            window.QuranAccount.toggleBookmark(surahNumber, Number(bookmark.getAttribute("data-bookmark")));
        }
        return;
    }

    const share = event.target.closest(".ayah-share");
    if (share) {
        shareCurrentPage(Number(share.getAttribute("data-share")));
        return;
    }

    const check = event.target.closest(".ayah-check");
    if (check && window.QuranAccount) {
        window.QuranAccount.setLastRead(surahNumber, Number(check.getAttribute("data-check")));
    }
});

document.addEventListener("account:changed", syncAyahActions);

const toTopFloat = document.getElementById("to-top-float");
const reduceMotion =
    typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function updateToTop() {
    if (!toTopFloat) {
        return;
    }
    const scrolled = window.scrollY || document.documentElement.scrollTop;
    const nearBottom = window.innerHeight + scrolled >= document.documentElement.scrollHeight - 180;
    toTopFloat.hidden = scrolled < 500 || nearBottom;
}

if (toTopFloat) {
    toTopFloat.addEventListener("click", function () {
        if (reduceMotion || !("scrollBehavior" in document.documentElement.style)) {
            window.scrollTo(0, 0);
            return;
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
    window.addEventListener("scroll", updateToTop, { passive: true });
    window.addEventListener("resize", updateToTop);
    updateToTop();
}

if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
    showError("Surah tidak ditemukan.");
} else {
    fetch("../data/ayat/" + surahNumber + ".json?v=" + DATA_VERSION)
        .then(function (response) {
            if (!response.ok) {
                throw new Error("failed");
            }
            return response.text();
        })
        .then(function (raw) {
            const data = JSON.parse(raw);
            const surah = data[String(surahNumber)];
            if (!surah) {
                throw new Error("missing");
            }
            render(surah);
        })
        .catch(function () {
            showError("Data surah ini tidak dapat dibaca.");
        });
}

const { app, BrowserWindow, BrowserView, ipcMain, session } = require("electron");
const path = require("path");
const fs = require("fs");
const fetch = require("node-fetch");

app.commandLine.appendSwitch("ignore-certificate-errors");
app.commandLine.appendSwitch("disable-quic");

let win;
let tabs = [];
let historyWindow = null;
let activeTab = null;
let nextTabId = 1;

let browserHistory = [];
let historyFile = "";

const HOME_URL = "https://jk-galaxy-search.onrender.com";
const TOOLBAR_HEIGHT = 132;
const MAX_HISTORY = 500;
const PARTITION_NAME = "persist:galaxy_main";
const CHROME_USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36";

function normalizeGalaxyUrl(rawUrl) {
    if (typeof rawUrl !== "string") return HOME_URL;
    const cleaned = rawUrl.trim();
    if (
        !cleaned ||
        cleaned === "about:blank" ||
        cleaned === "chrome://newtab" ||
        cleaned === "galaxy://newtab" ||
        /^https?:\/\/(localhost|127\.0\.0\.1)(:3001)?(\/|$)/i.test(cleaned)
    ) {
        return HOME_URL;
    }
    return cleaned;
}

// ================================
// HISTORY LOAD & SAVE
// ================================

function loadHistory() {
    try {
        if (fs.existsSync(historyFile)) {
            const data = JSON.parse(fs.readFileSync(historyFile, "utf8"));
            browserHistory = Array.isArray(data) ? data : [];
        }
    } catch (error) {
        console.log("GALAXY History Load Error:", error);
        browserHistory = [];
    }
}

function saveHistory() {
    try {
        fs.writeFileSync(historyFile, JSON.stringify(browserHistory, null, 2), "utf8");
    } catch (error) {
        console.log("GALAXY History Save Error:", error);
    }
}

function addHistory(url, title) {
    if (!url || !/^https?:\/\//i.test(url)) return;
    if (url.startsWith(HOME_URL) || url.startsWith("data:")) return;

    const lastEntry = browserHistory[0];
    if (lastEntry && lastEntry.url === url) return;

    browserHistory.unshift({
        title: title || url,
        url: url,
        date: new Date().toISOString()
    });

    if (browserHistory.length > MAX_HISTORY) {
        browserHistory = browserHistory.slice(0, MAX_HISTORY);
    }

    saveHistory();

    if (win && !win.isDestroyed()) {
        win.webContents.send("history-updated", browserHistory);
    }
    if (historyWindow && !historyWindow.isDestroyed()) {
        historyWindow.webContents.send("history-updated", browserHistory);
    }
}

// ================================
// GALAXY BOOKMARK API
// ================================

async function galaxyBookmarkRequest(method, endpoint, data) {
    const galaxySession = session.fromPartition(PARTITION_NAME);
    const cookies = await galaxySession.cookies.get({ url: HOME_URL });
    const loginCookie = cookies.find(cookie => cookie.name === "galaxy_session");

    if (!loginCookie) {
        return null;
    }

    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json",
            "Cookie": "galaxy_session=" + loginCookie.value
        }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(HOME_URL + endpoint, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Bookmark API failed.");
    }

    return result;
}

ipcMain.handle("bookmarks-load", async () => {
    try {
        const result = await galaxyBookmarkRequest("GET", "/api/bookmarks");
        return result || [];
    } catch (error) {
        console.log("GALAXY Bookmark Load Error:", error.message);
        return [];
    }
});

ipcMain.handle("bookmarks-add", async (event, bookmark) => {
    return await galaxyBookmarkRequest("POST", "/api/bookmarks", bookmark);
});

ipcMain.handle("bookmarks-rename", async (event, id, title) => {
    return await galaxyBookmarkRequest("PUT", "/api/bookmarks/" + encodeURIComponent(id), { title: title });
});

ipcMain.handle("bookmarks-delete", async (event, id) => {
    return await galaxyBookmarkRequest("DELETE", "/api/bookmarks/" + encodeURIComponent(id));
});

// ================================
// TAB MANAGEMENT & RESIZE
// ================================

function sendTabState() {
    if (!win || win.isDestroyed() || win.webContents.isDestroyed()) return;

    win.webContents.send(
        "tabs-updated",
        tabs.map(tab => {
            const currentUrl = tab.view.webContents.getURL();
            const displayUrl = (currentUrl.startsWith(HOME_URL) || currentUrl.startsWith("data:")) ? "" : currentUrl;

            return {
                id: tab.id,
                title: tab.view.webContents.getTitle() || "GALAXY Tab",
                url: displayUrl,
                isLoading: tab.view.webContents.isLoading(),
                favicon: tab.favicon || ""
            };
        })
    );

    win.webContents.send("active-tab-changed", activeTab ? activeTab.id : null);
}

function resizeActiveTab() {
    if (!win || win.isDestroyed() || !activeTab) return;

    const bounds = win.getContentBounds();
    activeTab.view.setBounds({
        x: 0,
        y: TOOLBAR_HEIGHT,
        width: bounds.width,
        height: Math.max(100, bounds.height - TOOLBAR_HEIGHT)
    });
}

// ================================
// KEYBOARD SHORTCUTS HANDLER
// ================================

function registerShortcuts(webContents) {
    webContents.on("before-input-event", (event, input) => {
        if (input.type !== "keyDown") return;

        if (input.control || input.meta) {
            const key = input.key.toLowerCase();

            // Ctrl + T -> புதிய Tab
            if (key === "t") {
                event.preventDefault();
                createTab(HOME_URL);
            }
            // Ctrl + W -> தற்போதைய Tab-ஐ மூட
            else if (key === "w" && activeTab) {
                event.preventDefault();
                ipcMain.emit("close-tab", null, activeTab.id);
            }
            // Ctrl + R -> பக்கத்தை Refresh செய்ய
            else if (key === "r" && activeTab) {
                event.preventDefault();
                activeTab.view.webContents.reload();
            }
            // Ctrl + H -> History திறக்க
            else if (key === "h") {
                event.preventDefault();
                createHistoryWindow();
            }
        }
    });
}

// ================================
// INSTANT GALAXY FALLBACK / NEW TAB PAGE
// ================================

function getGalaxyFallbackHomeHTML(statusMessage = "Connecting to GK GALAXY Cloud...") {
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>GK GALAXY New Tab</title>
        <style>
            body {
                background: radial-gradient(circle at top, #131c5a 0%, #05081a 100%);
                color: #ffffff;
                font-family: 'Segoe UI', sans-serif;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                height: 100vh;
                margin: 0;
                text-align: center;
            }
            .brand {
                font-size: 46px;
                font-weight: 900;
                letter-spacing: 4px;
                background: linear-gradient(90deg, #fde047, #38bdf8, #c084fc);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                margin-bottom: 8px;
            }
            .sub {
                color: #94a3b8;
                font-size: 14px;
                margin-bottom: 26px;
            }
            .search-form {
                display: flex;
                width: 90%;
                max-width: 560px;
                background: rgba(255,255,255,0.08);
                border: 1px solid rgba(253,224,71,0.35);
                border-radius: 999px;
                padding: 6px 8px 6px 20px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.45);
            }
            .search-form input {
                flex: 1;
                background: transparent;
                border: none;
                outline: none;
                color: #fff;
                font-size: 15px;
            }
            .search-form button {
                background: #4f46e5;
                color: #fff;
                border: none;
                border-radius: 999px;
                padding: 10px 22px;
                font-weight: 600;
                cursor: pointer;
            }
            .search-form button:hover { background: #6366f1; }
            .links {
                display: flex;
                flex-wrap: wrap;
                justify-content: center;
                gap: 12px;
                margin-top: 28px;
                max-width: 600px;
            }
            .links a {
                text-decoration: none;
                color: #e2e8f0;
                background: rgba(255,255,255,0.07);
                border: 1px solid rgba(255,255,255,0.14);
                padding: 9px 18px;
                border-radius: 999px;
                font-size: 13px;
            }
            .links a:hover {
                border-color: #fde047;
                color: #fde047;
            }
            .status {
                margin-top: 26px;
                font-size: 12px;
                color: #fde047;
            }
            .retry-btn {
                margin-top: 10px;
                background: transparent;
                color: #38bdf8;
                border: 1px solid #38bdf8;
                border-radius: 999px;
                padding: 6px 16px;
                font-size: 12px;
                cursor: pointer;
            }
        </style>
    </head>
    <body>
        <div class="brand">GK GALAXY</div>
        <div class="sub">Explore Your Digital Universe</div>
        <form class="search-form" onsubmit="event.preventDefault(); const q=document.getElementById('q').value.trim(); if(q) window.location.href='${HOME_URL}/?q='+encodeURIComponent(q);">
            <input id="q" type="text" placeholder="Search the Galaxy or type a URL..." autofocus />
            <button type="submit">Search</button>
        </form>
        <div class="links">
            <a href="${HOME_URL}">GALAXY Home</a>
            <a href="https://www.google.com">Google</a>
            <a href="https://www.youtube.com">YouTube</a>
            <a href="https://gemini.google.com">Gemini AI</a>
            <a href="https://web.whatsapp.com">WhatsApp</a>
            <a href="https://sabarimalaonline.org">Sabarimala Online</a>
        </div>
        <div class="status">${statusMessage}</div>
        <button class="retry-btn" onclick="window.location.href='${HOME_URL}'">Open Full GALAXY Search</button>
    </body>
    </html>`;
    return "data:text/html;charset=utf-8," + encodeURIComponent(html);
}

// ================================
// CUSTOM GALAXY ERROR PAGE
// ================================

function getGalaxyErrorPageHTML(errorDescription, failedUrl) {
    const safeUrl = String(failedUrl || HOME_URL).replace(/'/g, "%27");
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body {
                background: radial-gradient(circle at center, #11194d 0%, #06091f 100%);
                color: #ffffff;
                font-family: 'Segoe UI', sans-serif;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                height: 100vh;
                margin: 0;
                text-align: center;
            }
            .card {
                background: rgba(255, 255, 255, 0.05);
                border: 1px solid rgba(255, 255, 255, 0.15);
                border-radius: 16px;
                padding: 40px;
                max-width: 480px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            }
            h1 { color: #a78bfa; margin-bottom: 10px; font-size: 26px; }
            p { color: #cbd5e1; font-size: 14px; line-height: 1.6; }
            .code { color: #f87171; font-family: monospace; margin: 15px 0; font-size: 13px; word-break: break-all; }
            .actions { display: flex; gap: 10px; justify-content: center; margin-top: 15px; }
            button {
                background: #4f46e5;
                color: white;
                border: none;
                padding: 10px 22px;
                border-radius: 20px;
                font-size: 14px;
                cursor: pointer;
            }
            button:hover { background: #6366f1; }
            button.home { background: #059669; }
        </style>
    </head>
    <body>
        <div class="card">
            <h1>🌌 GALAXY Connection Lost</h1>
            <p>இந்த இணையதளத்தைத் திறக்க முடியவில்லை. உங்கள் இணைய இணைப்பு அல்லது முகவரியைச் சரிபார்க்கவும்.</p>
            <div class="code">${errorDescription} (${safeUrl})</div>
            <div class="actions">
                <button onclick="window.location.href='${safeUrl}'">மீண்டும் முயற்சிக்கவும் (Reload)</button>
                <button class="home" onclick="window.location.href='${HOME_URL}'">GALAXY Home</button>
            </div>
        </div>
    </body>
    </html>`;
    return "data:text/html;charset=utf-8," + encodeURIComponent(html);
}

// ================================
// CREATE TAB
// ================================

function createTab(url = HOME_URL) {
    if (!win || win.isDestroyed()) return null;

    const targetUrl = normalizeGalaxyUrl(url);

    const view = new BrowserView({
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true,
            webSecurity: true,
            partition: PARTITION_NAME
        }
    });

    view.webContents.setUserAgent(CHROME_USER_AGENT);
    registerShortcuts(view.webContents);

    const tab = {
        id: nextTabId++,
        view: view,
        favicon: "",
        homeRetryCount: 0
    };

    tabs.push(tab);
    activeTab = tab;

    win.setBrowserView(view);
    resizeActiveTab();

    view.webContents.setWindowOpenHandler(({ url: popupUrl }) => {
        if (popupUrl && popupUrl !== "about:blank") {
            createTab(normalizeGalaxyUrl(popupUrl));
        }
        return { action: "deny" };
    });

    view.webContents.on("page-title-updated", () => sendTabState());

    view.webContents.on("did-navigate", (event, navUrl) => {
        if (navUrl.startsWith(HOME_URL)) {
            tab.homeRetryCount = 0;
        }
        addHistory(navUrl, view.webContents.getTitle());
        sendTabState();
    });

    view.webContents.on("did-navigate-in-page", (event, navUrl, isMainFrame) => {
        if (isMainFrame) {
            addHistory(navUrl, view.webContents.getTitle());
        }
        sendTabState();
    });

    view.webContents.on("page-favicon-updated", (event, favicons) => {
        tab.favicon = favicons && favicons.length ? favicons[0] : "";
        sendTabState();
    });

    view.webContents.on("did-start-loading", sendTabState);
    view.webContents.on("did-stop-loading", sendTabState);

    view.webContents.on("did-fail-load", (event, errorCode, errorDescription, validatedURL, isMainFrame) => {
        if (!isMainFrame || errorCode === -3 || errorCode === -27 || validatedURL === "about:blank") return;

        // பழைய localhost:3001 முகவரி எங்கிருந்தாவது வந்தாலும் உடனே HOME_URL திறக்கவும்
        if (/^https?:\/\/(localhost|127\.0\.0\.1)(:3001)?(\/|$)/i.test(validatedURL)) {
            view.webContents.loadURL(HOME_URL, { userAgent: CHROME_USER_AGENT }).catch(() => {});
            return;
        }

        // .com முகவரி இல்லையென்றால் (ERR_NAME_NOT_RESOLVED = -105), .org முகப்புப் பக்கத்தைத் திறக்கவும்
        if (errorCode === -105 && /^https?:\/\/([^/]+\.)?com(\/|$)/i.test(validatedURL)) {
            const parsed = new URL(validatedURL);
            const orgRootUrl = `${parsed.protocol}//${parsed.hostname.replace(/\.com$/i, ".org")}/`;
            console.log("GALAXY Auto-switching .com to .org root:", orgRootUrl);
            view.webContents.loadURL(orgRootUrl, { userAgent: CHROME_USER_AGENT });
            return;
        }

        // GALAXY முகப்புப் பக்கம் (Render) விழித்தெழ தாமதமானால் தானாகவே 3 முறை முயற்சிக்கவும், பின்னர் Instant New Tab காட்டவும்
        if (validatedURL && validatedURL.startsWith(HOME_URL)) {
            if (tab.homeRetryCount < 3) {
                tab.homeRetryCount++;
                console.log(`GALAXY Home waking up... retry ${tab.homeRetryCount}/3`);
                setTimeout(() => {
                    if (!view.webContents.isDestroyed()) {
                        view.webContents.loadURL(validatedURL, { userAgent: CHROME_USER_AGENT }).catch(() => {});
                    }
                }, 2000);
                return;
            }
            view.webContents.loadURL(getGalaxyFallbackHomeHTML("Offline or Cloud waking up — Quick Search Ready"));
            return;
        }

        console.log("GALAXY Failed Load:", errorCode, errorDescription, validatedURL);
        view.webContents.loadURL(getGalaxyErrorPageHTML(errorDescription, validatedURL));
    });

    view.webContents.on("did-finish-load", async () => {
        const currentURL = view.webContents.getURL();

        if (currentURL.startsWith(HOME_URL)) {
            try {
                const galaxySession = session.fromPartition(PARTITION_NAME);
                const cookies = await galaxySession.cookies.get({ url: HOME_URL });
                const isLoggedIn = cookies.some(cookie => cookie.name === "galaxy_session");

                if (win && !win.isDestroyed()) {
                    win.webContents.send("bookmarks-auth-changed", isLoggedIn);
                }
            } catch (error) {
                console.log("GALAXY Bookmark Session Check Error:", error.message);
            }
        }
    });

    view.webContents.loadURL(targetUrl, { userAgent: CHROME_USER_AGENT }).catch(err => console.log("LOADURL REJECTED:", err.message));
    sendTabState();
    return tab.id;
}

// ================================
// HISTORY WINDOW
// ================================

function createHistoryWindow() {
    if (historyWindow && !historyWindow.isDestroyed()) {
        historyWindow.focus();
        historyWindow.webContents.send("history-refresh");
        return;
    }

    historyWindow = new BrowserWindow({
        width: 850,
        height: 650,
        title: "GALAXY History",
        icon: path.join(__dirname, "icon.ico"),
        backgroundColor: "#080d2b",
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    historyWindow.loadFile(path.join(__dirname, "history.html"));
    historyWindow.on("closed", () => { historyWindow = null; });
}

ipcMain.on("open-history", () => createHistoryWindow());

// ================================
// CREATE MAIN WINDOW (DEFAULT FULL SCREEN)
// ================================

function createWindow() {
    win = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 900,
        minHeight: 600,
        show: false,
        title: "GK GALAXY Browser",
        icon: path.join(__dirname, "icon.ico"),
        backgroundColor: "#080d2b",
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    win.maximize();
    win.show();
    win.setMenuBarVisibility(false);
    registerShortcuts(win.webContents);

    win.loadFile(path.join(__dirname, "browser.html"));

    win.webContents.on("did-finish-load", () => {
        if (tabs.length === 0) {
            createTab(HOME_URL);
        } else {
            sendTabState();
        }
        win.webContents.send("history-updated", browserHistory);
    });

    win.on("resize", resizeActiveTab);
}

// ================================
// IPC EVENTS (TABS & NAVIGATION)
// ================================

ipcMain.on("new-tab", (event, url) => createTab(normalizeGalaxyUrl(url)));

ipcMain.on("switch-tab", (event, id) => {
    const tab = tabs.find(item => item.id === id);
    if (!tab || !win || win.isDestroyed()) return;

    win.setBrowserView(tab.view);
    activeTab = tab;
    resizeActiveTab();
    sendTabState();
});

ipcMain.on("close-tab", (event, id) => {
    const index = tabs.findIndex(item => item.id === id);
    if (index === -1) return;

    const tab = tabs[index];
    if (activeTab === tab) activeTab = null;

    tab.view.webContents.destroy();
    tabs.splice(index, 1);

    if (activeTab === null) {
        if (tabs.length > 0) {
            const next = tabs[Math.max(0, index - 1)];
            activeTab = next;
            win.setBrowserView(next.view);
            resizeActiveTab();
        } else {
            createTab(HOME_URL);
        }
    }
    sendTabState();
});

ipcMain.on("navigate", (event, address) => {
    if (!activeTab || typeof address !== "string") return;
    const input = address.trim();
    if (!input) return;

    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:3001)?(\/|$)/i.test(input)) {
        activeTab.view.webContents.loadURL(HOME_URL, { userAgent: CHROME_USER_AGENT });
        return;
    }

    let url = "";
    if (/^https?:\/\//i.test(input)) {
        url = input;
    } else if (/^(localhost(?::\d+)?|(?:[a-z0-9-]+\.)+[a-z]{2,})(?::\d+)?(?:[/?#].*)?$/i.test(input)) {
        url = "https://" + input;
    } else {
        url = `${HOME_URL}/?q=${encodeURIComponent(input)}`;
    }

    activeTab.view.webContents.loadURL(url, { userAgent: CHROME_USER_AGENT }).catch(err => console.log("GALAXY NAVIGATION ERROR:", err.message));
});

ipcMain.on("go-back", () => {
    if (activeTab && activeTab.view.webContents.canGoBack()) activeTab.view.webContents.goBack();
});

ipcMain.on("go-forward", () => {
    if (activeTab && activeTab.view.webContents.canGoForward()) activeTab.view.webContents.goForward();
});

ipcMain.on("refresh", () => {
    if (activeTab) activeTab.view.webContents.reload();
});

ipcMain.on("go-home", () => {
    if (activeTab) activeTab.view.webContents.loadURL(HOME_URL, { userAgent: CHROME_USER_AGENT });
});

ipcMain.on("get-history", (event) => event.reply("history-updated", browserHistory));

ipcMain.on("clear-history", () => {
    browserHistory = [];
    saveHistory();
    if (win && !win.isDestroyed()) win.webContents.send("history-updated", browserHistory);
    if (historyWindow && !historyWindow.isDestroyed()) historyWindow.webContents.send("history-updated", browserHistory);
});

// ================================
// APP READY & CERTIFICATE / DOWNLOAD HANDLERS
// ================================

app.on("certificate-error", (event, webContents, url, error, certificate, callback) => {
    event.preventDefault();
    callback(true);
});

app.whenReady().then(() => {
    session.defaultSession.setUserAgent(CHROME_USER_AGENT);

    const galaxySession = session.fromPartition(PARTITION_NAME);
    galaxySession.setUserAgent(CHROME_USER_AGENT);

    historyFile = path.join(app.getPath("userData"), "galaxy-history.json");
    loadHistory();

    galaxySession.on("will-download", (event, item) => {
        item.once("done", (e, state) => {
            if (state === "completed" && win && !win.isDestroyed()) {
                win.webContents.send("download-completed", item.getFilename());
            }
        });
    });

    createWindow();
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});
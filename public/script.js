let galaxySearchMode = "";
const searchInput = document.getElementById("searchInput");
const suggestionsBox = document.getElementById("suggestions");
const compactHeader = document.getElementById("compactHeader");
const compactSearchSlot = document.getElementById("compactSearchSlot");
const galaxyForm = document.getElementById("galaxySearchForm");
const resultsBox = document.getElementById("searchResults");
const resultsCount = document.getElementById("resultsCount");
const aiAnswerBox = document.getElementById("aiAnswerBox");
const aiAnswerText = document.getElementById("aiAnswerText");

const galaxySuggestions = [
    "Artificial Intelligence",
    "Artificial Intelligence News",
    "Artificial Intelligence Tools",
    "YouTube",
    "YouTube Music",
    "YouTube Videos",
    "Google",
    "Google Search",
    "Google Maps",
    "Gmail",
    "Facebook",
    "Instagram",
    "WhatsApp Web",
    "Technology News",
    "Galaxy Browser",
    "Kuthuvilakku",
    "Kamatchi Lamp",
    "Brass Hanging Lamp",
    "Decorative Brass Lamps",
    "Weather Today",
    "India News",
    "Tamil Movies",
    "Tamil Songs",
    "Cricket News",
    "ISRO",
    "NASA"
];

function setSearch(type, button) {
    galaxySearchMode = type;
    document.querySelectorAll(".galaxy-nav .nav-item, .c-nav-btn").forEach(item => item.classList.remove("active"));
    if (button) button.classList.add("active");

    document.querySelectorAll(".galaxy-nav .nav-item, .c-nav-btn").forEach(el => {
        const onclickAttr = el.getAttribute("onclick") || "";
        if (onclickAttr.includes(`'${type}'`)) {
            el.classList.add("active");
        }
    });

    if (type === "isch") searchInput.placeholder = "Search Images...";
    else if (type === "vid") searchInput.placeholder = "Search Videos...";
    else searchInput.placeholder = "Search the Galaxy...";

    if (searchInput.value.trim() !== "") {
        galaxyForm.requestSubmit();
    }
}

// ========================================
// FLOATING SIDE DOCK: LEFT (WhatsApp, Facebook) & RIGHT (GPay, PhonePe)
// ========================================
function initFloatingQuickDock() {
    if (document.getElementById("gkFloatingStyles")) return;

    const style = document.createElement("style");
    style.id = "gkFloatingStyles";
    style.textContent = `
        .gk-float-dock {
            position: fixed;
            top: 50%;
            transform: translateY(-50%);
            display: flex;
            flex-direction: column;
            gap: 14px;
            z-index: 9990;
        }
        .gk-float-left { left: 16px; }
        .gk-float-right { right: 16px; }

        .gk-float-btn {
            position: relative;
            width: 48px;
            height: 48px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            text-decoration: none;
            color: #ffffff;
            font-size: 22px;
            font-weight: 800;
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.25);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            transition: transform 0.22s ease, box-shadow 0.22s ease;
        }
        .gk-float-btn:hover {
            transform: scale(1.14);
            box-shadow: 0 10px 26px rgba(0, 0, 0, 0.5), 0 0 0 2px rgba(255, 255, 255, 0.55);
        }
        .gk-float-btn::after {
            content: attr(data-label);
            position: absolute;
            white-space: nowrap;
            background: rgba(15, 23, 42, 0.92);
            color: #ffffff;
            font-size: 12px;
            font-weight: 600;
            padding: 4px 10px;
            border-radius: 8px;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.2s ease, transform 0.2s ease;
            border: 1px solid rgba(255, 255, 255, 0.15);
        }
        .gk-float-left .gk-float-btn::after {
            left: 58px;
            transform: translateX(-6px);
        }
        .gk-float-right .gk-float-btn::after {
            right: 58px;
            transform: translateX(6px);
        }
        .gk-float-btn:hover::after {
            opacity: 1;
            transform: translateX(0);
        }

        .gk-wa { background: linear-gradient(135deg, #25D366, #128C7E); }
        .gk-fb { background: linear-gradient(135deg, #1877F2, #0C56B5); }
        .gk-gpay { background: #ffffff; color: #1f2937; font-size: 13px; letter-spacing: -0.3px; }
        .gk-phonepe { background: linear-gradient(135deg, #5f259f, #421475); font-size: 17px; }

        @media (max-width: 768px) {
            .gk-float-dock {
                top: auto;
                bottom: 18px;
                transform: none;
                gap: 10px;
            }
            .gk-float-left { left: 10px; }
            .gk-float-right { right: 10px; }
            .gk-float-btn {
                width: 42px;
                height: 42px;
                font-size: 18px;
            }
            .gk-gpay { font-size: 11px; }
            .gk-phonepe { font-size: 15px; }
            .gk-float-btn::after { display: none; }
        }
    `;
    document.head.appendChild(style);

    // Left Dock: WhatsApp & Facebook
    const leftDock = document.createElement("div");
    leftDock.className = "gk-float-dock gk-float-left";
    leftDock.innerHTML = `
        <a href="https://web.whatsapp.com" target="_blank" rel="noopener noreferrer" class="gk-float-btn gk-wa" data-label="WhatsApp Web" title="WhatsApp Web">
            <i class="fa-brands fa-whatsapp"></i>
        </a>
        <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" class="gk-float-btn gk-fb" data-label="Facebook" title="Facebook">
            <i class="fa-brands fa-facebook-f"></i>
        </a>
    `;

    // Right Dock: Google Pay & PhonePe
    const rightDock = document.createElement("div");
    rightDock.className = "gk-float-dock gk-float-right";
    rightDock.innerHTML = `
        <a href="https://pay.google.com" target="_blank" rel="noopener noreferrer" class="gk-float-btn gk-gpay" data-label="Google Pay (GPay)" title="Google Pay (GPay)">
            <span style="font-weight:900;"><span style="color:#4285F4;">G</span><span style="color:#1f2937;">Pay</span></span>
        </a>
        <a href="https://www.phonepe.com" target="_blank" rel="noopener noreferrer" class="gk-float-btn gk-phonepe" data-label="PhonePe" title="PhonePe">
            <span style="font-weight:900;">पे</span>
        </a>
    `;

    document.body.appendChild(leftDock);
    document.body.appendChild(rightDock);
}

// LIVE WEATHER WIDGET LOGIC
async function loadLiveWeather() {
    const city = localStorage.getItem("galaxyWeatherCity") || "Chennai";
    const weatherText = document.getElementById("weatherText");
    const compactWeatherText = document.getElementById("compactWeatherText");
    try {
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
        const geoData = await geoRes.json();
        if (!geoData.results || geoData.results.length === 0) {
            weatherText.textContent = `${city} • N/A`;
            if (compactWeatherText) compactWeatherText.textContent = "N/A";
            return;
        }
        const { latitude, longitude, name } = geoData.results[0];
        const wRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
        const wData = await wRes.json();
        const temp = Math.round(wData.current_weather.temperature);
        weatherText.textContent = `${name} • ${temp}°C`;
        if (compactWeatherText) compactWeatherText.textContent = `${temp}°C`;
    } catch (e) {
        weatherText.textContent = `${city} • 29°C`;
        if (compactWeatherText) compactWeatherText.textContent = "29°C";
    }
}

function openCityModal() {
    document.getElementById("weatherCityInput").value = localStorage.getItem("galaxyWeatherCity") || "Chennai";
    document.getElementById("cityModal").style.display = "flex";
}

function saveWeatherCity() {
    const city = document.getElementById("weatherCityInput").value.trim();
    if (city) {
        localStorage.setItem("galaxyWeatherCity", city);
        loadLiveWeather();
    }
    closeModal("cityModal");
}

// CUSTOM SHORTCUTS LOGIC
const defaultShortcuts = [
    { name: "YouTube", url: "https://www.youtube.com", icon: "icons/youtube.png" },
    { name: "Gmail", url: "https://mail.google.com", icon: "icons/gmail.png" },
    { name: "Google Maps", url: "https://maps.google.com", icon: "icons/maps.png" },
    { name: "Facebook", url: "https://www.facebook.com", icon: "icons/facebook.png" },
    { name: "Instagram", url: "https://www.instagram.com", icon: "icons/instagram.png" }
];

function renderShortcuts() {
    const container = document.getElementById("shortcutsContainer");
    if (!container) return;
    const saved = JSON.parse(localStorage.getItem("galaxyShortcuts") || "null") || defaultShortcuts;
    container.innerHTML = "";

    saved.forEach((item, index) => {
        const a = document.createElement("a");
        a.className = "shortcut";
        a.href = item.url;
        a.target = "_blank";

        let domain = "";
        try { domain = new URL(item.url).hostname; } catch (e) {}
        const fallbackIcon = `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;

        a.innerHTML = `
            <button type="button" class="shortcut-delete" title="Remove" onclick="deleteShortcut(event, ${index})">×</button>
            <div class="shortcut-icon">
                <img src="${item.icon || fallbackIcon}" onerror="this.src='${fallbackIcon}'" alt="${item.name}">
            </div>
            <div class="shortcut-name">${item.name}</div>
        `;
        container.appendChild(a);
    });

    const addBtn = document.createElement("div");
    addBtn.className = "shortcut add-shortcut-btn";
    addBtn.onclick = () => {
        document.getElementById("shortcutNameInput").value = "";
        document.getElementById("shortcutUrlInput").value = "";
        document.getElementById("shortcutModal").style.display = "flex";
    };
    addBtn.innerHTML = `
        <div class="shortcut-icon"><i class="fa-solid fa-plus"></i></div>
        <div class="shortcut-name">Add Shortcut</div>
    `;
    container.appendChild(addBtn);
}

function saveNewShortcut() {
    const name = document.getElementById("shortcutNameInput").value.trim();
    let url = document.getElementById("shortcutUrlInput").value.trim();
    if (!name || !url) return;
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
        url = "https://" + url;
    }
    const saved = JSON.parse(localStorage.getItem("galaxyShortcuts") || "null") || [...defaultShortcuts];
    saved.push({ name, url });
    localStorage.setItem("galaxyShortcuts", JSON.stringify(saved));
    renderShortcuts();
    closeModal("shortcutModal");
}

function deleteShortcut(event, index) {
    event.preventDefault();
    event.stopPropagation();
    const saved = JSON.parse(localStorage.getItem("galaxyShortcuts") || "null") || [...defaultShortcuts];
    saved.splice(index, 1);
    localStorage.setItem("galaxyShortcuts", JSON.stringify(saved));
    renderShortcuts();
}

function closeModal(id) {
    document.getElementById(id).style.display = "none";
}

// LIVE COSMIC NEWS FEED LOGIC
async function loadGalaxyNews(category, tabBtn) {
    if (tabBtn) {
        document.querySelectorAll(".news-tab").forEach(t => t.classList.remove("active"));
        tabBtn.classList.add("active");
    }
    const grid = document.getElementById("newsGrid");
    if (!grid) return;
    grid.innerHTML = `<div class="news-card"><p>Fetching latest updates...</p></div>`;

    try {
        const res = await fetch(`/api/news?cat=${encodeURIComponent(category)}`);
        const data = await res.json();
        if (!data.articles || data.articles.length === 0) {
            grid.innerHTML = `<div class="news-card"><p>No headlines available right now.</p></div>`;
            return;
        }
        grid.innerHTML = "";
        data.articles.forEach(art => {
            let domain = "news";
            try { domain = new URL(art.url).hostname.replace("www.", ""); } catch (e) {}
            const fav = `https://www.google.com/s2/favicons?sz=32&domain=${domain}`;

            const card = document.createElement("a");
            card.className = "news-card";
            card.href = art.url;
            card.target = "_blank";
            card.rel = "noopener noreferrer";
            card.innerHTML = `
                <div>
                    <div class="news-card-source">
                        <img src="${fav}" alt="" onerror="this.style.display='none'">
                        <span>${domain}</span>
                    </div>
                    <h4>${art.title || "News Update"}</h4>
                </div>
                <p>${art.content || ""}</p>
            `;
            grid.appendChild(card);
        });
    } catch (e) {
        grid.innerHTML = `<div class="news-card"><p>Unable to load news feed.</p></div>`;
    }
}

// Voice Search (Supports Tamil & English)
const voiceBtn = document.getElementById("voiceBtn");
if (voiceBtn && 'webkitSpeechRecognition' in window) {
    const recognition = new webkitSpeechRecognition();
    recognition.lang = 'ta-IN';
    recognition.interimResults = false;
    voiceBtn.onclick = () => {
        searchInput.placeholder = "பேசுங்கள் / Listening...";
        voiceBtn.style.color = "#ef4444";
        recognition.start();
    };
    recognition.onresult = (event) => {
        searchInput.value = event.results[0][0].transcript;
        searchInput.placeholder = "Search the Galaxy...";
        voiceBtn.style.color = "#1d4ed8";
        galaxyForm.requestSubmit();
    };
    recognition.onerror = () => {
        searchInput.placeholder = "Search the Galaxy...";
        voiceBtn.style.color = "#1d4ed8";
    };
    recognition.onend = () => {
        voiceBtn.style.color = "#1d4ed8";
    };
} else if (voiceBtn) {
    voiceBtn.style.display = "none";
}

// Sticky Compact Header on Scroll
const searchPlaceholder = document.createElement("div");
searchPlaceholder.style.width = "100%";
searchPlaceholder.style.maxWidth = "680px";
searchPlaceholder.style.margin = "28px auto 15px";
searchPlaceholder.style.height = galaxyForm.offsetHeight + "px";
searchPlaceholder.style.display = "none";
galaxyForm.parentNode.insertBefore(searchPlaceholder, galaxyForm);

window.addEventListener("scroll", function () {
    if (window.scrollY > 150) {
        document.body.classList.add("is-scrolled");
        if (compactHeader) compactHeader.style.display = "flex";
        searchPlaceholder.style.display = "block";
        if (compactSearchSlot && galaxyForm.parentNode !== compactSearchSlot) {
            compactSearchSlot.appendChild(galaxyForm);
        }
    } else {
        document.body.classList.remove("is-scrolled");
        if (compactHeader) compactHeader.style.display = "none";
        searchPlaceholder.style.display = "none";
        if (galaxyForm.parentNode !== searchPlaceholder.parentNode) {
            searchPlaceholder.parentNode.insertBefore(galaxyForm, searchPlaceholder);
        }
    }
    if (suggestionsBox.innerHTML !== "") positionSuggestionsBox();
});

// GALAXY SMART AUTO SUGGESTIONS (DEBOUNCED + ABORT CONTROLLER)
let suggestTimer = null;
let suggestAbortController = null;
let selectedSuggestIndex = -1;

function positionSuggestionsBox() {
    const rect = galaxyForm.getBoundingClientRect();
    suggestionsBox.style.position = "fixed";
    suggestionsBox.style.top = (rect.bottom + 6) + "px";
    suggestionsBox.style.left = rect.left + "px";
    suggestionsBox.style.width = rect.width + "px";
    suggestionsBox.style.maxWidth = rect.width + "px";
    suggestionsBox.style.margin = "0";
    suggestionsBox.style.zIndex = "10010";
}

function renderSuggestionList(items, queryText) {
    suggestionsBox.innerHTML = "";
    selectedSuggestIndex = -1;
    if (!items || items.length === 0) return;

    positionSuggestionsBox();

    items.slice(0, 8).forEach(item => {
        const div = document.createElement("div");
        div.className = "suggestion-item";
        div.dataset.value = item;
        div.style.display = "flex";
        div.style.alignItems = "center";
        div.style.gap = "10px";

        const idx = item.toLowerCase().indexOf(queryText.toLowerCase());
        let labelHtml = item;
        if (idx !== -1) {
            const before = item.slice(0, idx);
            const match = item.slice(idx, idx + queryText.length);
            const after = item.slice(idx + queryText.length);
            labelHtml = `${before}<strong style="color:#60a5fa;">${match}</strong>${after}`;
        }

        div.innerHTML = `<i class="fa-solid fa-magnifying-glass" style="color:#94a3b8; font-size:12px;"></i> <span>${labelHtml}</span>`;

        div.addEventListener("click", function () {
            searchInput.value = item;
            suggestionsBox.innerHTML = "";
            galaxyForm.requestSubmit();
        });

        suggestionsBox.appendChild(div);
    });
}

searchInput.addEventListener("input", function () {
    const rawText = searchInput.value.trim();
    const text = rawText.toLowerCase();

    clearTimeout(suggestTimer);
    if (suggestAbortController) {
        suggestAbortController.abort();
        suggestAbortController = null;
    }

    if (text.length < 3) {
        suggestionsBox.innerHTML = "";
        return;
    }

    const historyItems = JSON.parse(localStorage.getItem("galaxyHistory") || "[]");
    const combinedPool = Array.from(new Set([...historyItems, ...galaxySuggestions]));

    const startsWithMatches = combinedPool.filter(item =>
        item.toLowerCase().startsWith(text)
    );
    const containsMatches = combinedPool.filter(item =>
        item.toLowerCase().includes(text) &&
        !item.toLowerCase().startsWith(text)
    );
    const instantMatches = [...startsWithMatches, ...containsMatches];

    renderSuggestionList(instantMatches, rawText);

    // 300ms Debounce + Abort previous pending request
    suggestTimer = setTimeout(async () => {
        try {
            suggestAbortController = new AbortController();
            const res = await fetch(`/api/suggest?q=${encodeURIComponent(rawText)}`, {
                signal: suggestAbortController.signal
            });
            if (!res.ok) return;
            const data = await res.json();
            if (searchInput.value.trim().toLowerCase() === text && Array.isArray(data.suggestions) && data.suggestions.length > 0) {
                const merged = Array.from(new Set([...instantMatches, ...data.suggestions]));
                renderSuggestionList(merged, rawText);
            }
        } catch (e) {}
    }, 300);
});

searchInput.addEventListener("keydown", function (e) {
    const items = suggestionsBox.querySelectorAll(".suggestion-item");
    if (items.length === 0) return;

    if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedSuggestIndex = (selectedSuggestIndex + 1) % items.length;
        updateSuggestionHighlight(items);
    } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedSuggestIndex = (selectedSuggestIndex - 1 + items.length) % items.length;
        updateSuggestionHighlight(items);
    } else if (e.key === "Enter" && selectedSuggestIndex >= 0) {
        e.preventDefault();
        searchInput.value = items[selectedSuggestIndex].dataset.value;
        suggestionsBox.innerHTML = "";
        galaxyForm.requestSubmit();
    } else if (e.key === "Escape") {
        suggestionsBox.innerHTML = "";
    }
});

function updateSuggestionHighlight(items) {
    items.forEach((el, idx) => {
        if (idx === selectedSuggestIndex) {
            el.style.background = "#2563eb";
            searchInput.value = el.dataset.value;
        } else {
            el.style.background = "";
        }
    });
}

window.addEventListener("resize", () => {
    if (suggestionsBox.innerHTML !== "") positionSuggestionsBox();
});

document.addEventListener("click", (e) => {
    if (!galaxyForm.contains(e.target) &&
        !suggestionsBox.contains(e.target)) {
        suggestionsBox.innerHTML = "";
    }
});

// SEARCH HANDLER WITH AI SUMMARY, RICH DETAILS & LOCAL LAMP STOCK
galaxyForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    suggestionsBox.innerHTML = "";
    clearTimeout(suggestTimer);
    if (suggestAbortController) suggestAbortController.abort();

    let query = searchInput.value.trim();
    if (!query) return;

    saveHistory(query);

    aiAnswerBox.style.display = "none";
    resultsCount.textContent = "";
    resultsBox.innerHTML = "<div class='search-result'>Searching GALAXY...</div>";

    try {
        const searchApiUrl = `/api/web-search?q=${encodeURIComponent(query)}&type=${galaxySearchMode}`;
        const response = await fetch(searchApiUrl);
        if (!response.ok) throw new Error("Search API error");
        const data = await response.json();

        if (data.answer && galaxySearchMode === "") {
            aiAnswerText.textContent = data.answer;
            aiAnswerBox.style.display = "block";
        }

        resultsBox.innerHTML = "";

        if (galaxySearchMode === "" && Array.isArray(data.localStock) && data.localStock.length > 0) {
            const stockBox = document.createElement("div");
            stockBox.className = "search-result";
            stockBox.style.border = "1px solid rgba(253, 224, 71, 0.55)";
            stockBox.style.background = "linear-gradient(135deg, rgba(45, 32, 10, 0.85), rgba(20, 16, 48, 0.9))";

            let stockRows = data.localStock.map(item => `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid rgba(255,255,255,0.08);">
                    <div>
                        <strong style="color:#fde047;">${item.sku}</strong> — <span style="color:#fff;">${item.name}</span>
                        <div style="font-size:12px; color:#cbd5e1;">${item.category} | ${item.size} | ${item.weight}</div>
                    </div>
                    <div style="text-align:right;">
                        <div style="color:#4ade80; font-weight:bold;">Rs. ${item.price}</div>
                        <div style="font-size:12px; color:${item.stock > 5 ? '#86efac' : '#fca5a5'};">Stock: ${item.stock}</div>
                    </div>
                </div>
            `).join("");

            stockBox.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <span style="color:#fde047; font-weight:bold; font-size:14px;">
                        <i class="fa-solid fa-boxes-stacked"></i> GALAXY Lamp Inventory
                    </span>
                    <a href="/inventory" style="background:#b8860b; color:#fff; padding:4px 12px; border-radius:14px; font-size:12px; text-decoration:none; font-weight:bold;">
                        Open Inventory →
                    </a>
                </div>
                ${stockRows}
            `;
            resultsBox.appendChild(stockBox);
        }

        if (!data.results || data.results.length === 0) {
            if (!data.localStock || data.localStock.length === 0) {
                resultsBox.innerHTML = "<div class='search-result'>No results found.</div>";
            }
            return;
        }

        resultsCount.textContent = `Found ${data.results.length} results for "${query}"${data.cached ? " (Instant)" : ""}`;

        if (galaxySearchMode === "isch") {
            const grid = document.createElement("div");
            grid.className = "image-grid";
            data.results.forEach(item => {
                if (item.img_src || item.thumbnail || item.url) {
                    const card = document.createElement("a");
                    card.className = "image-card";
                    card.href = item.url;
                    card.target = "_blank";
                    card.innerHTML = `
                        <img src="${item.img_src || item.thumbnail || item.url}" alt="${item.title || 'Image'}" loading="lazy">
                        <span>${item.title || 'View Image'}</span>
                    `;
                    grid.appendChild(card);
                }
            });
            resultsBox.appendChild(grid);
            return;
        }

        data.results.forEach(item => {
            const resultItem = document.createElement("div");
            resultItem.className = "search-result";

            let hostname = "galaxy.search";
            try { hostname = new URL(item.url).hostname.replace("www.", ""); } catch (e) {}
            const faviconUrl = `https://www.google.com/s2/favicons?sz=64&domain=${hostname}`;

            const sourceDiv = document.createElement("div");
            sourceDiv.className = "result-source";
            sourceDiv.innerHTML = `
                <img class="result-favicon" src="${faviconUrl}" alt="" onerror="this.style.display='none'">
                <div class="result-meta">
                    <span class="result-domain">${item.siteName || hostname}</span>
                    <span class="result-url">${item.url || ""}</span>
                </div>
            `;
            resultItem.appendChild(sourceDiv);

            const title = document.createElement("h3");
            const titleLink = document.createElement("a");
            titleLink.href = item.url;
            titleLink.textContent = item.title || "Untitled";
            titleLink.target = "_blank";
            titleLink.rel = "noopener noreferrer";
            title.appendChild(titleLink);
            resultItem.appendChild(title);

            if (galaxySearchMode === "vid" && item.url && item.url.includes("youtube.com/watch?v=")) {
                const videoId = new URL(item.url).searchParams.get("v");
                if (videoId) {
                    const iframe = document.createElement("iframe");
                    iframe.width = "100%";
                    iframe.height = "315";
                    iframe.style.borderRadius = "12px";
                    iframe.style.border = "none";
                    iframe.style.marginTop = "10px";
                    iframe.src = `https://www.youtube.com/embed/${videoId}`;
                    iframe.allowFullscreen = true;
                    resultItem.appendChild(iframe);
                }
            }

            const fullText = (item.snippet || item.content || item.description || "").trim();
            if (fullText) {
                const descDiv = document.createElement("p");
                descDiv.style.marginTop = "8px";
                descDiv.style.fontSize = "13.5px";
                descDiv.style.lineHeight = "1.55";
                descDiv.style.color = "#d1d5db";

                if (item.publishedDate) {
                    const dateSpan = document.createElement("span");
                    dateSpan.style.color = "#9ca3af";
                    dateSpan.textContent = `${item.publishedDate} · `;
                    descDiv.appendChild(dateSpan);
                }

                const maxLen = 175;
                if (fullText.length > maxLen) {
                    const shortSpan = document.createElement("span");
                    shortSpan.textContent = fullText.substring(0, maxLen) + "... ";

                    const fullSpan = document.createElement("span");
                    fullSpan.textContent = fullText + " ";
                    fullSpan.style.display = "none";

                    const toggleLink = document.createElement("a");
                    toggleLink.href = "#";
                    toggleLink.textContent = "Read more";
                    toggleLink.style.color = "#60a5fa";
                    toggleLink.style.textDecoration = "none";
                    toggleLink.style.fontWeight = "500";

                    toggleLink.onclick = function (e) {
                        e.preventDefault();
                        if (fullSpan.style.display === "none") {
                            shortSpan.style.display = "none";
                            fullSpan.style.display = "inline";
                            toggleLink.textContent = "Show less";
                        } else {
                            shortSpan.style.display = "inline";
                            fullSpan.style.display = "none";
                            toggleLink.textContent = "Read more";
                        }
                    };

                    descDiv.appendChild(shortSpan);
                    descDiv.appendChild(fullSpan);
                    descDiv.appendChild(toggleLink);
                } else {
                    const textSpan = document.createElement("span");
                    textSpan.textContent = fullText;
                    descDiv.appendChild(textSpan);
                }

                resultItem.appendChild(descDiv);
            }

            resultsBox.appendChild(resultItem);
        });
    } catch (error) {
        resultsBox.innerHTML = "<div class='search-result'>GALAXY Search Error. Please check your backend server.</div>";
        console.error(error);
    }
});

function saveHistory(query) {
    const normalize = text => text.toLowerCase().trim().replace(/\s+/g, " ");
    let history = JSON.parse(localStorage.getItem("galaxyHistory") || "[]");
    history = history.filter(item => normalize(item) !== normalize(query));
    history.unshift(query);
    localStorage.setItem("galaxyHistory", JSON.stringify(history.slice(0, 10)));
    showHistory();
}

function showHistory() {
    let history = JSON.parse(localStorage.getItem("galaxyHistory") || "[]");
    let box = document.getElementById("searchHistory");
    if (!box) return;
    let historyContainer = box.parentElement;
    box.innerHTML = "";

    if (history.length === 0) {
        historyContainer.style.display = "none";
        return;
    }

    historyContainer.style.display = "block";
    history.forEach(item => {
        let div = document.createElement("div");
        div.className = "history-item";
        div.innerHTML = '<i class="fa-solid fa-clock-rotate-left" style="color: #60a5fa;"></i> ' + item;
        div.onclick = () => {
            searchInput.value = item;
            galaxyForm.requestSubmit();
        };
        box.appendChild(div);
    });
}

function clearHistory() {
    localStorage.removeItem("galaxyHistory");
    showHistory();
}

// Initialize on load
initFloatingQuickDock();
loadLiveWeather();
renderShortcuts();
showHistory();
loadGalaxyNews("Tamil Nadu Chennai India News");

// GALAXY BROWSER ADDRESS BAR SEARCH
const addressSearchParams = new URLSearchParams(window.location.search);
const addressSearchQuery = addressSearchParams.get("q");

if (addressSearchQuery) {
    searchInput.value = addressSearchQuery;
    galaxyForm.requestSubmit();
}

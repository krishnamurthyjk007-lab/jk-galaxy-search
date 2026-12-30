<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>GK GALAXY App — 2027 Smart Hub</title>
    <meta name="theme-color" content="#050814">
    <link rel="manifest" href="manifest-app.json">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Noto+Sans+Tamil:wght@400;600;700;800&display=swap" rel="stylesheet">
    <style>
        :root {
            --glass-bg: rgba(255, 255, 255, 0.08);
            --glass-bg-hover: rgba(255, 255, 255, 0.14);
            --glass-border: rgba(255, 255, 255, 0.22);
            --glass-highlight: rgba(255, 255, 255, 0.45);
            --text-main: #f8fafc;
            --text-muted: #94a3b8;
            --neon-blue: #38bdf8;
        }
        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
        body {
            margin: 0;
            padding: 0 0 100px 0;
            font-family: 'Inter', 'Noto Sans Tamil', sans-serif;
            color: var(--text-main);
            background: #050814;
            min-height: 100vh;
            overflow-x: hidden;
        }
        .bg-orbs {
            position: fixed; inset: 0; z-index: -1; pointer-events: none;
            background: radial-gradient(circle at 20% 20%, rgba(37, 99, 235, 0.35), transparent 40%),
                        radial-gradient(circle at 80% 15%, rgba(13, 148, 136, 0.30), transparent 42%),
                        radial-gradient(circle at 50% 85%, rgba(124, 58, 237, 0.28), transparent 45%),
                        #050814;
        }
        .top-bar {
            position: sticky; top: 0; z-index: 100;
            backdrop-filter: blur(20px); background: rgba(5, 8, 20, 0.78);
            border-bottom: 1px solid var(--glass-border); padding: 12px 18px;
        }
        .top-inner {
            max-width: 1180px; margin: 0 auto;
            display: flex; justify-content: space-between; align-items: center; gap: 10px;
        }
        .brand { display: flex; align-items: center; gap: 10px; }
        .brand-3d {
            width: 42px; height: 42px; border-radius: 14px;
            background: linear-gradient(145deg, #2563eb, #0d9488);
            display: flex; align-items: center; justify-content: center;
            font-weight: 800; font-size: 16px; flex-shrink: 0;
            box-shadow: 0 8px 20px rgba(37, 99, 235, 0.45), inset 0 2px 3px rgba(255,255,255,0.5);
        }
        .brand h1 { margin: 0; font-size: 16px; font-weight: 800; white-space: nowrap; }
        .brand h1 span {
            background: linear-gradient(90deg, #38bdf8, #2dd4bf);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .brand p { margin: 2px 0 0 0; font-size: 10.5px; color: var(--text-muted); }
        .top-actions { display: flex; gap: 6px; align-items: center; }
        .glass-pill-btn {
            background: var(--glass-bg); border: 1px solid var(--glass-border);
            color: #fff; padding: 7px 13px; border-radius: 20px;
            font-size: 11.5px; font-weight: 600; cursor: pointer; white-space: nowrap;
        }
        .container { max-width: 1180px; margin: 0 auto; padding: 18px; }
        .gemini-banner {
            background: linear-gradient(135deg, rgba(56, 189, 248, 0.14), rgba(167, 139, 250, 0.12));
            border: 1px solid rgba(56, 189, 248, 0.35);
            border-radius: 18px; padding: 11px 16px; margin-bottom: 18px;
            display: flex; justify-content: space-between; align-items: center;
            flex-wrap: wrap; gap: 8px; font-size: 12px;
        }
        .search-hero { text-align: center; padding: 14px 8px 10px 8px; }
        .search-hero h2 {
            margin: 0 0 6px 0; font-size: clamp(20px, 3.2vw, 28px); font-weight: 800;
            background: linear-gradient(90deg, #fff, #7dd3fc, #5eead4);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .search-hero p { margin: 0 0 16px 0; font-size: 13px; color: var(--text-muted); }
        .glass-search-bar {
            max-width: 760px; width: 100%; margin: 0 auto 14px auto;
            display: flex; align-items: center; gap: 8px;
            background: rgba(255, 255, 255, 0.10); border: 1px solid rgba(255, 255, 255, 0.28);
            backdrop-filter: blur(22px); border-radius: 22px; padding: 7px 10px 7px 16px;
            box-shadow: 0 14px 36px rgba(0, 0, 0, 0.4);
        }
        .glass-search-bar input {
            flex: 1; min-width: 0; background: transparent; border: none; outline: none;
            color: #fff; font-size: 15px; font-family: inherit; padding: 10px 0;
        }
        .glass-search-bar input::placeholder { color: #cbd5e1; }
        .btn-3d-round {
            width: 44px; height: 44px; border-radius: 15px; flex-shrink: 0;
            border: 1px solid rgba(255,255,255,0.35);
            background: linear-gradient(145deg, rgba(56,189,248,0.45), rgba(37,99,235,0.65));
            color: #fff; font-size: 18px; cursor: pointer;
        }
        .btn-3d-round.listening { background: #f43f5e; animation: pulse 1s infinite; }
        @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.08); } }
        .btn-3d-search {
            background: linear-gradient(145deg, #0d9488, #2563eb); flex-shrink: 0;
            border: 1px solid rgba(255,255,255,0.35); color: #fff;
            font-weight: 700; font-size: 13px; padding: 11px 18px; border-radius: 15px; cursor: pointer;
        }
        .quick-tags { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; margin-bottom: 18px; }
        .q-tag {
            background: var(--glass-bg); border: 1px solid var(--glass-border);
            color: #e2e8f0; font-size: 12px; padding: 6px 12px; border-radius: 18px; cursor: pointer;
        }
        #smartResultPanel, #adminPanel {
            display: none; margin: 0 auto 24px auto; max-width: 980px;
            background: rgba(15, 23, 42, 0.90); border: 1px solid rgba(56, 189, 248, 0.45);
            backdrop-filter: blur(22px); border-radius: 22px; padding: 18px;
        }
        .res-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; }
        .res-header h3 { margin: 0; font-size: 16px; color: #7dd3fc; }
        .live-badge {
            background: rgba(34, 197, 94, 0.18); border: 1px solid rgba(34, 197, 94, 0.5);
            color: #86efac; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 700;
        }
        .res-actions { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
        .action-card {
            background: rgba(255,255,255,0.06); border: 1px solid var(--glass-border);
            border-radius: 16px; padding: 14px; text-decoration: none; color: #fff;
            display: flex; flex-direction: column; gap: 5px;
        }
        .action-card:hover { border-color: var(--neon-blue); }
        .action-card strong { font-size: 14px; }
        .action-card span { font-size: 11.5px; color: var(--text-muted); }

        .admin-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 14px; }
        .admin-input {
            width: 100%; padding: 10px 12px; border-radius: 12px;
            border: 1px solid var(--glass-border); background: rgba(255,255,255,0.08);
            color: #fff; font-size: 14px; outline: none;
        }
        .admin-out {
            background: rgba(34, 197, 94, 0.12); border: 1px solid rgba(34, 197, 94, 0.4);
            border-radius: 14px; padding: 14px; font-size: 14px; line-height: 1.6;
        }

        .section-title { font-size: 15px; font-weight: 700; color: #e2e8f0; margin: 22px 0 12px 4px; }
        .glass-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 14px; }
        .icon-3d-tile {
            background: linear-gradient(155deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.04) 100%);
            border: 1px solid var(--glass-border); border-top: 1px solid var(--glass-highlight);
            backdrop-filter: blur(18px); border-radius: 20px;
            padding: 14px 8px 12px 8px; text-align: center;
            text-decoration: none; color: #fff; cursor: pointer;
            box-shadow: 0 10px 22px rgba(0,0,0,0.36);
            display: flex; flex-direction: column; align-items: center; gap: 7px;
            transition: transform 0.16s, border-color 0.2s;
        }
        .icon-3d-tile:hover { transform: translateY(-4px) scale(1.03); border-color: rgba(125,211,252,0.65); }
        .icon-3d-tile strong { font-size: 12.5px; font-weight: 700; line-height: 1.2; }
        .icon-3d-tile span { font-size: 10.5px; color: #cbd5e1; }

        .logo-box {
            width: 54px; height: 54px; border-radius: 16px; background: #ffffff;
            display: flex; align-items: center; justify-content: center; padding: 7px;
            box-shadow: 0 8px 18px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.8);
            overflow: hidden;
        }
        .logo-box img { width: 100%; height: 100%; object-fit: contain; }
        .logo-box.full-img { padding: 0; }
        .logo-box.full-img img { width: 100%; height: 100%; object-fit: cover; border-radius: 16px; }
        .logo-box.sos-orb { background: linear-gradient(145deg, #ef4444, #991b1b); color:#fff; font-size:24px; }

        .glass-dock {
            position: fixed; bottom: 10px; left: 50%; transform: translateX(-50%);
            z-index: 200; display: flex; gap: 6px;
            background: rgba(15, 23, 42, 0.90); backdrop-filter: blur(22px);
            border: 1px solid rgba(255,255,255,0.24); border-radius: 24px;
            padding: 7px 12px; box-shadow: 0 16px 40px rgba(0,0,0,0.6);
        }
        .dock-btn {
            background: transparent; border: none; color: #cbd5e1;
            font-size: 10.5px; font-weight: 600; padding: 5px 12px; border-radius: 16px;
            cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 2px;
        }
        .dock-btn:hover, .dock-btn.active { background: rgba(56, 189, 248, 0.2); color: #fff; }
        .dock-btn .ico { font-size: 17px; }
        .footer { text-align: center; font-size: 12px; color: var(--text-muted); margin-top: 28px; padding: 12px; }
        .footer a { color: var(--neon-blue); text-decoration: none; font-weight: 600; margin: 0 4px; }

        @media (min-width: 768px) {
            body { padding-bottom: 36px; }
            .glass-dock { display: none; }
        }

        /* மொபைல் திரையில் Compact 3-Icon வடிவம் & Search Bar சரிசெய்தல் */
        @media (max-width: 767px) {
            .top-bar { padding: 10px 12px; }
            .brand-3d { width: 36px; height: 36px; font-size: 14px; border-radius: 12px; }
            .brand h1 { font-size: 14px; }
            .brand p { font-size: 9px; }
            .glass-pill-btn { padding: 6px 9px; font-size: 10.5px; }

            .container { padding: 12px 10px; }
            .gemini-banner { padding: 9px 12px; font-size: 11px; margin-bottom: 12px; }
            .search-hero { padding: 8px 4px 6px 4px; }
            .search-hero h2 { font-size: 19px; }
            .search-hero p { font-size: 11.5px; margin-bottom: 12px; }

            .glass-search-bar { padding: 5px 6px 5px 12px; gap: 6px; border-radius: 18px; }
            .glass-search-bar input { font-size: 13px; padding: 8px 0; }
            .btn-3d-round { width: 36px; height: 36px; border-radius: 12px; font-size: 15px; }
            .btn-3d-search { padding: 9px 12px; font-size: 12px; border-radius: 12px; }

            .q-tag { font-size: 11px; padding: 5px 10px; }
            .section-title { font-size: 13.5px; margin: 16px 0 8px 2px; }
            .glass-grid { grid-template-columns: repeat(3, 1fr); gap: 8px; }
            .icon-3d-tile { padding: 10px 4px 9px 4px; border-radius: 16px; gap: 5px; }
            .logo-box { width: 44px; height: 44px; border-radius: 12px; padding: 6px; }
            .logo-box.full-img img { border-radius: 12px; }
            .icon-3d-tile strong { font-size: 11px; }
            .icon-3d-tile span { font-size: 9px; line-height: 1.15; }
        }
    </style>
</head>
<body>
<div class="bg-orbs"></div>

<header class="top-bar">
    <div class="top-inner">
        <div class="brand">
            <div class="brand-3d">GK</div>
            <div>
                <h1>GK GALAXY <span>2027</span></h1>
                <p id="hdrSub">Smart Hub • Local & Global Bridge</p>
            </div>
        </div>
        <div class="top-actions">
            <button class="glass-pill-btn" onclick="detectLocation()">📍 <span id="locText">GPS</span></button>
            <button class="glass-pill-btn" onclick="toggleLang()" id="langBtn">தமிழ்</button>
            <button class="glass-pill-btn" onclick="openAdminGate()" title="Admin">⚙️</button>
        </div>
    </div>
</header>

<main class="container">
    <div class="gemini-banner">
        <div>🚀 <strong>GK GALAXY 2027</strong> — உங்கள் ஸ்மார்ட் உள்ளூர் தேடல் & சேவைகள்</div>
        <div style="color:#86efac; font-weight:700;">● வேகமானது & நேரலை &nbsp; ● 24×7 தயார்</div>
    </div>

    <!-- Admin Panel (PIN: 2037) -->
    <section id="adminPanel">
        <div class="res-header">
            <h3>🔐 GK GALAXY Admin Billing & Profit Calculator</h3>
            <button class="glass-pill-btn" onclick="document.getElementById('adminPanel').style.display='none'">✖ மூடுக</button>
        </div>
        <div class="admin-grid">
            <div>
                <label style="font-size:12px;color:#cbd5e1;">பொருள் / சேவை பெயர்</label>
                <input class="admin-input" id="admItem" placeholder="எ.கா: CCTV 4 Camera Kit">
            </div>
            <div>
                <label style="font-size:12px;color:#cbd5e1;">கொள்முதல் விலை (₹)</label>
                <input class="admin-input" type="number" id="admCost" placeholder="0" oninput="calcProfit()">
            </div>
            <div>
                <label style="font-size:12px;color:#cbd5e1;">விற்பனை விலை (₹)</label>
                <input class="admin-input" type="number" id="admSell" placeholder="0" oninput="calcProfit()">
            </div>
            <div>
                <label style="font-size:12px;color:#cbd5e1;">கொரியர் / கூடுதல் செலவு (₹)</label>
                <input class="admin-input" type="number" id="admExp" placeholder="0" oninput="calcProfit()">
            </div>
        </div>
        <div class="admin-out" id="admOut">
            நிகர லாபம்: <strong>₹0</strong> | லாப விகிதம்: <strong>0%</strong>
        </div>
        <div style="margin-top:12px; display:flex; gap:10px; flex-wrap:wrap;">
            <button class="btn-3d-search" onclick="sendAdminQuote()">💬 வாடிக்கையாளருக்கு WhatsApp Quote அனுப்பு</button>
        </div>
    </section>

    <section class="search-hero">
        <h2 id="heroHeading">Search Anything from A to Z Instantly</h2>
        <p id="heroSub">Example: Rent house, Briyani, Betacap, Metro Ticket, CCTV, Solar — Smart Live Bridge!</p>

        <div class="glass-search-bar">
            <input type="text" id="smartQuery" placeholder="Type rent house, movie, food, medicine, shop..." onkeydown="if(event.key==='Enter') runSmartSearch()">
            <button class="btn-3d-round" id="micBtn" onclick="startVoice()" title="Voice Search">🎤</button>
            <button class="btn-3d-search" onclick="runSmartSearch()" id="searchBtnTxt">Search</button>
        </div>

        <div class="quick-tags">
            <button class="q-tag" onclick="quickSearch('briyani')">🍽️ Briyani</button>
            <button class="q-tag" onclick="quickSearch('Betacap')">💊 Betacap (All Pharmacy)</button>
            <button class="q-tag" onclick="openMetroHub()">🚇 Metro Ticket</button>
            <button class="q-tag" onclick="openEmergencyHub()">🚨 SOS Numbers</button>
            <button class="q-tag" onclick="openGamesHub()">🎮 Games Hub</button>
        </div>
    </section>

    <section id="smartResultPanel">
        <div class="res-header">
            <h3 id="resTitle">🔎 Results</h3>
            <span class="live-badge">🟢 Smart Live Bridge</span>
        </div>
        <div id="resCatBar" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;"></div>
        <div class="res-actions" id="resActions"></div>
    </section>

    <!-- 1. Essentials & GK Galaxy Services -->
    <div class="section-title" id="secServices">✨ Essentials & GK Galaxy Services</div>
    <div class="glass-grid">
        <div class="icon-3d-tile" onclick="openMetroHub()">
            <div class="logo-box"><img src="/api/icon?domain=chennaimetrorail.org" alt="CMRL"></div>
            <strong>Metro Ticket</strong>
            <span data-en="CMRL Live" data-ta="நேரடி டிக்கெட்">CMRL Live</span>
        </div>
        <div class="icon-3d-tile" onclick="openWaOrder('CCTV Installation & Service')">
            <div class="logo-box full-img">
                <img src="cctv.png" onerror="this.src='/api/icon?url=https://img.icons8.com/color/96/dome-camera.png'" alt="CCTV">
            </div>
            <strong>CCTV Service</strong>
            <span data-en="GK Galaxy Direct" data-ta="நேரடி சேவை">GK Galaxy Direct</span>
        </div>
        <div class="icon-3d-tile" onclick="openWaOrder('Solar Panel & Inverter Battery')">
            <div class="logo-box full-img">
                <img src="solar.jpg" onerror="this.src='/api/icon?url=https://img.icons8.com/color/96/solar-panel.png'" alt="Solar">
            </div>
            <strong>Solar & Battery</strong>
            <span data-en="Home Setup" data-ta="வீட்டு அமைப்பு">Home Setup</span>
        </div>
        <div class="icon-3d-tile" onclick="openWaOrder('RO Water Purifier Service')">
            <div class="logo-box" style="background: linear-gradient(145deg, #0ea5e9, #0284c7);">
                <svg viewBox="0 0 64 64" width="40" height="40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="18" y="8" width="28" height="48" rx="6" fill="#ffffff"/>
                    <rect x="22" y="13" width="20" height="14" rx="3" fill="#e0f2fe"/>
                    <path d="M32 16C32 16 26 22 26 25C26 28.3 28.7 31 32 31C35.3 31 38 28.3 38 25C38 22 32 16 32 16Z" fill="#0284c7"/>
                    <rect x="29" y="34" width="6" height="8" rx="2" fill="#64748b"/>
                    <rect x="24" y="46" width="16" height="4" rx="2" fill="#cbd5e1"/>
                </svg>
            </div>
            <strong>RO Water</strong>
            <span data-en="Service & Filter" data-ta="சர்வீஸ் & ஃபில்டர்">Service & Filter</span>
        </div>
        <div class="icon-3d-tile" onclick="openWaOrder('General Enquiry')">
            <div class="logo-box" style="background: linear-gradient(145deg, #25d366, #128c7e);">
                <img src="/api/icon?url=https://img.icons8.com/color/96/whatsapp--v1.png" alt="WhatsApp">
            </div>
            <strong>WhatsApp</strong>
            <span data-en="Direct Chat" data-ta="நேரடி தொடர்பு">Direct Chat</span>
        </div>
        <div class="icon-3d-tile" onclick="openGamesHub()">
            <div class="logo-box" style="background: linear-gradient(145deg, #8b5cf6, #6d28d9);">
                <svg viewBox="0 0 64 64" width="40" height="40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="8" y="18" width="48" height="28" rx="14" fill="#ffffff"/>
                    <path d="M22 27V37M17 32H27" stroke="#6d28d9" stroke-width="4" stroke-linecap="round"/>
                    <circle cx="43" cy="28" r="2.8" fill="#ef4444"/>
                    <circle cx="48" cy="33" r="2.8" fill="#22c55e"/>
                    <circle cx="38" cy="33" r="2.8" fill="#3b82f6"/>
                    <circle cx="43" cy="37" r="2.8" fill="#eab308"/>
                </svg>
            </div>
            <strong>Games Hub</strong>
            <span data-en="Candy Crush+" data-ta="இலவச விளையாட்டு">Candy Crush+</span>
        </div>
        <a href="https://gkgalaxysearch.in/" target="_blank" class="icon-3d-tile">
            <div class="logo-box"><img src="https://gkgalaxysearch.in/icon-192.png" onerror="this.src='/api/icon?url=https://img.icons8.com/color/96/globe--v1.png'" alt="GK Browser"></div>
            <strong>GK Browser</strong>
            <span data-en="Search Engine" data-ta="தேடுபொறி">Search Engine</span>
        </a>
        <div class="icon-3d-tile" onclick="openEmergencyHub()">
            <div class="logo-box"><img src="/api/icon?url=https://img.icons8.com/color/96/ambulance.png" alt="SOS"></div>
            <strong>SOS Emergency</strong>
            <span data-en="All Helplines" data-ta="அவசர எண்கள்">All Helplines</span>
        </div>
    </div>

    <!-- 2. Shopping, Food & Payments -->
    <div class="section-title" id="secShopping">🛍️ Shopping, Food & Payments</div>
    <div class="glass-grid">
        <a href="https://www.amazon.in" target="_blank" class="icon-3d-tile">
            <div class="logo-box"><img src="/api/icon?domain=amazon.in" alt="Amazon"></div>
            <strong>Amazon</strong>
            <span data-en="Deals & Spares" data-ta="சலுகைகள்">Deals & Spares</span>
        </a>
        <a href="https://www.flipkart.com" target="_blank" class="icon-3d-tile">
            <div class="logo-box"><img src="/api/icon?domain=flipkart.com" alt="Flipkart"></div>
            <strong>Flipkart</strong>
            <span data-en="Offers" data-ta="தள்ளுபடிகள்">Offers</span>
        </a>
        <a href="https://www.zomato.com" target="_blank" class="icon-3d-tile">
            <div class="logo-box"><img src="/api/icon?domain=zomato.com" alt="Zomato"></div>
            <strong>Zomato</strong>
            <span data-en="Food Delivery" data-ta="உணவு டெலிவரி">Food Delivery</span>
        </a>
        <a href="https://www.swiggy.com" target="_blank" class="icon-3d-tile">
            <div class="logo-box"><img src="/api/icon?domain=swiggy.com" alt="Swiggy"></div>
            <strong>Swiggy</strong>
            <span data-en="Food & Instamart" data-ta="உணவு & மளிகை">Food & Instamart</span>
        </a>
        <a href="https://blinkit.com" target="_blank" class="icon-3d-tile">
            <div class="logo-box"><img src="/api/icon?domain=blinkit.com" alt="Blinkit"></div>
            <strong>Blinkit</strong>
            <span data-en="10-Min Delivery" data-ta="10 நிமிடத்தில்">10-Min Delivery</span>
        </a>
        <a href="https://www.zeptonow.com" target="_blank" class="icon-3d-tile">
            <div class="logo-box"><img src="/api/icon?domain=zeptonow.com" alt="Zepto"></div>
            <strong>Zepto</strong>
            <span data-en="Instant Grocery" data-ta="உடனடி மளிகை">Instant Grocery</span>
        </a>
        <a href="intent://pay#Intent;scheme=tez;package=com.google.android.apps.nbu.paisa.user;end" class="icon-3d-tile">
            <div class="logo-box"><img src="/api/icon?domain=pay.google.com" alt="GPay"></div>
            <strong>GPay</strong>
            <span data-en="Open GPay App" data-ta="GPay ஆப் திறக்க">Open GPay App</span>
        </a>
        <a href="intent://pay#Intent;scheme=phonepe;package=com.phonepe.app;end" class="icon-3d-tile">
            <div class="logo-box"><img src="/api/icon?domain=phonepe.com" alt="PhonePe"></div>
            <strong>PhonePe</strong>
            <span data-en="Open PhonePe App" data-ta="PhonePe ஆப் திறக்க">Open PhonePe App</span>
        </a>
        <a href="https://www.tnebnet.org/" target="_blank" class="icon-3d-tile">
            <div class="logo-box"><img src="/api/icon?url=https://img.icons8.com/color/96/lightning-bolt.png" alt="TANGEDCO"></div>
            <strong>EB Bill</strong>
            <span data-en="TANGEDCO Pay" data-ta="மின் கட்டணம்">TANGEDCO Pay</span>
        </a>
        <a href="https://www.airtel.in/" target="_blank" class="icon-3d-tile">
            <div class="logo-box"><img src="/api/icon?domain=airtel.in" alt="Airtel"></div>
            <strong>Airtel</strong>
            <span data-en="Recharge & Wi-Fi" data-ta="ரீசார்ஜ் & வைஃபை">Recharge & Wi-Fi</span>
        </a>
        <a href="https://www.jio.com/" target="_blank" class="icon-3d-tile">
            <div class="logo-box"><img src="/api/icon?domain=jio.com" alt="Jio"></div>
            <strong>Jio</strong>
            <span data-en="Recharge & Fiber" data-ta="ரீசார்ஜ் & ஃபைபர்">Recharge & Fiber</span>
        </a>
    </div>

    <!-- 3. All Pharmacies & Medicine Stock -->
    <div class="section-title" id="secPharmacy">💊 All Pharmacies & Medicine Stock</div>
    <div class="glass-grid">
        <div class="icon-3d-tile" onclick="quickSearch('Apollo Pharmacy')">
            <div class="logo-box"><img src="/api/icon?domain=apollopharmacy.in" alt="Apollo"></div>
            <strong>Apollo</strong>
            <span data-en="Medicines & Store" data-ta="மருந்து & கடை">Medicines & Store</span>
        </div>
        <div class="icon-3d-tile" onclick="quickSearch('MedPlus Pharmacy')">
            <div class="logo-box"><img src="/api/icon?domain=medplusmart.com" alt="MedPlus"></div>
            <strong>MedPlus</strong>
            <span data-en="Discount Pharmacy" data-ta="தள்ளுபடி மருந்தகம்">Discount Pharmacy</span>
        </div>
        <div class="icon-3d-tile" onclick="quickSearch('Tata 1mg')">
            <div class="logo-box"><img src="/api/icon?domain=1mg.com" alt="Tata 1mg"></div>
            <strong>Tata 1mg</strong>
            <span data-en="Lab & Medicine" data-ta="மருந்து & டெஸ்ட்">Lab & Medicine</span>
        </div>
        <div class="icon-3d-tile" onclick="quickSearch('PharmEasy')">
            <div class="logo-box"><img src="/api/icon?domain=pharmeasy.in" alt="PharmEasy"></div>
            <strong>PharmEasy</strong>
            <span data-en="Home Delivery" data-ta="வீடு தேடி வரும்">Home Delivery</span>
        </div>
        <div class="icon-3d-tile" onclick="quickSearch('Netmeds')">
            <div class="logo-box"><img src="/api/icon?domain=netmeds.com" alt="Netmeds"></div>
            <strong>Netmeds</strong>
            <span data-en="Online Pharmacy" data-ta="ஆன்லைன் மருந்து">Online Pharmacy</span>
        </div>
        <div class="icon-3d-tile" onclick="quickSearch('Pharmacy near me')">
            <div class="logo-box sos-orb">🏥</div>
            <strong>Near Me</strong>
            <span data-en="All Local Shops" data-ta="அருகில் உள்ள கடை">All Local Shops</span>
        </div>
    </div>

    <footer class="footer">
        © 2027 GK GALAXY (<a href="https://gkgalaxysearch.in/" target="_blank">gkgalaxysearch.in</a>) |
        <a href="https://gkgalaxysearch.in/privacy.html" target="_blank">Privacy Policy</a> |
        Built with <strong>GK GALAXY & Google Gemini</strong>
    </footer>
</main>

<nav class="glass-dock">
    <button class="dock-btn active" onclick="window.scrollTo({top:0,behavior:'smooth'})"><span class="ico">🏠</span><span data-en="Home" data-ta="முகப்பு">Home</span></button>
    <button class="dock-btn" onclick="startVoice()"><span class="ico">🎤</span><span data-en="Voice" data-ta="குரல்">Voice</span></button>
    <button class="dock-btn" onclick="detectLocation()"><span class="ico">📍</span><span data-en="GPS" data-ta="GPS">GPS</span></button>
    <button class="dock-btn" onclick="openWaOrder('General Enquiry')"><span class="ico">💬</span><span>WhatsApp</span></button>
</nav>

<script>
    const OWNER_WA = "919840375625";
    const ADMIN_PIN = "2037";
    let userCoords = null;
    let lang = 'en';

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
        navigator.serviceWorker.register('sw-app.js?v=2027').then((reg) => {
            reg.update();
        }).catch(() => {});
    }

    function openAdminGate() {
        const pin = prompt(lang === 'ta' ? 'அட்மின் PIN எண்ணை உள்ளிடவும்:' : 'Enter Admin PIN:');
        if (pin === ADMIN_PIN) {
            const p = document.getElementById('adminPanel');
            p.style.display = 'block';
            p.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (pin !== null) {
            alert(lang === 'ta' ? 'தவறான PIN எண்!' : 'Incorrect PIN!');
        }
    }

    function calcProfit() {
        const cost = parseFloat(document.getElementById('admCost').value) || 0;
        const sell = parseFloat(document.getElementById('admSell').value) || 0;
        const exp = parseFloat(document.getElementById('admExp').value) || 0;
        const profit = sell - (cost + exp);
        const pct = cost > 0 ? ((profit / cost) * 100).toFixed(1) : 0;
        document.getElementById('admOut').innerHTML =
            `நிகர லாபம்: <strong style="color:${profit >= 0 ? '#86efac' : '#fca5a5'}">₹${profit.toFixed(2)}</strong> | லாப விகிதம்: <strong>${pct}%</strong>`;
    }

    function sendAdminQuote() {
        const item = document.getElementById('admItem').value.trim() || 'Service / Product';
        const sell = parseFloat(document.getElementById('admSell').value) || 0;
        const msg = `*GK GALAXY 2027 Quotation*\nபொருள் / சேவை: ${item}\nமொத்த விலை: ₹${sell.toFixed(2)}\nதொடர்புக்கு: WhatsApp ${OWNER_WA}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
    }

    function openMetroHub() {
        document.getElementById('resTitle').innerText = lang === 'ta'
            ? '🚇 சென்னை மெட்ரோ டிக்கெட் & நேர விவரம்'
            : '🚇 Chennai Metro Ticket & Live Info';
        document.getElementById('resActions').innerHTML = `
            <a href="https://chennaimetrorail.org/" target="_blank" class="action-card">
                <strong>🎫 CMRL Official Portal</strong>
                <span>${lang === 'ta' ? 'சென்னை மெட்ரோ அதிகாரப்பூர்வ தளம்' : 'Official Chennai Metro portal'}</span>
            </a>
            <a href="https://wa.me/918300086000?text=Hi" target="_blank" class="action-card" style="border-color:#22c55e;">
                <strong>💬 WhatsApp Metro Ticket</strong>
                <span>${lang === 'ta' ? 'வாட்ஸ்அப் மூலம் உடனடி QR டிக்கெட் (+91 83000 86000)' : 'Instant QR ticket via WhatsApp'}</span>
            </a>
            <a href="https://www.google.com/maps/search/Chennai+Metro+Station+near+me" target="_blank" class="action-card">
                <strong>📍 Nearest Metro Station</strong>
                <span>${lang === 'ta' ? 'அருகில் உள்ள மெட்ரோ நிலையம்' : 'Find nearest CMRL station'}</span>
            </a>`;
        const panel = document.getElementById('smartResultPanel');
        panel.style.display = 'block';
        panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function openEmergencyHub() {
        document.getElementById('resTitle').innerText = lang === 'ta'
            ? '🚨 அனைத்து அவசர உதவி எண்கள் (24×7)'
            : '🚨 All Emergency Helplines (24×7)';
        document.getElementById('resActions').innerHTML = `
            <a href="tel:112" class="action-card" style="border-color:#ef4444;"><strong>📞 112 — National Emergency</strong><span>${lang === 'ta' ? 'ஒருங்கிணைந்த அவசர உதவி' : 'All-in-one Emergency'}</span></a>
            <a href="tel:100" class="action-card" style="border-color:#3b82f6;"><strong>👮 100 — Police</strong><span>${lang === 'ta' ? 'காவல் துறை உதவி' : 'Police Control Room'}</span></a>
            <a href="tel:108" class="action-card" style="border-color:#22c55e;"><strong>🚑 108 — Ambulance</strong><span>${lang === 'ta' ? 'மருத்துவ அவசர உதவி' : 'Medical Emergency'}</span></a>
            <a href="tel:101" class="action-card" style="border-color:#f97316;"><strong>🚒 101 — Fire & Rescue</strong><span>${lang === 'ta' ? 'தீயணைப்புத் துறை' : 'Fire Service'}</span></a>
            <a href="tel:1091" class="action-card"><strong>👩 1091 — Women Helpline</strong><span>${lang === 'ta' ? 'பெண்கள் உதவி எண்' : 'Women Safety'}</span></a>
            <a href="tel:1098" class="action-card"><strong>🧒 1098 — Child Helpline</strong><span>${lang === 'ta' ? 'குழந்தைகள் பாதுகாப்பு' : 'Childline'}</span></a>
            <a href="tel:1930" class="action-card"><strong>💻 1930 — Cyber Crime</strong><span>${lang === 'ta' ? 'ஆன்லைன் மோசடி புகார்' : 'Cyber Fraud Report'}</span></a>
            <a href="tel:1912" class="action-card"><strong>⚡ 1912 — EB / TANGEDCO</strong><span>${lang === 'ta' ? 'மின்சாரப் புகார்' : 'Power Complaint'}</span></a>`;
        const panel = document.getElementById('smartResultPanel');
        panel.style.display = 'block';
        panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function openGamesHub() {
        document.getElementById('resTitle').innerText = lang === 'ta'
            ? '🎮 பிரபலமான & இலவச ஆன்லைன் விளையாட்டுகள்'
            : '🎮 Popular & Free Online Games Hub';
        document.getElementById('resActions').innerHTML = `
            <a href="https://www.king.com/game/candycrush" target="_blank" class="action-card" style="border-color:#f472b6;">
                <strong>🍬 Candy Crush Saga</strong>
                <span>${lang === 'ta' ? 'அதிகம் விளையாடும் மேட்ச்-3 கேம்' : 'Popular Match-3 puzzle game'}</span>
            </a>
            <a href="https://poki.com/en/g/subway-surfers" target="_blank" class="action-card" style="border-color:#38bdf8;">
                <strong>🏃 Subway Surfers</strong>
                <span>${lang === 'ta' ? 'இன்ஸ்டால் செய்யாமல் உடனே விளையாட' : 'Play instantly online'}</span>
            </a>
            <a href="https://poki.com/en/g/temple-run-2" target="_blank" class="action-card" style="border-color:#facc15;">
                <strong>🏛️ Temple Run 2</strong>
                <span>${lang === 'ta' ? 'விறுவிறுப்பான ரன்னிங் கேம்' : 'Classic endless runner'}</span>
            </a>
            <a href="https://www.crazygames.com/game/ludo-king" target="_blank" class="action-card" style="border-color:#22c55e;">
                <strong>🎲 Ludo King</strong>
                <span>${lang === 'ta' ? 'குடும்பத்துடன் விளையாட லூடோ' : 'Play Ludo with friends'}</span>
            </a>
            <a href="https://play2048.co/" target="_blank" class="action-card">
                <strong>🔢 2048 Puzzle</strong>
                <span>${lang === 'ta' ? 'எண் புதிர் விளையாட்டு' : 'Addictive number puzzle'}</span>
            </a>
            <a href="https://www.nytimes.com/games/wordle/index.html" target="_blank" class="action-card">
                <strong>🔤 Wordle</strong>
                <span>${lang === 'ta' ? 'தினசரி வார்த்தை விளையாட்டு' : 'Daily word game'}</span>
            </a>
            <a href="https://poki.com/" target="_blank" class="action-card">
                <strong>🕹️ Poki Games</strong>
                <span>${lang === 'ta' ? '1000+ இலவச விளையாட்டுகள்' : '1000+ instant free games'}</span>
            </a>
            <a href="https://www.chess.com/play/online" target="_blank" class="action-card">
                <strong>♟️ Chess Online</strong>
                <span>${lang === 'ta' ? 'சதுரங்கம் விளையாட' : 'Play chess online'}</span>
            </a>`;
        const panel = document.getElementById('smartResultPanel');
        panel.style.display = 'block';
        panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function detectLocation() {
        const lbl = document.getElementById('locText');
        if (!navigator.geolocation) return alert('GPS வசதி இல்லை.');
        lbl.innerText = '...';
        navigator.geolocation.getCurrentPosition(
            (pos) => { userCoords = `${pos.coords.latitude},${pos.coords.longitude}`; lbl.innerText = 'GPS OK'; },
            () => { lbl.innerText = 'GPS Off'; }
        );
    }

    function startVoice() {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) return alert('இந்த பிரவுசரில் குரல் தேடல் ஆதரவு இல்லை.');
        const rec = new SR();
        rec.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';
        const mic = document.getElementById('micBtn');
        mic.classList.add('listening');
        rec.onresult = (e) => {
            document.getElementById('smartQuery').value = e.results[0][0].transcript;
            runSmartSearch();
        };
        rec.onend = () => mic.classList.remove('listening');
        rec.onerror = () => mic.classList.remove('listening');
        rec.start();
    }

    function quickSearch(text) {
        document.getElementById('smartQuery').value = text;
        runSmartSearch();
    }

    // Render-இல் உள்ள Gemini AI-ஐ அழைத்து தானாக வகையைக் கண்டறியும் function
    async function detectCategoryWithAI(query) {
        try {
            const apiUrl = location.hostname.includes("gkgalaxysearch.in")
                ? "/api/detect-category"
                : "https://gkgalaxysearch.in/api/detect-category";
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 3500);
            const res = await fetch(apiUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ query }),
                signal: controller.signal
            });
            clearTimeout(timer);
            if (!res.ok) return null;
            const data = await res.json();
            return data && data.category ? data.category : null;
        } catch (e) {
            return null;
        }
    }

    async function runSmartSearch(catOverride) {
        const q = document.getElementById('smartQuery').value.trim();
        if (!q) return;
        const ql = q.toLowerCase();
        const enc = encodeURIComponent(q);
        const mapUrl = userCoords
            ? `https://www.google.com/maps/search/${enc}/@${userCoords},15z`
            : `https://www.google.com/maps/search/${enc}+near+me`;
        const theatreMapUrl = userCoords
            ? `https://www.google.com/maps/search/${enc}+theatre/@${userCoords},14z`
            : `https://www.google.com/maps/search/${enc}+theatre+near+me`;
        const waMsg = encodeURIComponent(`*GK GALAXY 2027 Live Enquiry*\nதேடும் பொருள்/சேவை: ${q}\nதயவுசெய்து இருப்பு & விலை விவரம் தெரிவிக்கவும்.`);

        if (['metro', 'cmrl', 'மெட்ரோ'].some(k => ql.includes(k))) {
            openMetroHub();
            return;
        }

        function matchWord(text, keywords) {
            return keywords.some(k => {
                if (/^[a-z0-9\s-]+$/i.test(k)) {
                    const esc = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    return new RegExp('\\b' + esc + '\\b', 'i').test(text);
                }
                return text.includes(k);
            });
        }

        // 0. Local / Rent / Service / Near Me (Amazon & Flipkart வராது!)
        const localKeywords = [
            'rent', 'rent house', 'rental', 'to let', 'tolet', 'house', 'home', 'room', 'rooms',
            'flat', 'flats', 'apartment', 'villa', 'pg', 'hostel', 'mansion', 'land', 'plot',
            'lease', 'property', 'broker', 'plumber', 'electrician', 'carpenter', 'painter',
            'mason', 'welder', 'mechanic', 'workshop', 'puncture', 'car wash', 'bike service',
            'ac service', 'fridge service', 'washing machine', 'ro service', 'cctv', 'cctv service',
            'salon', 'saloon', 'parlour', 'beauty', 'barber', 'gym', 'school', 'college',
            'tuition', 'driving school', 'temple', 'church', 'mosque', 'bank', 'atm', 'petrol',
            'diesel', 'gas', 'bunk', 'laundry', 'tailor', 'xerox', 'studio', 'courier', 'movers',
            'packers', 'near me', 'nearby', 'வாடகை', 'வீடு', 'ரூம்', 'இடம்', 'நிலம்', 'கடை',
            'வங்கி', 'பெட்ரோல்', 'கோயில்', 'பள்ளி', 'கல்லூரி', 'மெக்கானிக்'
        ];
        const isLocal = catOverride ? catOverride === 'local' : matchWord(ql, localKeywords);

        // 1. Cinema / Movie / Trailer / Song
        const movieKeywords = [
            'movie', 'cinema', 'cinima', 'film', 'trailer', 'teaser', 'theatre', 'theater', 'ticket', 'bookmyshow',
            'song', 'songs', 'bgm', 'ott', 'netflix', 'hotstar', 'prime video', 'zee5', 'sonyliv', 'sun nxt',
            'hero', 'actress', 'actor', 'padam', 'hd', 'full movie', 'review', 'cast', 'showtime', 'showtimes',
            'thakappan', 'amaran', 'vidamuyarchi', 'vidaamuyarchi', 'coolie', 'jana nayagan', 'retro',
            'good bad ugly', 'thug life', 'pushpa', 'kanguva', 'vettaiyan', 'goat', 'maharaja', 'lubber pandhu',
            'meiyazhagan', 'dragon', 'nilavuku en mel ennadi kobam', 'leo', 'jailer', 'vikram', 'ponniyin selvan',
            'master', 'kaithi', 'asuran', 'soorarai pottru', 'jai bhim', 'vaathi', 'thunivu', 'varisu',
            'ayalaan', 'captain miller', 'aranmanai', 'garudan', 'raayan', 'indian 2', 'demonte colony',
            'kottukkaali', 'vaazhai', 'brother', 'bloody beggar', 'viduthalai', 'mookuthi amman',
            'படம்', 'சினிமா', 'திரைப்படம்', 'டிக்கெட்', 'பாடல்', 'டிரெய்லர்', 'தகப்பன்', 'தியேட்டர்', 'காட்சி'
        ];
        const isMovie = catOverride ? catOverride === 'movie' : matchWord(ql, movieKeywords);

        // 2. Food & Restaurants
        const foodKeywords = [
            'briyani', 'biryani', 'biriyani', 'food', 'hotel', 'restaurant', 'mess', 'pizza', 'burger',
            'dosa', 'dosai', 'idli', 'idly', 'parotta', 'meals', 'fried rice', 'noodles', 'shawarma',
            'grill', 'tandoori', 'kfc', 'mcdonalds', 'dominos', 'chicken', 'mutton', 'fish', 'egg',
            'tea', 'coffee', 'juice', 'milkshake', 'ice cream', 'bakery', 'cake', 'sweet', 'sweets',
            'tiffin', 'snacks', 'swiggy', 'zomato', 'பிரியாணி', 'உணவு', 'ஹோட்டல்', 'டிபன்', 'சாப்பாடு',
            'டீ', 'காபி', 'தோசை', 'இட்லி', 'பரோட்டா', 'பேக்கரி', 'இனிப்பு', 'உணவகம்'
        ];
        const isFood = catOverride ? catOverride === 'food' : matchWord(ql, foodKeywords);

        // 3. Pharmacy & Medicine
        const medKeywords = [
            'pharmacy', 'medical', 'medicals', 'tablet', 'tablets', 'capsule', 'capsules', 'medicine',
            'medicines', 'syrup', 'drops', 'cream', 'gel', 'ointment', 'injection', 'tonic', 'powder',
            'betacap', 'dolo', 'paracetamol', 'azithromycin', 'amoxicillin', 'pan d', 'pantop', 'crosin',
            'crocin', 'aspirin', 'metformin', 'atenolol', 'cetirizine', 'allegra', 'vicks', 'volini',
            'apollo', 'medplus', '1mg', 'pharmeasy', 'netmeds', 'hospital', 'clinic', 'doctor', 'lab',
            'scan', 'blood test', 'health', 'மருந்து', 'மாத்திரை', 'மெடிக்கல்', 'மருத்துவமனை', 'கிளினிக்',
            'மருத்துவர்', 'மருந்தகம்'
        ];
        const medPattern = /\b\d+\s*(mg|ml|mcg|iu)\b|\b(500|650|250|400)\s*(mg)?\b/i;
        const isMedical = catOverride ? catOverride === 'medical' : (matchWord(ql, medKeywords) || medPattern.test(ql));

        // 4. Govt & Public Services
        const govtKeywords = [
            'tneb', 'tangedco', 'eb', 'eb bill', 'current bill', 'electricity', 'patta', 'chitta', 'ec',
            'encumbrance', 'esevai', 'e-sevai', 'ration', 'smart card', 'aadhar', 'aadhaar', 'pan',
            'pan card', 'voter', 'voter id', 'pension', 'irctc', 'train', 'pnr', 'tnstc', 'bus',
            'metro', 'cmrl', 'passport', 'license', 'licence', 'driving', 'rc book', 'govt', 'government',
            'பட்டா', 'சிட்டா', 'மின் கட்டணம்', 'ரேஷன்', 'ஆதார்', 'ஓய்வூதியம்', 'பாஸ்போர்ட்', 'அரசு'
        ];
        const isGovt = catOverride ? catOverride === 'govt' : matchWord(ql, govtKeywords);

        let activeCat = isLocal ? 'local' : (isMovie ? 'movie' : (isFood ? 'food' : (isMedical ? 'medical' : (isGovt ? 'govt' : 'shop'))));

        if (!catOverride && activeCat === 'shop') {
            const aiCat = await detectCategoryWithAI(q);
            if (aiCat && ['movie', 'food', 'medical', 'govt', 'shop', 'local'].includes(aiCat)) {
                activeCat = aiCat;
            }
        }

        const finalLocal = activeCat === 'local';
        const finalMovie = activeCat === 'movie';
        const finalFood = activeCat === 'food';
        const finalMedical = activeCat === 'medical';
        const finalGovt = activeCat === 'govt';

        const catTabs = [
            { id: 'local', label: lang === 'ta' ? '📍 அருகிலுள்ளவை' : '📍 Nearby' },
            { id: 'movie', label: lang === 'ta' ? '🎬 சினிமா' : '🎬 Cinema' },
            { id: 'shop', label: lang === 'ta' ? '🛒 ஷாப்பிங்' : '🛒 Shopping' },
            { id: 'food', label: lang === 'ta' ? '🍽️ உணவு' : '🍽️ Food' },
            { id: 'medical', label: lang === 'ta' ? '💊 மருந்து' : '💊 Pharmacy' },
            { id: 'govt', label: lang === 'ta' ? '🏛️ அரசு/பயணம்' : '🏛️ Govt/Travel' }
        ];
        const catBar = document.getElementById('resCatBar');
        if (catBar) {
            catBar.innerHTML = catTabs.map(t => {
                const isAct = t.id === activeCat;
                return `<button type="button" onclick="runSmartSearch('${t.id}')" style="padding:5px 11px;border-radius:14px;font-size:11.5px;font-weight:700;cursor:pointer;border:1px solid ${isAct ? '#38bdf8' : 'rgba(255,255,255,0.2)'};background:${isAct ? 'rgba(56,189,248,0.25)' : 'rgba(255,255,255,0.06)'};color:${isAct ? '#fff' : '#cbd5e1'};">${t.label}</button>`;
            }).join('');
        }

        let cards = '';
        let titleIcon = '🔎';
        let titleLabel = lang === 'ta' ? 'நேரடித் தேடல் முடிவுகள்' : 'Live Results';

        if (finalLocal) {
            titleIcon = '📍';
            titleLabel = lang === 'ta' ? 'அருகிலுள்ள லைவ் லொகேஷன் & சேவை' : 'Nearby Live Location & Service';
            cards = `
                <a href="${mapUrl}" target="_blank" class="action-card" style="border-color:#38bdf8;">
                    <strong>📍 "${q}" — Nearby Live Location</strong>
                    <span>${lang === 'ta' ? 'அருகிலுள்ள இடங்கள், முகவரி, போட்டோ & Map' : 'Address, photos, reviews & Open Now status'}</span>
                </a>`;
        } else if (finalMovie) {
            titleIcon = '🎬';
            titleLabel = lang === 'ta' ? 'சினிமா, டிரெய்லர் & டிக்கெட்' : 'Cinema, Trailer & Tickets';
            cards = `
                <a href="https://in.bookmyshow.com/explore/home/chennai" target="_blank" class="action-card" style="border-color:#e11d48;">
                    <strong>🎟️ BookMyShow — ${q}</strong>
                    <span>${lang === 'ta' ? 'தியேட்டர் காட்சி நேரம் & டிக்கெட் புக்கிங்' : 'Showtimes & ticket booking'}</span>
                </a>
                <a href="https://www.youtube.com/results?search_query=${enc}+trailer" target="_blank" class="action-card" style="border-color:#ef4444;">
                    <strong>▶️ YouTube Trailer & Songs</strong>
                    <span>${lang === 'ta' ? 'டிரெய்லர், பாடல்கள் & விமர்சனம் பார்க்க' : 'Watch trailer, songs & reviews'}</span>
                </a>
                <a href="https://www.imdb.com/find/?q=${enc}" target="_blank" class="action-card" style="border-color:#f59e0b;">
                    <strong>⭐ IMDb / Movie Info</strong>
                    <span>${lang === 'ta' ? 'ரேட்டிங், கதை & நடிகர்கள் விவரம்' : 'Ratings, cast & movie details'}</span>
                </a>
                <a href="${theatreMapUrl}" target="_blank" class="action-card" style="border-color:#38bdf8;">
                    <strong>📍 "${q}" — Nearby Theatres Live Location</strong>
                    <span>${lang === 'ta' ? 'அருகில் உள்ள சினிமா தியேட்டர் & மேப்' : 'Find nearby cinema halls on Maps'}</span>
                </a>`;
        } else if (finalFood) {
            titleIcon = '🍽️';
            titleLabel = lang === 'ta' ? 'உணவகங்கள் & ஆன்லைன் ஆர்டர்' : 'Restaurants & Food Order';
            cards = `
                <a href="${mapUrl}" target="_blank" class="action-card" style="border-color:#38bdf8;">
                    <strong>📍 "${q}" — Nearby Live Location</strong>
                    <span>${lang === 'ta' ? 'அருகிலுள்ள உணவகங்கள், முகவரி & மேப்' : 'Address, photos & Open Now status'}</span>
                </a>
                <a href="https://www.zomato.com/search?q=${enc}" target="_blank" class="action-card" style="border-color:#e23744;">
                    <strong>🍕 Zomato — ${q}</strong>
                    <span>${lang === 'ta' ? 'உடனடி உணவு ஆர்டர் & விமர்சனம்' : 'Order food & check ratings'}</span>
                </a>
                <a href="https://www.swiggy.com/search?query=${enc}" target="_blank" class="action-card" style="border-color:#fc8019;">
                    <strong>🛵 Swiggy — ${q}</strong>
                    <span>${lang === 'ta' ? 'வீடு தேடி வரும் உணவு டெலிவரி' : 'Fast doorstep food delivery'}</span>
                </a>`;
        } else if (finalMedical) {
            titleIcon = '💊';
            titleLabel = lang === 'ta' ? 'மருந்தக இருப்பு & மேப்' : 'Pharmacy Stock & Map';
            cards = `
                <a href="${mapUrl}" target="_blank" class="action-card" style="border-color:#38bdf8;">
                    <strong>📍 "${q}" — Nearby Live Location</strong>
                    <span>${lang === 'ta' ? 'அருகில் உள்ள மெடிக்கல், முகவரி & மேப்' : 'Address & Open Now status'}</span>
                </a>
                <a href="https://www.apollopharmacy.in/search-medicines/${enc}" target="_blank" class="action-card">
                    <strong>💊 Apollo Pharmacy Stock</strong>
                    <span>${lang === 'ta' ? 'மருந்து இருப்பு & விலை விவரம்' : 'Check availability online'}</span>
                </a>
                <a href="https://www.medplusmart.com/searchProduct/${enc}" target="_blank" class="action-card">
                    <strong>💊 MedPlus Stock</strong>
                    <span>${lang === 'ta' ? 'தள்ளுபடி & இருப்புச் சரிபார்ப்பு' : 'Check discount & stock'}</span>
                </a>
                <a href="https://www.1mg.com/search/all?name=${enc}" target="_blank" class="action-card">
                    <strong>💊 Tata 1mg Stock</strong>
                    <span>${lang === 'ta' ? 'விலை ஒப்பீடு & மாற்று மருந்துகள்' : 'Compare price & substitutes'}</span>
                </a>
                <a href="https://pharmeasy.in/search/all?name=${enc}" target="_blank" class="action-card">
                    <strong>💊 PharmEasy Stock</strong>
                    <span>${lang === 'ta' ? 'வீடு தேடி வரும் மருந்துகள்' : 'Check home delivery'}</span>
                </a>`;
        } else if (finalGovt) {
            titleIcon = '🏛️';
            titleLabel = lang === 'ta' ? 'அரசு & பயணச் சேவைகள்' : 'Govt & Travel Services';
            cards = `
                <a href="https://www.tnebnet.org/awp/login" target="_blank" class="action-card" style="border-color:#eab308;">
                    <strong>⚡ TNEB மின் கட்டணம்</strong>
                    <span>${lang === 'ta' ? 'ஆன்லைன் மின் கட்டணம் செலுத்த' : 'Pay EB bill online'}</span>
                </a>
                <a href="https://eservices.tn.gov.in/" target="_blank" class="action-card" style="border-color:#a855f7;">
                    <strong>📄 TN e-Sevai / பட்டா / சிட்டா</strong>
                    <span>${lang === 'ta' ? 'தமிழ்நாடு அரசு இணையச் சேவைகள்' : 'Official TN land & citizen services'}</span>
                </a>
                <a href="https://www.irctc.co.in/" target="_blank" class="action-card" style="border-color:#38bdf8;">
                    <strong>🚆 IRCTC ரயில் டிக்கெட்</strong>
                    <span>${lang === 'ta' ? 'ரயில் டிக்கெட் முன்பதிவு' : 'Train ticket booking'}</span>
                </a>
                <a href="https://www.tnstc.in/" target="_blank" class="action-card" style="border-color:#22c55e;">
                    <strong>🚌 TNSTC பேருந்து</strong>
                    <span>${lang === 'ta' ? 'அரசு பேருந்து முன்பதிவு' : 'Govt bus ticket booking'}</span>
                </a>`;
        } else {
            titleIcon = '🛒';
            titleLabel = lang === 'ta' ? 'ஷாப்பிங் & நேரடி முடிவுகள்' : 'Shopping & Live Results';
            cards = `
                <a href="${mapUrl}" target="_blank" class="action-card" style="border-color:#38bdf8;">
                    <strong>📍 "${q}" — Nearby Live Location</strong>
                    <span>${lang === 'ta' ? 'முகவரி, படங்கள் & இப்போது திறந்துள்ளதா எனப் பார்க்க' : 'Address, photos & Open Now status'}</span>
                </a>
                <a href="https://www.amazon.in/s?k=${enc}" target="_blank" class="action-card">
                    <strong>📦 Amazon India</strong>
                    <span>${lang === 'ta' ? 'ஆன்லைன் ஆர்டர் & விலை ஒப்பீடு' : 'Online order & reviews'}</span>
                </a>
                <a href="https://www.flipkart.com/search?q=${enc}" target="_blank" class="action-card">
                    <strong>🛍️ Flipkart</strong>
                    <span>${lang === 'ta' ? 'சலுகைகள் & வாடிக்கையாளர் கருத்துக்கள்' : 'Offers & price check'}</span>
                </a>`;
        }

        // Only show WhatsApp Bridge for non-movie searches
        if (!finalMovie) {
            cards += `
                <a href="https://wa.me/${OWNER_WA}?text=${waMsg}" target="_blank" class="action-card" style="border-color:#22c55e;">
                    <strong>💬 "${q}" — GK Galaxy WhatsApp</strong>
                    <span>${lang === 'ta' ? 'நேரடியாக மெசேஜ் செய்து விவரம் கேட்க' : 'Ask GK Galaxy directly'}</span>
                </a>`;
        }

        document.getElementById('resTitle').innerText = `${titleIcon} "${q}" — ${titleLabel}`;
        document.getElementById('resActions').innerHTML = cards;
        const panel = document.getElementById('smartResultPanel');
        panel.style.display = 'block';
        panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function openWaOrder(topic) {
        const gps = userCoords ? `\nLive GPS: https://maps.google.com/?q=${userCoords}` : '';
        window.open(`https://wa.me/${OWNER_WA}?text=${encodeURIComponent('*GK GALAXY 2027*\nService: ' + topic + gps)}`, '_blank');
    }

    function toggleLang() {
        lang = lang === 'en' ? 'ta' : 'en';
        const ta = lang === 'ta';
        document.getElementById('langBtn').innerText = ta ? 'EN' : 'தமிழ்';
        document.getElementById('heroHeading').innerText = ta ? 'A முதல் Z வரை எது வேண்டுமானாலும் உடனே தேடுங்கள்' : 'Search Anything from A to Z Instantly';
        document.getElementById('heroSub').innerText = ta ? 'உதாரணம்: Rent house, பிரியாணி, Betacap, Metro Ticket, CCTV, Solar — நேரடி மேப் & ஸ்மார்ட் பிரிட்ஜ்!' : 'Example: Rent house, Briyani, Betacap, Metro Ticket, CCTV, Solar — Smart Live Bridge!';
        document.getElementById('smartQuery').placeholder = ta ? 'வாடகை வீடு, சினிமா, உணவு, மருந்து, கடை டைப் செய்யவும்...' : 'Type rent house, movie, food, medicine, shop...';
        document.getElementById('searchBtnTxt').innerText = ta ? 'தேடுக' : 'Search';
        document.getElementById('secServices').innerText = ta ? '✨ அத்தியாவசிய சேவைகள் & GK Galaxy' : '✨ Essentials & GK Galaxy Services';
        document.getElementById('secShopping').innerText = ta ? '🛍️ ஆன்லைன் ஷாப்பிங், உணவு & கட்டணங்கள்' : '🛍️ Shopping, Food & Payments';
        document.getElementById('secPharmacy').innerText = ta ? '💊 அனைத்து மருந்தகங்கள் & இருப்பு' : '💊 All Pharmacies & Medicine Stock';
        document.querySelectorAll('[data-en]').forEach(el => {
            el.innerText = ta ? el.getAttribute('data-ta') : el.getAttribute('data-en');
        });
    }
</script>
</body>
</html>

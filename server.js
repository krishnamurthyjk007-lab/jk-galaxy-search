require("dotenv").config();

const express = require("express");
const fs = require("fs");
const path = require("path");
const fetch = require("node-fetch");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const account = require("./account");

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 3001;

// Redirect old Render subdomain to custom domain
app.use((req, res, next) => {
    if (req.hostname === "jk-galaxy-search.onrender.com") {
        return res.redirect(301, "https://gkgalaxysearch.in" + req.originalUrl);
    }
    next();
});

// REQUEST HANDLING
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// ========================================
// GALAXY FAST IN-MEMORY CACHE (SPEED + CREDIT SAVER)
// ========================================
const searchCache = new Map();
const suggestCache = new Map();
const newsCache = new Map();
const categoryCache = new Map();

const SEARCH_CACHE_TTL_MS = 10 * 60 * 1000;   // 10 minutes
const SUGGEST_CACHE_TTL_MS = 30 * 60 * 1000;  // 30 minutes
const NEWS_CACHE_TTL_MS = 15 * 60 * 1000;     // 15 minutes
const CATEGORY_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

function getCache(map, key) {
    const entry = map.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
        map.delete(key);
        return null;
    }
    return entry.data;
}

function setCache(map, key, data, ttlMs, maxItems = 250) {
    if (map.size >= maxItems) {
        const firstKey = map.keys().next().value;
        map.delete(firstKey);
    }
    map.set(key, { data, expiresAt: Date.now() + ttlMs });
}

// ========================================
// GALAXY PUBLIC LAUNCH: RATE LIMITER (SECURITY)
// ========================================
const searchRateMap = new Map();
const RATE_WINDOW_MS = 60 * 1000;
const MAX_SEARCHES_PER_MIN = 20;

function checkSearchRateLimit(req, res, next) {
    const ip = req.ip || (req.connection && req.connection.remoteAddress) || "local";
    const now = Date.now();
    const record = searchRateMap.get(ip) || { count: 0, startTime: now };

    if (now - record.startTime > RATE_WINDOW_MS) {
        record.count = 1;
        record.startTime = now;
    } else {
        record.count += 1;
    }
    searchRateMap.set(ip, record);

    if (record.count > MAX_SEARCHES_PER_MIN) {
        return res.status(429).json({
            error: "Too many searches. Please wait 1 minute before searching again."
        });
    }
    next();
}

// GALAXY SEO: ROBOTS.TXT, SITEMAP.XML & ADS.TXT FOR GOOGLE (HIGH PRIORITY)
app.get("/robots.txt", (req, res) => {
    res.setHeader("X-Robots-Tag", "all");
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.type("text/plain");
    res.send(
`User-agent: *
Allow: /

Sitemap: https://gkgalaxysearch.in/sitemap.xml`
    );
});

app.get("/sitemap.xml", (req, res) => {
    res.setHeader("X-Robots-Tag", "all");
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.type("application/xml");
    res.send(
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://gkgalaxysearch.in/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://gkgalaxysearch.in/inventory</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://gkgalaxysearch.in/business.html</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://gkgalaxysearch.in/about</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
</urlset>`
    );
});

app.get("/ads.txt", (req, res) => {
    res.setHeader("X-Robots-Tag", "all");
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.type("text/plain");
    res.send("google.com, pub-4642565872776149, DIRECT, f08c47fec0942fa0");
});

// GALAXY CONTENT SECURITY POLICY & GOOGLE BOT ALLOW HEADER (FIXED)
app.use((req, res, next) => {
    res.setHeader("X-Robots-Tag", "all");
    res.setHeader(
        "Content-Security-Policy",
        [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' https://pagead2.googlesyndication.com https://adservice.google.com https://adservice.google.co.in https://www.googletagservices.com https://tpc.googlesyndication.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://cdnjs.cloudflare.com",
            "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com",
            "img-src 'self' data: blob: https:",
            "font-src 'self' data: https://cdnjs.cloudflare.com",
            "connect-src 'self' https://geocoding-api.open-meteo.com https://api.open-meteo.com https://www.google.com https://inputtools.google.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://thirukkural-api.vercel.app https://api.github.com https://cdnjs.cloudflare.com",
            "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'"
        ].join("; ")
    );

    next();
});

// STATIC FILES (EXACT PATH + DIRECT ICON & MANIFEST ROUTES)
app.use(express.static(path.join(__dirname, "public"), { maxAge: "1h" }));
app.use(express.static(__dirname, { maxAge: "1h" }));

// Direct routes for GK GALAXY App 2027 Icons (Handles hidden spaces automatically)
function serveIconFile(res, targetName) {
    const pubDir = path.join(__dirname, "public");
    if (fs.existsSync(pubDir)) {
        const match = fs.readdirSync(pubDir).find(f => f.trim().endsWith(targetName));
        if (match) {
            res.setHeader("Content-Type", "image/png");
            return res.sendFile(path.join(pubDir, match));
        }
    }
    return res.status(404).send(targetName + " not found in public folder.");
}

app.get("/app-icon-192.png", (req, res) => serveIconFile(res, "app-icon-192.png"));
app.get("/app-icon-512.png", (req, res) => serveIconFile(res, "app-icon-512.png"));

// ========================================
// GALAXY ORIGINAL ICON PROXY (FIXES BROKEN ICONS IN MOBILE APP)
// ========================================
const iconCache = new Map();
const ICON_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

app.get("/api/icon", async (req, res) => {
    try {
        const domain = String(req.query.domain || "").trim().toLowerCase();
        const url = String(req.query.url || "").trim();

        let targetUrl = "";
        let cacheKey = "";

        if (domain && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
            targetUrl = `https://www.google.com/s2/favicons?sz=128&domain=${encodeURIComponent(domain)}`;
            cacheKey = "d:" + domain;
        } else if (url && url.startsWith("https://img.icons8.com/")) {
            targetUrl = url;
            cacheKey = "u:" + url;
        } else {
            return res.status(400).send("Invalid icon request");
        }

        const cached = iconCache.get(cacheKey);
        if (cached && Date.now() < cached.expiresAt) {
            res.setHeader("Content-Type", cached.contentType);
            res.setHeader("Cache-Control", "public, max-age=86400");
            return res.send(cached.buffer);
        }

        const response = await fetch(targetUrl, {
            headers: { "User-Agent": "Mozilla/5.0" }
        });

        if (!response.ok) {
            return res.status(response.status).send("Icon fetch failed");
        }

        const contentType = response.headers.get("content-type") || "image/png";
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        if (iconCache.size >= 100) {
            const firstKey = iconCache.keys().next().value;
            iconCache.delete(firstKey);
        }
        iconCache.set(cacheKey, {
            buffer,
            contentType,
            expiresAt: Date.now() + ICON_CACHE_TTL_MS
        });

        res.setHeader("Content-Type", contentType);
        res.setHeader("Cache-Control", "public, max-age=86400");
        res.send(buffer);
    } catch (err) {
        res.status(500).send("Icon proxy error");
    }
});

app.get("/manifest-app.json", (req, res) => {
    res.setHeader("Content-Type", "application/manifest+json");
    const p1 = path.join(__dirname, "public", "manifest-app.json");
    const p2 = path.join(__dirname, "manifest-app.json");
    if (fs.existsSync(p1)) return res.sendFile(p1);
    if (fs.existsSync(p2)) return res.sendFile(p2);
    return res.status(404).send("manifest-app.json not found on server. Checked: " + p1);
});

// DEBUG ROUTE TO CHECK FILES IN PUBLIC FOLDER ON RENDER
app.get("/debug-files", (req, res) => {
    const pubDir = path.join(__dirname, "public");
    const files = fs.existsSync(pubDir) ? fs.readdirSync(pubDir) : [];
    res.json({ publicFolderFiles: files });
});

const DATA_FILE = path.join(__dirname, "inventory.json");
const SALES_FILE = path.join(__dirname, "sales.json");

if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}
if (!fs.existsSync(SALES_FILE)) {
    fs.writeFileSync(SALES_FILE, JSON.stringify([], null, 2));
}

// GALAXY SESSION & OTP STORAGE
const sessions = new Map();
const SESSION_TIME = 7 * 24 * 60 * 60 * 1000;

const resetOtpStore = new Map();
const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

// UNIVERSAL EMAIL SENDER (Brevo HTTPS API + Gmail SMTP Fallback)
async function sendGalaxyEmail({ to, subject, text, html }) {
    const senderEmail = (process.env.SMTP_USER || "krishnamurthyjk007@gmail.com").trim();

    if (process.env.BREVO_API_KEY) {
        const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                "accept": "application/json",
                "api-key": process.env.BREVO_API_KEY.trim(),
                "content-type": "application/json"
            },
            body: JSON.stringify({
                sender: { name: "GK GALAXY Browser", email: senderEmail },
                to: [{ email: to }],
                subject: subject,
                textContent: text,
                htmlContent: html
            })
        });

        if (!brevoRes.ok) {
            const errBody = await brevoRes.text();
            throw new Error("Brevo API Error: " + errBody);
        }
        return true;
    }

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        throw new Error("Email service not configured (Add BREVO_API_KEY or SMTP_USER/SMTP_PASS in Render).");
    }

    const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 10000,
        auth: {
            user: senderEmail,
            pass: process.env.SMTP_PASS.replace(/\s+/g, "")
        }
    });

    await transporter.sendMail({
        from: `"GK GALAXY Search" <${senderEmail}>`,
        to,
        subject,
        text,
        html
    });
    return true;
}

// CREATE SESSION (HTTPS & Localhost Compatible)
function createSession(user, res, req) {
    const token = crypto.randomBytes(32).toString("hex");
    const isHttps = Boolean(req && (req.secure || req.headers["x-forwarded-proto"] === "https"));

    sessions.set(token, {
        userId: user.id,
        email: user.email,
        expiresAt: Date.now() + SESSION_TIME
    });

    res.cookie("galaxy_session", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: isHttps,
        path: "/",
        maxAge: SESSION_TIME
    });
}

// GET SESSION
function getSession(req) {
    const cookieHeader = req.headers.cookie || "";
    const cookies = {};

    cookieHeader.split(";").forEach(item => {
        const parts = item.trim().split("=");
        if (parts.length >= 2) {
            cookies[parts[0]] = parts.slice(1).join("=");
        }
    });

    const token = cookies.galaxy_session;
    if (!token) return null;

    const session = sessions.get(token);
    if (!session) return null;

    if (Date.now() > session.expiresAt) {
        sessions.delete(token);
        return null;
    }

    return { token, session };
}

// GALAXY HOME PAGE
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ACCOUNT REGISTRATION (MongoDB Persistent)
app.post("/api/register", async (req, res) => {
    try {
        const { email, password } = req.body || {};
        const user = await account.registerUser(email, password);
        createSession(user, res, req);
        res.json({
            success: true,
            message: "GK GALAXY Account created successfully.",
            user
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
});

// ACCOUNT LOGIN (MongoDB Persistent)
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};
        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                error: "Email and password are required."
            });
        }
        const user = await account.loginUser(email, password);
        createSession(user, res, req);
        res.json({
            success: true,
            message: "GK GALAXY Login successful.",
            user
        });
    } catch (error) {
        res.status(401).json({
            success: false,
            error: error.message
        });
    }
});

// SEND 6-DIGIT OTP (FOR PASSWORD RESET & DIRECT EMAIL OTP LOGIN)
app.post("/api/send-reset-otp", async (req, res) => {
    try {
        const email = String((req.body && req.body.email) || "").trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                error: "Please enter a valid Email address."
            });
        }

        const otp = String(crypto.randomInt(100000, 999999));
        resetOtpStore.set(email, {
            otp,
            expiresAt: Date.now() + OTP_EXPIRY_MS,
            attempts: 0
        });

        await sendGalaxyEmail({
            to: email,
            subject: `${otp} is your GK GALAXY Verification OTP`,
            text: `Your GK GALAXY Browser OTP is ${otp}. It is valid for 5 minutes. Do not share this code with anyone.`,
            html: `
                <div style="font-family:Arial,sans-serif;max-width:460px;margin:auto;padding:24px;border:1px solid #fde047;border-radius:14px;background:#050b24;color:#ffffff;">
                    <h2 style="margin:0 0 10px;color:#fde047;letter-spacing:2px;">✦ GK GALAXY BROWSER ✦</h2>
                    <p style="color:#cbd5e1;font-size:14px;">Your 6-digit official verification code is:</p>
                    <div style="margin:20px 0;padding:14px;text-align:center;font-size:30px;font-weight:bold;letter-spacing:6px;background:#1e1b4b;border:1px solid #fde047;border-radius:10px;color:#fde047;">
                        ${otp}
                    </div>
                    <p style="color:#94a3b8;font-size:12px;">This OTP expires in 5 minutes. If you did not request this, please ignore this email.</p>
                </div>
            `
        });

        res.json({
            success: true,
            message: `6-digit OTP sent to ${email}. Please check your Inbox or Spam folder.`
        });
    } catch (error) {
        console.error("OTP Mail Error:", error.message);
        res.status(500).json({
            success: false,
            error: "OTP Send Failed: " + error.message
        });
    }
});

// DIRECT EMAIL + OTP LOGIN (MongoDB Persistent)
app.post("/api/login-otp", async (req, res) => {
    try {
        const email = String((req.body && req.body.email) || "").trim().toLowerCase();
        const otp = String((req.body && req.body.otp) || "").trim();

        const record = resetOtpStore.get(email);
        if (!record) {
            return res.status(400).json({
                success: false,
                error: "Please click 'Send OTP' first to get a verification code."
            });
        }

        if (Date.now() > record.expiresAt) {
            resetOtpStore.delete(email);
            return res.status(400).json({
                success: false,
                error: "OTP has expired. Please request a new OTP."
            });
        }

        record.attempts += 1;
        if (record.attempts > 5) {
            resetOtpStore.delete(email);
            return res.status(429).json({
                success: false,
                error: "Too many wrong OTP attempts. Please request a new OTP."
            });
        }

        if (record.otp !== otp) {
            return res.status(400).json({
                success: false,
                error: "Invalid OTP. Please check the 6-digit code sent to your email."
            });
        }

        resetOtpStore.delete(email);

        const user = await account.loginOrCreateOtpUser(email);

        createSession({ id: user.id, email: user.email }, res, req);
        res.json({
            success: true,
            message: "Logged in successfully via Email OTP!",
            user: { id: user.id, email: user.email }
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
});

// VERIFY OTP & RESET PASSWORD (MongoDB Persistent)
app.post("/api/reset-password", async (req, res) => {
    try {
        const email = String((req.body && req.body.email) || "").trim().toLowerCase();
        const otp = String((req.body && req.body.otp) || "").trim();
        const newPassword = (req.body && req.body.newPassword) || "";

        const record = resetOtpStore.get(email);
        if (!record) {
            return res.status(400).json({
                success: false,
                error: "Please click 'Send OTP' first to get a verification code."
            });
        }

        if (Date.now() > record.expiresAt) {
            resetOtpStore.delete(email);
            return res.status(400).json({
                success: false,
                error: "OTP has expired. Please request a new OTP."
            });
        }

        record.attempts += 1;
        if (record.attempts > 5) {
            resetOtpStore.delete(email);
            return res.status(429).json({
                success: false,
                error: "Too many wrong OTP attempts. Please request a new OTP."
            });
        }

        if (record.otp !== otp) {
            return res.status(400).json({
                success: false,
                error: "Invalid OTP. Please check the 6-digit code sent to your email."
            });
        }

        resetOtpStore.delete(email);

        const user = await account.resetPassword(email, newPassword);
        createSession(user, res, req);
        res.json({
            success: true,
            message: "OTP verified! Password updated and logged in successfully.",
            user
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
});

// CURRENT USER PROFILE
app.get("/api/me", (req, res) => {
    const result = getSession(req);
    if (!result) {
        return res.json({ authenticated: false, user: null });
    }
    res.json({
        authenticated: true,
        user: {
            id: result.session.userId,
            email: result.session.email
        }
    });
});

// ACCOUNT LOGOUT
app.post("/api/logout", (req, res) => {
    const result = getSession(req);
    const isHttps = Boolean(req.secure || req.headers["x-forwarded-proto"] === "https");
    if (result) {
        sessions.delete(result.token);
    }
    res.clearCookie("galaxy_session", {
        httpOnly: true,
        sameSite: "lax",
        secure: isHttps,
        path: "/"
    });
    res.json({ success: true, message: "Logged out successfully." });
});

// GALAXY BOOKMARKS - GET (MongoDB Persistent)
app.get("/api/bookmarks", async (req, res) => {
    const result = getSession(req);
    if (!result) {
        return res.status(401).json({ success: false, error: "Please login first." });
    }
    try {
        const userBookmarks = await account.getUserBookmarks(result.session.userId);
        res.json({ success: true, bookmarks: userBookmarks });
    } catch (error) {
        res.status(500).json({ success: false, error: "Unable to load bookmarks." });
    }
});

// GALAXY BOOKMARKS - ADD (MongoDB Persistent)
app.post("/api/bookmarks", async (req, res) => {
    const result = getSession(req);
    if (!result) {
        return res.status(401).json({ success: false, error: "Please login first." });
    }
    try {
        const title = String(req.body.title || "").trim();
        const url = String(req.body.url || "").trim();
        const favicon = String(req.body.favicon || "").trim();

        if (!title || title.length > 150) {
            return res.status(400).json({ success: false, error: "Title is required (maximum 150 characters)." });
        }
        if (!url || url.length > 2048) {
            return res.status(400).json({ success: false, error: "Valid URL is required." });
        }

        const parsed = new URL(url);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return res.status(400).json({ success: false, error: "Only HTTP and HTTPS URLs are allowed." });
        }

        const bookmark = {
            id: crypto.randomBytes(12).toString("hex"),
            title: title,
            url: parsed.href,
            favicon: favicon.substring(0, 2048),
            createdAt: new Date().toISOString()
        };

        await account.addUserBookmark(result.session.userId, bookmark);
        res.json({ success: true, message: "Bookmark saved permanently in MongoDB!", bookmark });
    } catch (error) {
        res.status(400).json({ success: false, error: "Unable to save bookmark." });
    }
});

// GALAXY BOOKMARKS - DELETE (MongoDB Persistent)
app.delete("/api/bookmarks/:id", async (req, res) => {
    const result = getSession(req);
    if (!result) {
        return res.status(401).json({ success: false, error: "Please login first." });
    }
    try {
        const deleted = await account.deleteUserBookmark(result.session.userId, req.params.id);
        if (!deleted) {
            return res.status(404).json({ success: false, error: "Bookmark not found." });
        }
        res.json({ success: true, message: "Bookmark deleted successfully." });
    } catch (error) {
        res.status(500).json({ success: false, error: "Unable to delete bookmark." });
    }
});

// GALAXY BOOKMARKS - RENAME (MongoDB Persistent)
app.put("/api/bookmarks/:id", async (req, res) => {
    const result = getSession(req);
    if (!result) {
        return res.status(401).json({ success: false, error: "Please login first." });
    }
    try {
        const title = String(req.body.title || "").trim();
        if (!title || title.length > 150) {
            return res.status(400).json({ success: false, error: "Title is required (maximum 150 characters)." });
        }

        const updated = await account.renameUserBookmark(result.session.userId, req.params.id, title);
        if (!updated) {
            return res.status(404).json({ success: false, error: "Bookmark not found." });
        }
        res.json({ success: true, message: "Bookmark renamed successfully.", bookmark: updated });
    } catch (error) {
        res.status(500).json({ success: false, error: "Unable to rename bookmark." });
    }
});

// GALAXY API STATUS
app.get("/api/status", async (req, res) => {
    const db = await account.getDb();
    res.json({
        project: "GALAXY",
        server: "Running",
        database: db ? "MongoDB Atlas Connected" : "Local JSON Fallback",
        searchAPI: "Tavily Fast Mode + In-Memory Cache Active",
        geminiAI: Boolean(process.env.GEMINI_API_KEY) ? "Active" : "Missing GEMINI_API_KEY",
        accountAPI: "Active (Brevo OTP Enabled)"
    });
});

// ========================================
// GALAXY GEMINI AI AUTO-CATEGORY DETECTION (RATE-LIMITED & CACHED)
// ========================================
app.post("/api/detect-category", checkSearchRateLimit, async (req, res) => {
    try {
        const query = String((req.body && req.body.query) || "").trim();
        if (!query || query.length > 100) {
            return res.status(400).json({ category: "shop" });
        }

        const key = query.toLowerCase();
        const cached = getCache(categoryCache, key);
        if (cached) {
            return res.json({ category: cached, cached: true });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.json({ category: "shop", reason: "no_api_key" });
        }

        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY.trim()}`;
        const response = await fetch(geminiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `Classify this user search query into EXACTLY ONE category word from this list: movie, food, medical, govt, shop.
Query: "${query}"
Reply with ONLY the single word (movie, food, medical, govt, or shop). No punctuation or explanation.`
                    }]
                }]
            })
        });

        if (!response.ok) {
            return res.json({ category: "shop" });
        }

        const data = await response.json();
        const raw = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text || "shop")
            .trim()
            .toLowerCase();

        const valid = ["movie", "food", "medical", "govt", "shop"];
        const category = valid.includes(raw) ? raw : "shop";

        setCache(categoryCache, key, category, CATEGORY_CACHE_TTL_MS, 500);
        res.json({ category });
    } catch (err) {
        res.json({ category: "shop" });
    }
});

// ========================================
// GALAXY OFFICIAL & GOVERNMENT WEBSITE DATABASE
// ========================================
const officialSites = {
    "google": { title: "Google", url: "https://www.google.com", host: "google.com" },
    "google search": { title: "Google Search", url: "https://www.google.com", host: "google.com" },
    "gemini": { title: "Google Gemini AI", url: "https://gemini.google.com", host: "gemini.google.com" },
    "google gemini": { title: "Google Gemini AI", url: "https://gemini.google.com", host: "gemini.google.com" },
    "gemini ai": { title: "Google Gemini AI", url: "https://gemini.google.com", host: "gemini.google.com" },
    "sabarimala": { title: "Sabarimala Online Virtual-Q Booking", url: "https://sabarimalaonline.org", host: "sabarimalaonline.org" },
    "sabarimala online": { title: "Sabarimala Online Virtual-Q Booking", url: "https://sabarimalaonline.org", host: "sabarimalaonline.org" },
    "sabarimalai": { title: "Sabarimala Online Virtual-Q Booking", url: "https://sabarimalaonline.org", host: "sabarimalaonline.org" },
    "sabarimalai online": { title: "Sabarimala Online Virtual-Q Booking", url: "https://sabarimalaonline.org", host: "sabarimalaonline.org" },
    "sabarimala ticket": { title: "Sabarimala Online Virtual-Q Booking", url: "https://sabarimalaonline.org", host: "sabarimalaonline.org" },
    "sabarimala virtual q": { title: "Sabarimala Online Virtual-Q Booking", url: "https://sabarimalaonline.org", host: "sabarimalaonline.org" },
    "youtube": { title: "YouTube", url: "https://www.youtube.com", host: "youtube.com" },
    "wikipedia": { title: "Wikipedia", url: "https://www.wikipedia.org", host: "wikipedia.org" },
    "facebook": { title: "Facebook", url: "https://www.facebook.com", host: "facebook.com" },
    "instagram": { title: "Instagram", url: "https://www.instagram.com", host: "instagram.com" },
    "whatsapp": { title: "WhatsApp Web", url: "https://web.whatsapp.com", host: "web.whatsapp.com" },
    "whatsapp web": { title: "WhatsApp Web", url: "https://web.whatsapp.com", host: "web.whatsapp.com" },
    "wa web": { title: "WhatsApp Web", url: "https://web.whatsapp.com", host: "web.whatsapp.com" },
    "whatsapp download": { title: "Download WhatsApp", url: "https://www.whatsapp.com/download", host: "whatsapp.com" },
    "gmail": { title: "Gmail", url: "https://mail.google.com", host: "mail.google.com" },
    "google maps": { title: "Google Maps", url: "https://maps.google.com", host: "maps.google.com" },
    "nasa": { title: "NASA", url: "https://www.nasa.gov", host: "nasa.gov" },
    "isro": { title: "ISRO - Indian Space Research Organisation", url: "https://www.isro.gov.in", host: "isro.gov.in" },
    "microsoft": { title: "Microsoft", url: "https://www.microsoft.com", host: "microsoft.com" },
    "apple": { title: "Apple", url: "https://www.apple.com", host: "apple.com" },
    "amazon": { title: "Amazon India", url: "https://www.amazon.in", host: "amazon.in" },
    "openai": { title: "OpenAI", url: "https://openai.com", host: "openai.com" },
    "chatgpt": { title: "ChatGPT", url: "https://chatgpt.com", host: "chatgpt.com" },
    "adobe": { title: "Adobe", url: "https://www.adobe.com", host: "adobe.com" },
    "netflix": { title: "Netflix", url: "https://www.netflix.com", host: "netflix.com" },
    "linkedin": { title: "LinkedIn", url: "https://www.linkedin.com", host: "linkedin.com" },
    "twitter": { title: "X", url: "https://x.com", host: "x.com" },
    "x": { title: "X", url: "https://x.com", host: "x.com" },
    "reddit": { title: "Reddit", url: "https://www.reddit.com", host: "reddit.com" },
    "github": { title: "GitHub", url: "https://github.com", host: "github.com" },
    "canva": { title: "Canva", url: "https://www.canva.com", host: "canva.com" },
    "spotify": { title: "Spotify", url: "https://open.spotify.com", host: "spotify.com" },
    "zoho": { title: "Zoho", url: "https://www.zoho.com", host: "zoho.com" },
    "flipkart": { title: "Flipkart", url: "https://www.flipkart.com", host: "flipkart.com" },
    "irctc": { title: "IRCTC Next Generation eTicketing", url: "https://www.irctc.co.in", host: "irctc.co.in" },
    "indian railways": { title: "Indian Railways Official Portal", url: "https://indianrailways.gov.in", host: "indianrailways.gov.in" },
    "sbi": { title: "State Bank of India (SBI)", url: "https://www.onlinesbi.sbi", host: "onlinesbi.sbi" },
    "hdfc": { title: "HDFC Bank", url: "https://www.hdfcbank.com", host: "hdfcbank.com" },
    "hdfc bank": { title: "HDFC Bank", url: "https://www.hdfcbank.com", host: "hdfcbank.com" },
    "icici": { title: "ICICI Bank", url: "https://www.icicibank.com", host: "icicibank.com" },
    "icici bank": { title: "ICICI Bank", url: "https://www.icicibank.com", host: "icicibank.com" },
    "indian bank": { title: "Indian Bank", url: "https://www.indianbank.in", host: "indianbank.in" },
    "canara bank": { title: "Canara Bank", url: "https://canarabank.com", host: "canarabank.com" },
    "tangedco": { title: "TANGEDCO (TNEB) Official Portal", url: "https://www.tangedco.org", host: "tangedco.org" },
    "tneb": { title: "TANGEDCO (TNEB) Online Payment", url: "https://www.tnebnet.org", host: "tnebnet.org" },
    "tneb bill": { title: "TANGEDCO (TNEB) Online Bill Payment", url: "https://www.tnebnet.org/awp/login", host: "tnebnet.org" },
    "tnstc": { title: "TNSTC Official Bus Ticket Booking", url: "https://www.tnstc.in", host: "tnstc.in" },
    "chennai metro": { title: "Chennai Metro Rail Limited (CMRL)", url: "https://chennaimetrorail.org", host: "chennaimetrorail.org" },
    "cmrl": { title: "Chennai Metro Rail Limited (CMRL)", url: "https://chennaimetrorail.org", host: "chennaimetrorail.org" },
    "tnreginet": { title: "TNREGINET - Tamil Nadu Registration Department", url: "https://tnreginet.gov.in", host: "tnreginet.gov.in" },
    "ec": { title: "TNREGINET - Encumbrance Certificate (EC)", url: "https://tnreginet.gov.in", host: "tnreginet.gov.in" },
    "patta": { title: "Tamil Nadu Land Records (Patta / Chitta / FMB)", url: "https://eservices.tn.gov.in", host: "eservices.tn.gov.in" },
    "patta chitta": { title: "Tamil Nadu Land Records (Patta / Chitta / FMB)", url: "https://eservices.tn.gov.in", host: "eservices.tn.gov.in" },
    "tn gov": { title: "Tamil Nadu Government Official Portal", url: "https://www.tn.gov.in", host: "tn.gov.in" },
    "tamil nadu government": { title: "Tamil Nadu Government Official Portal", url: "https://www.tn.gov.in", host: "tn.gov.in" },
    "tnesevai": { title: "TNeGA - Tamil Nadu e-Sevai Portal", url: "https://www.tnesevai.tn.gov.in", host: "tnesevai.tn.gov.in" },
    "esevai": { title: "TNeGA - Tamil Nadu e-Sevai Portal", url: "https://www.tnesevai.tn.gov.in", host: "tnesevai.tn.gov.in" },
    "tnpds": { title: "TNPDS - Tamil Nadu Public Distribution System (Ration Card)", url: "https://www.tnpds.gov.in", host: "tnpds.gov.in" },
    "ration card": { title: "TNPDS - Tamil Nadu Ration Card Portal", url: "https://www.tnpds.gov.in", host: "tnpds.gov.in" },
    "tnpsc": { title: "TNPSC - Tamil Nadu Public Service Commission", url: "https://www.tnpsc.gov.in", host: "tnpsc.gov.in" },
    "anna university": { title: "Anna University Chennai", url: "https://www.annauniv.edu", host: "annauniv.edu" },
    "uidai": { title: "UIDAI - Official Aadhaar Portal", url: "https://uidai.gov.in", host: "uidai.gov.in" },
    "aadhaar": { title: "UIDAI - Official Aadhaar Portal", url: "https://uidai.gov.in", host: "uidai.gov.in" },
    "myaadhaar": { title: "myAadhaar - UIDAI Self Service Portal", url: "https://myaadhaar.uidai.gov.in", host: "myaadhaar.uidai.gov.in" },
    "digilocker": { title: "DigiLocker - Government of India", url: "https://www.digilocker.gov.in", host: "digilocker.gov.in" },
    "income tax": { title: "Income Tax Department Government of India", url: "https://www.incometax.gov.in", host: "incometax.gov.in" },
    "pan card": { title: "Protean (NSDL) / Income Tax PAN Services", url: "https://www.onlineservices.nsdl.com", host: "onlineservices.nsdl.com" },
    "gst": { title: "Goods and Services Tax (GST) Official Portal", url: "https://www.gst.gov.in", host: "gst.gov.in" },
    "epfo": { title: "EPFO - Employees' Provident Fund Organisation", url: "https://www.epfindia.gov.in", host: "epfindia.gov.in" },
    "pf": { title: "EPFO Member Passbook & Claim Portal", url: "https://www.epfindia.gov.in", host: "epfindia.gov.in" },
    "parivahan": { title: "Parivahan Sewa - Ministry of Road Transport", url: "https://parivahan.gov.in", host: "parivahan.gov.in" },
    "driving licence": { title: "Sarathi Parivahan - Driving Licence Services", url: "https://sarathi.parivahan.gov.in", host: "sarathi.parivahan.gov.in" },
    "passport": { title: "Passport Seva - Ministry of External Affairs", url: "https://www.passportindia.gov.in", host: "passportindia.gov.in" },
    "voter id": { title: "Election Commission of India - Voters' Service Portal", url: "https://voters.eci.gov.in", host: "voters.eci.gov.in" },
    "eci": { title: "Election Commission of India", url: "https://www.eci.gov.in", host: "eci.gov.in" },
    "india post": { title: "India Post - Department of Posts", url: "https://www.indiapost.gov.in", host: "indiapost.gov.in" },
    "mygov": { title: "MyGov.in - Government of India Citizen Platform", url: "https://www.mygov.in", host: "mygov.in" },
    "pm kisan": { title: "PM-KISAN Samman Nidhi Official Portal", url: "https://pmkisan.gov.in", host: "pmkisan.gov.in" },
    "swiggy": { title: "Swiggy", url: "https://www.swiggy.com", host: "swiggy.com" },
    "zomato": { title: "Zomato", url: "https://www.zomato.com", host: "zomato.com" },
    "paytm": { title: "Paytm", url: "https://paytm.com", host: "paytm.com" },
    "phonepe": { title: "PhonePe", url: "https://www.phonepe.com", host: "phonepe.com" },
    "bookmyshow": { title: "BookMyShow", url: "https://in.bookmyshow.com", host: "bookmyshow.com" },
    "makemytrip": { title: "MakeMyTrip", url: "https://www.makemytrip.com", host: "makemytrip.com" },
    "redbus": { title: "redBus", url: "https://www.redbus.in", host: "redbus.in" },
    "indiamart": { title: "IndiaMART", url: "https://www.indiamart.com", host: "indiamart.com" },
    "justdial": { title: "Justdial", url: "https://www.justdial.com", host: "justdial.com" },
    "jio": { title: "Jio", url: "https://www.jio.com", host: "jio.com" },
    "airtel": { title: "Airtel", url: "https://www.airtel.in", host: "airtel.in" }
};

function normalizeSearchText(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .replace(/\s+/g, " ");
}

function getResultHost(url) {
    try {
        return new URL(url).hostname
            .toLowerCase()
            .replace(/^www\./, "");
    } catch (error) {
        return "";
    }
}

function isGovernmentDomain(host) {
    return (
        host.endsWith(".gov.in") ||
        host.endsWith(".nic.in") ||
        host.endsWith(".gov") ||
        host.endsWith(".org.in") ||
        host.endsWith(".ac.in") ||
        host.endsWith(".edu.in") ||
        host === "india.gov.in" ||
        host === "tn.gov.in"
    );
}

function getOfficialMatchScore(result, query) {
    const host = getResultHost(result.url);
    if (!host) return 0;

    const genericHosts = [
        "wikipedia.org",
        "facebook.com",
        "instagram.com",
        "youtube.com",
        "reddit.com",
        "linkedin.com",
        "x.com",
        "twitter.com",
        "quora.com",
        "play.google.com",
        "apps.apple.com",
        "translate.google.com"
    ];

    if (genericHosts.some(item => host === item || host.endsWith("." + item))) {
        return 0;
    }

    const hostParts = host.split(".");
    const mainDomain = (hostParts.length >= 3 && (hostParts[hostParts.length - 2] === "co" || hostParts[hostParts.length - 2] === "gov" || hostParts[hostParts.length - 2] === "org" || hostParts[hostParts.length - 2] === "ac" || hostParts[hostParts.length - 2] === "tn"))
        ? hostParts[hostParts.length - 3]
        : (hostParts.length >= 2 ? hostParts[hostParts.length - 2] : hostParts[0]);

    const normalizedQuery = normalizeSearchText(query)
        .replace(/\b(official|website|site|login|home|india|portal|online)\b/g, "")
        .trim();
    const compactQuery = normalizedQuery.replace(/\s+/g, "");
    const domainName = normalizeSearchText(mainDomain).replace(/\s+/g, "");
    const normalizedTitle = normalizeSearchText(result.title);

    let score = 0;

    if (host.endsWith(".gov.in") || host.endsWith(".nic.in") || host.endsWith(".gov")) {
        score += 220;
    } else if (host.endsWith(".org.in") || host.endsWith(".ac.in") || host.endsWith(".edu.in") || host.endsWith(".org")) {
        score += 95;
    }

    if (compactQuery.length >= 2 && domainName === compactQuery) {
        score += 200;
    } else if (compactQuery.length >= 3 && domainName.includes(compactQuery)) {
        score += 120;
    }

    const queryWords = normalizedQuery.split(" ").filter(word => word.length >= 3);
    for (const word of queryWords) {
        if (domainName.includes(word)) {
            score += 45;
        }
        if (normalizedTitle.includes(word)) {
            score += 20;
        }
    }

    try {
        const parsedUrl = new URL(result.url);
        if (parsedUrl.pathname === "/" || parsedUrl.pathname === "") {
            score += 75;
        } else if (parsedUrl.pathname.split("/").filter(Boolean).length === 1) {
            score += 35;
        }
    } catch (e) {}

    if (normalizedTitle.includes("official") || normalizedTitle.includes("government")) {
        score += 40;
    }

    return score;
}

function enrichSearchResult(item) {
    const host = getResultHost(item.url);
    const isGov = isGovernmentDomain(host);
    let siteName = host;
    let subLabel = "";

    if (host.includes("youtube.com") || host.includes("youtu.be")) {
        siteName = "YouTube";
        const titleParts = String(item.title || "").split(/[-|·]/);
        if (titleParts.length > 1) {
            subLabel = titleParts[titleParts.length - 1].trim();
        }
    } else if (host.includes("wikipedia.org")) {
        siteName = "Wikipedia";
    } else if (isGov) {
        siteName = `🏛️ Official Govt (${host})`;
    } else {
        const parts = host.split(".");
        const base = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
        siteName = base.charAt(0).toUpperCase() + base.slice(1);
    }

    let cleanText = String(item.content || item.description || "")
        .replace(/\[\.\.\.\]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    let formattedDate = "";
    if (item.published_date) {
        try {
            const d = new Date(item.published_date);
            if (!isNaN(d.getTime())) {
                formattedDate = d.toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                });
            }
        } catch (e) {}
    }

    return {
        ...item,
        isOfficial: Boolean(item.isOfficial || isGov),
        siteName: subLabel ? `${siteName} · ${subLabel}` : siteName,
        displayUrl: item.url,
        publishedDate: formattedDate,
        snippet: cleanText
    };
}

// ========================================
// GALAXY WEB, IMAGES & VIDEOS SEARCH (FAST + CACHED + RATE-LIMITED)
// ========================================
app.get("/api/web-search", checkSearchRateLimit, async (req, res) => {
    try {
        const rawQuery = String(req.query.q || "").trim();
        const searchType = String(req.query.type || "").trim();

        if (!rawQuery) {
            return res.status(400).json({ error: "Please enter a search query" });
        }

        const cacheKey = `${searchType || "web"}:${rawQuery.toLowerCase()}`;
        const cachedPayload = getCache(searchCache, cacheKey);
        if (cachedPayload) {
            return res.json({ ...cachedPayload, cached: true });
        }

        if (!process.env.TAVILY_API_KEY) {
            return res.status(500).json({ error: "Tavily API key is missing in environment variables" });
        }

        const isGovtQuery = /\b(gov|govt|government|tn|tamil nadu|india|portal|scheme|patta|ec|ration|aadhaar|pan|epfo|gst|irctc|passport|voter|tneb|tnstc|esevai|certificate|scholarship|exam|tnpsc|upsc)\b/i.test(rawQuery);

        let tavilyBody = {
            query: isGovtQuery ? `${rawQuery} official government website india` : rawQuery,
            search_depth: "basic",
            max_results: 15,
            include_answer: true,
            include_images: false
        };

        if (searchType === "isch") {
            tavilyBody.search_depth = "basic";
            tavilyBody.include_images = true;
            tavilyBody.include_image_descriptions = true;
            tavilyBody.max_results = 15;
        } else if (searchType === "vid") {
            tavilyBody.search_depth = "basic";
            tavilyBody.query = `${rawQuery} youtube video`;
            tavilyBody.include_domains = ["youtube.com", "youtu.be"];
            tavilyBody.max_results = 10;
        }

        const response = await fetch("https://api.tavily.com/search", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${process.env.TAVILY_API_KEY}`
            },
            body: JSON.stringify(tavilyBody)
        });

        if (!response.ok) {
            const errorText = await response.text();
            return res.status(response.status).json({
                error: "Tavily Search failed",
                details: errorText
            });
        }

        const data = await response.json();
        let formattedResults = data.results || [];

        if (searchType === "") {
            const blockedHosts = ["gemini-ai.co", "sabarimalaonline.com"];
            const seenUrls = new Set();
            formattedResults = formattedResults.filter(item => {
                const host = getResultHost(item.url);
                const cleanUrl = String(item.url || "").replace(/\/$/, "");
                if (!host || blockedHosts.includes(host) || host.startsWith("translate.google.") || seenUrls.has(cleanUrl)) {
                    return false;
                }
                seenUrls.add(cleanUrl);
                return true;
            });

            const normalizedQuery = normalizeSearchText(rawQuery);
            const cleanedQuery = normalizedQuery
                .replace(/\b(official|website|site|login|home|portal|online)\b/g, "")
                .trim();

            const official = officialSites[normalizedQuery] || officialSites[cleanedQuery];

            const rankedResults = formattedResults.map((item, index) => ({
                item,
                index,
                score: getOfficialMatchScore(item, rawQuery)
            }));

            rankedResults.sort((a, b) => {
                if (b.score !== a.score) return b.score - a.score;
                return a.index - b.index;
            });

            formattedResults = rankedResults.map(entry => {
                if (entry.score >= 80) entry.item.isOfficial = true;
                return entry.item;
            });

            if (official) {
                formattedResults = formattedResults.filter(item => {
                    return item.url !== official.url &&
                           item.url !== official.url + "/";
                });

                const officialResult = {
                    title: `${official.title} — Official Website`,
                    url: official.url,
                    content: `Visit the official ${official.title} portal (${official.url}) for direct government/official services, login, and verified updates.`,
                    description: `Official website of ${official.title}.`,
                    isOfficial: true
                };

                formattedResults.unshift(officialResult);
            }

            formattedResults = formattedResults.map(enrichSearchResult);
        }

        if (searchType === "isch" && Array.isArray(data.images) && data.images.length > 0) {
            formattedResults = data.images.map((img, idx) => {
                if (typeof img === "string") {
                    return { title: `${rawQuery} - Image ${idx + 1}`, url: img, img_src: img };
                }
                return {
                    title: img.description || `${rawQuery} - Image ${idx + 1}`,
                    url: img.url,
                    img_src: img.url
                };
            });
        }

        const invData = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
        const qLower = rawQuery.toLowerCase();
        const matchingStock = invData.filter(item =>
            item.name.toLowerCase().includes(qLower) ||
            item.sku.toLowerCase().includes(qLower) ||
            item.category.toLowerCase().includes(qLower)
        );

        const payload = {
            project: "GALAXY",
            query: rawQuery,
            type: searchType || "web",
            answer: data.answer || null,
            localStock: matchingStock,
            results: formattedResults
        };

        setCache(searchCache, cacheKey, payload, SEARCH_CACHE_TTL_MS, 200);
        res.json(payload);
    } catch (error) {
        console.error("GALAXY Search Error:", error);
        res.status(500).json({ error: "Search server error", message: error.message });
    }
});

// ========================================
// GALAXY LIVE NEWS FEED API (CACHED)
// ========================================
app.get("/api/news", async (req, res) => {
    try {
        const category = String(req.query.cat || "India Technology Space News").trim();
        const cacheKey = category.toLowerCase();
        const cachedNews = getCache(newsCache, cacheKey);
        if (cachedNews) {
            return res.json(cachedNews);
        }

        if (!process.env.TAVILY_API_KEY) {
            return res.json({ articles: [] });
        }

        const response = await fetch("https://api.tavily.com/search", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${process.env.TAVILY_API_KEY}`
            },
            body: JSON.stringify({
                query: `latest ${category} headlines today`,
                topic: "news",
                search_depth: "basic",
                max_results: 6
            })
        });

        if (!response.ok) {
            return res.json({ articles: [] });
        }

        const data = await response.json();
        const payload = { articles: data.results || [] };
        setCache(newsCache, cacheKey, payload, NEWS_CACHE_TTL_MS, 50);
        res.json(payload);
    } catch (error) {
        console.log("GALAXY News Error:", error.message);
        res.json({ articles: [] });
    }
});

// ========================================
// GALAXY LIVE SEARCH AUTOCOMPLETE API (CACHED)
// ========================================
app.get("/api/suggest", async (req, res) => {
    try {
        const q = String(req.query.q || "").trim();
        if (q.length < 3) {
            return res.json({ suggestions: [] });
        }

        const cacheKey = q.toLowerCase();
        const cachedSuggest = getCache(suggestCache, cacheKey);
        if (cachedSuggest) {
            return res.json(cachedSuggest);
        }

        let localMatches = [];
        try {
            const invData = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
            const qLower = q.toLowerCase();
            localMatches = invData
                .filter(item =>
                    item.name.toLowerCase().includes(qLower) ||
                    item.sku.toLowerCase().includes(qLower) ||
                    item.category.toLowerCase().includes(qLower)
                )
                .map(item => item.name);
        } catch (e) {}

        const suggestUrl = `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(q)}`;
        const response = await fetch(suggestUrl);
        let liveSuggestions = [];

        if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data) && Array.isArray(data[1])) {
                liveSuggestions = data[1];
            }
        }

        const combined = Array.from(new Set([...localMatches, ...liveSuggestions])).slice(0, 8);
        const payload = { suggestions: combined };
        setCache(suggestCache, cacheKey, payload, SUGGEST_CACHE_TTL_MS, 300);
        res.json(payload);
    } catch (error) {
        res.json({ suggestions: [] });
    }
});

// ========================================
// GALAXY BRASS & DECORATIVE LAMP INVENTORY
// ========================================
app.get("/api/inventory", (req, res) => {
    const query = (req.query.q || "").toLowerCase();
    const category = (req.query.category || "").toLowerCase();
    const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

    const filtered = data.filter(item => {
        const matchesQuery = item.name.toLowerCase().includes(query) ||
                             item.sku.toLowerCase().includes(query);
        const matchesCategory = category === "" || item.category.toLowerCase() === category;
        return matchesQuery && matchesCategory;
    });

    res.json(filtered);
});

app.post("/api/inventory", (req, res) => {
    const { sku, name, category, size, weight, price, stock, image } = req.body;
    const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

    const newItem = {
        id: Date.now(),
        sku,
        name,
        category,
        size,
        weight,
        price: Number(price),
        stock: Number(stock),
        image: image || ""
    };

    data.push(newItem);
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

    res.json({ success: true, message: "புதிய விளக்கு சரக்கு சேமிக்கப்பட்டது!", item: newItem });
});

app.put("/api/inventory/:id", (req, res) => {
    const itemId = Number(req.params.id);
    const { sku, name, category, size, weight, price, stock, image } = req.body;
    const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

    const idx = data.findIndex(item => item.id === itemId);
    if (idx === -1) {
        return res.status(404).json({ success: false, message: "பொருள் கிடைக்கவில்லை" });
    }

    data[idx] = {
        ...data[idx],
        sku: sku !== undefined ? sku : data[idx].sku,
        name: name !== undefined ? name : data[idx].name,
        category: category !== undefined ? category : data[idx].category,
        size: size !== undefined ? size : data[idx].size,
        weight: weight !== undefined ? weight : data[idx].weight,
        price: price !== undefined ? Number(price) : data[idx].price,
        stock: stock !== undefined ? Math.max(0, Number(stock)) : data[idx].stock,
        image: (image !== undefined && image !== "") ? image : (data[idx].image || "")
    };

    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true, message: "சரக்கு விவரம் புதுப்பிக்கப்பட்டது!", item: data[idx] });
});

app.delete("/api/inventory/:id", (req, res) => {
    const itemId = Number(req.params.id);
    let data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    data = data.filter(item => item.id !== itemId);
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true, message: "பதிவு நீக்கப்பட்டது!" });
});

app.post("/api/inventory/bill", (req, res) => {
    const { billNo, custName, custPhone, items, grandTotal } = req.body;
    const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

    if (Array.isArray(items)) {
        items.forEach(billed => {
            const idx = data.findIndex(d => d.id === Number(billed.id));
            if (idx !== -1) {
                data[idx].stock = Math.max(0, data[idx].stock - Number(billed.qty || 1));
            }
        });
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

        const sales = JSON.parse(fs.readFileSync(SALES_FILE, "utf8"));
        sales.unshift({
            id: Date.now(),
            billNo: billNo || ("GLX-" + Math.floor(1000 + Math.random() * 9000)),
            date: new Date().toLocaleDateString("en-GB"),
            time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
            custName: custName || "Walk-in Customer",
            custPhone: custPhone || "-",
            items: items,
            grandTotal: Number(grandTotal || 0)
        });
        fs.writeFileSync(SALES_FILE, JSON.stringify(sales, null, 2));
    }

    res.json({ success: true, message: "பில் தயாரிக்கப்பட்டு விற்பனைப் பதிவேட்டில் சேமிக்கப்பட்டது!" });
});

app.get("/api/sales", (req, res) => {
    const sales = JSON.parse(fs.readFileSync(SALES_FILE, "utf8"));
    res.json(sales);
});

app.get("/inventory", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "inventory.html"));
});

app.get("/about", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "about.html"));
});

// ========================================
// START GALAXY SERVER
// ========================================
app.listen(PORT, async () => {
    console.log(`GALAXY Server running at http://localhost:${PORT}`);
    await account.getDb();
    console.log("GALAXY Account API: Active (MongoDB Atlas + Brevo OTP Enabled)");
    console.log("GALAXY Fast Search & In-Memory Cache: Active");
    console.log("GALAXY Gemini AI Auto-Category: " + (process.env.GEMINI_API_KEY ? "Active" : "Waiting for GEMINI_API_KEY"));
    console.log("GALAXY Official & Govt Website Priority: Active");
    console.log("GALAXY Autocomplete & Rich Snippets: Active");
    console.log("GALAXY Lamp Inventory & Sales Billing API: Active");
});

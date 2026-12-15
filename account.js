const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");

const DATA_DIR = path.join(__dirname, "galaxy-private-data");
const USERS_FILE = path.join(DATA_DIR, "galaxy-users.json");
const BOOKMARKS_FILE = path.join(DATA_DIR, "galaxy-bookmarks.json");

let mongoClient = null;
let mongoDb = null;

async function getDb() {
    const uri = (process.env.MONGODB_URI || "").trim();
    if (!uri) return null;

    if (mongoDb) return mongoDb;

    try {
        if (!mongoClient) {
            mongoClient = new MongoClient(uri, {
                serverSelectionTimeoutMS: 8000,
                connectTimeoutMS: 8000
            });
            await mongoClient.connect();
        }
        mongoDb = mongoClient.db("gk_galaxy_browser");
        await mongoDb.collection("users").createIndex({ email: 1 }, { unique: true });
        await mongoDb.collection("bookmarks").createIndex({ userId: 1 });
        console.log("GALAXY MongoDB Atlas Connected Successfully!");
        return mongoDb;
    } catch (err) {
        console.error("MongoDB Connection Warning (Using local fallback):", err.message);
        mongoClient = null;
        mongoDb = null;
        return null;
    }
}

function ensureDataFolder() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
}

function loadLocalUsers() {
    ensureDataFolder();
    if (!fs.existsSync(USERS_FILE)) return [];
    try {
        return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    } catch {
        return [];
    }
}

function saveLocalUsers(users) {
    ensureDataFolder();
    fs.writeFileSync(
        USERS_FILE,
        JSON.stringify(users, null, 2),
        { encoding: "utf8", mode: 0o600 }
    );
}

function hashPassword(password) {
    return new Promise((resolve, reject) => {
        const salt = crypto.randomBytes(16).toString("hex");
        crypto.scrypt(password, salt, 64, (error, key) => {
            if (error) return reject(error);
            resolve({
                salt,
                hash: key.toString("hex")
            });
        });
    });
}

function verifyPassword(password, stored) {
    return new Promise((resolve, reject) => {
        if (!stored || !stored.salt || !stored.hash) return resolve(false);
        crypto.scrypt(password, stored.salt, 64, (error, key) => {
            if (error) return reject(error);
            const original = Buffer.from(stored.hash, "hex");
            resolve(
                original.length === key.length &&
                crypto.timingSafeEqual(original, key)
            );
        });
    });
}

async function findUserByEmail(email) {
    email = String(email || "").trim().toLowerCase();
    const db = await getDb();
    if (db) {
        const user = await db.collection("users").findOne({ email });
        if (user) return user;
    }
    const localUsers = loadLocalUsers();
    return localUsers.find(item => item.email === email) || null;
}

async function registerUser(email, password) {
    email = String(email || "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Please enter a valid email address.");
    }

    if (typeof password !== "string" || password.length < 8) {
        throw new Error("Password must contain at least 8 characters.");
    }

    const existing = await findUserByEmail(email);
    if (existing) {
        throw new Error("This email is already registered.");
    }

    const passwordData = await hashPassword(password);
    const user = {
        id: crypto.randomUUID(),
        email,
        password: passwordData,
        createdAt: new Date().toISOString()
    };

    const db = await getDb();
    if (db) {
        await db.collection("users").insertOne({ ...user });
    }

    const localUsers = loadLocalUsers();
    localUsers.push(user);
    saveLocalUsers(localUsers);

    return {
        id: user.id,
        email: user.email
    };
}

async function loginUser(email, password) {
    email = String(email || "").trim().toLowerCase();
    const user = await findUserByEmail(email);

    if (!user || !(await verifyPassword(password, user.password))) {
        throw new Error("Invalid email or password.");
    }

    return {
        id: user.id,
        email: user.email
    };
}

async function loginOrCreateOtpUser(email) {
    email = String(email || "").trim().toLowerCase();
    let user = await findUserByEmail(email);
    if (!user) {
        const randomPass = crypto.randomBytes(16).toString("hex");
        user = await registerUser(email, randomPass);
    }
    return {
        id: user.id,
        email: user.email
    };
}

async function resetPassword(email, newPassword) {
    email = String(email || "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Please enter a valid email address.");
    }

    if (typeof newPassword !== "string" || newPassword.length < 8) {
        throw new Error("New password must contain at least 8 characters.");
    }

    const existing = await findUserByEmail(email);
    const passwordData = await hashPassword(newPassword);
    const db = await getDb();

    if (!existing) {
        const user = {
            id: crypto.randomUUID(),
            email,
            password: passwordData,
            createdAt: new Date().toISOString()
        };
        if (db) {
            await db.collection("users").insertOne({ ...user });
        }
        const localUsers = loadLocalUsers();
        localUsers.push(user);
        saveLocalUsers(localUsers);
        return { id: user.id, email: user.email };
    }

    if (db) {
        await db.collection("users").updateOne(
            { email },
            {
                $set: {
                    id: existing.id,
                    email,
                    password: passwordData,
                    updatedAt: new Date().toISOString()
                }
            },
            { upsert: true }
        );
    }

    const localUsers = loadLocalUsers();
    const idx = localUsers.findIndex(item => item.email === email);
    if (idx !== -1) {
        localUsers[idx].password = passwordData;
        localUsers[idx].updatedAt = new Date().toISOString();
    } else {
        localUsers.push({
            id: existing.id,
            email,
            password: passwordData,
            updatedAt: new Date().toISOString()
        });
    }
    saveLocalUsers(localUsers);

    return {
        id: existing.id,
        email: existing.email
    };
}

// =========================================================
// MONGODB PERSISTENT BOOKMARKS
// =========================================================
function loadLocalBookmarks() {
    ensureDataFolder();
    if (!fs.existsSync(BOOKMARKS_FILE)) return {};
    try {
        return JSON.parse(fs.readFileSync(BOOKMARKS_FILE, "utf8"));
    } catch {
        return {};
    }
}

function saveLocalBookmarks(allBookmarks) {
    ensureDataFolder();
    fs.writeFileSync(BOOKMARKS_FILE, JSON.stringify(allBookmarks, null, 2), "utf8");
}

async function getUserBookmarks(userId) {
    const db = await getDb();
    if (db) {
        const docs = await db.collection("bookmarks")
            .find({ userId })
            .sort({ createdAt: 1 })
            .toArray();
        return docs.map(({ _id, userId: uid, ...rest }) => rest);
    }
    const all = loadLocalBookmarks();
    return all[userId] || [];
}

async function addUserBookmark(userId, bookmark) {
    const db = await getDb();
    if (db) {
        await db.collection("bookmarks").insertOne({ userId, ...bookmark });
    }
    const all = loadLocalBookmarks();
    if (!Array.isArray(all[userId])) all[userId] = [];
    all[userId].push(bookmark);
    saveLocalBookmarks(all);
    return bookmark;
}

async function deleteUserBookmark(userId, bookmarkId) {
    const db = await getDb();
    let deletedInDb = false;
    if (db) {
        const res = await db.collection("bookmarks").deleteOne({ userId, id: bookmarkId });
        deletedInDb = res.deletedCount > 0;
    }
    const all = loadLocalBookmarks();
    const list = all[userId] || [];
    const updated = list.filter(item => item.id !== bookmarkId);
    if (updated.length !== list.length) {
        all[userId] = updated;
        saveLocalBookmarks(all);
        return true;
    }
    return deletedInDb;
}

async function renameUserBookmark(userId, bookmarkId, newTitle) {
    const db = await getDb();
    let updatedDoc = null;
    if (db) {
        const res = await db.collection("bookmarks").findOneAndUpdate(
            { userId, id: bookmarkId },
            { $set: { title: newTitle } },
            { returnDocument: "after" }
        );
        if (res) {
            const { _id, userId: uid, ...rest } = res;
            updatedDoc = rest;
        }
    }
    const all = loadLocalBookmarks();
    const list = all[userId] || [];
    const item = list.find(b => b.id === bookmarkId);
    if (item) {
        item.title = newTitle;
        saveLocalBookmarks(all);
        return item;
    }
    return updatedDoc;
}

module.exports = {
    getDb,
    hashPassword,
    verifyPassword,
    loadUsers: loadLocalUsers,
    saveUsers: saveLocalUsers,
    registerUser,
    loginUser,
    loginOrCreateOtpUser,
    resetPassword,
    getUserBookmarks,
    addUserBookmark,
    deleteUserBookmark,
    renameUserBookmark
};

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "galaxy-private-data");
const USERS_FILE = path.join(DATA_DIR, "galaxy-users.json");

function ensureDataFolder() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
}

function loadUsers() {
    ensureDataFolder();

    if (!fs.existsSync(USERS_FILE)) return [];

    try {
        return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    } catch {
        throw new Error("Unable to read GALAXY user database.");
    }
}

function saveUsers(users) {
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

async function registerUser(email, password) {
    email = String(email || "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Please enter a valid email address.");
    }

    if (typeof password !== "string" || password.length < 8) {
        throw new Error("Password must contain at least 8 characters.");
    }

    const users = loadUsers();

    if (users.some(user => user.email === email)) {
        throw new Error("This email is already registered.");
    }

    const passwordData = await hashPassword(password);

    const user = {
        id: crypto.randomUUID(),
        email,
        password: passwordData,
        createdAt: new Date().toISOString()
    };

    users.push(user);
    saveUsers(users);

    return {
        id: user.id,
        email: user.email
    };
}

async function loginUser(email, password) {
    email = String(email || "").trim().toLowerCase();

    const users = loadUsers();
    const user = users.find(item => item.email === email);

    if (!user || !await verifyPassword(password, user.password)) {
        throw new Error("Invalid email or password.");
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

    const users = loadUsers();
    const idx = users.findIndex(item => item.email === email);
    const passwordData = await hashPassword(newPassword);

    if (idx === -1) {
        const user = {
            id: crypto.randomUUID(),
            email,
            password: passwordData,
            createdAt: new Date().toISOString()
        };
        users.push(user);
        saveUsers(users);
        return { id: user.id, email: user.email };
    }

    users[idx].password = passwordData;
    users[idx].updatedAt = new Date().toISOString();
    saveUsers(users);

    return {
        id: users[idx].id,
        email: users[idx].email
    };
}

module.exports = {
    hashPassword,
    verifyPassword,
    loadUsers,
    saveUsers,
    registerUser,
    loginUser,
    resetPassword
};
import fs from "fs";
import path from "path";

const dbPath = path.resolve("server/src/db/database.json");

const seed = {
  users: [],
  chatHistory: [],
  notifications: []
};

function ensureDB() {
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    fs.writeFileSync(dbPath, JSON.stringify(seed, null, 2), "utf-8");
  }
}

function readDB() {
  ensureDB();
  const raw = fs.readFileSync(dbPath, "utf-8");
  return JSON.parse(raw);
}

function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf-8");
}

export function createUser(user) {
  const db = readDB();
  db.users.push(user);
  writeDB(db);
  return user;
}

export function getUserById(userId) {
  const db = readDB();
  return db.users.find((u) => u.id === userId);
}

export function updateUser(userId, patch) {
  const db = readDB();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  db.users[idx] = { ...db.users[idx], ...patch };
  writeDB(db);
  return db.users[idx];
}

export function addChatMessage(message) {
  const db = readDB();
  db.chatHistory.push(message);
  writeDB(db);
  return message;
}

export function getChatHistory(userId, limit = 20) {
  const db = readDB();
  return db.chatHistory.filter((m) => m.userId === userId).slice(-limit);
}

export function addNotification(notification) {
  const db = readDB();
  db.notifications.push(notification);
  writeDB(db);
  return notification;
}

export function getNotifications(userId) {
  const db = readDB();
  return db.notifications.filter((n) => n.userId === userId);
}

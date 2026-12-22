const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'registrations.json');

function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({}, null, 2));
}

function loadAll() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw || '{}');
}

function saveAll(data) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Registrations are stored per-guild so the bot can run in multiple servers:
// { [guildId]: { [userId]: { ign: string, registeredAt: string } } }

function getGuildRegistrations(guildId) {
  const all = loadAll();
  return all[guildId] || {};
}

function isRegistered(guildId, userId) {
  const guildData = getGuildRegistrations(guildId);
  return Boolean(guildData[userId]);
}

function registerUser(guildId, userId, ign) {
  const all = loadAll();
  if (!all[guildId]) all[guildId] = {};
  if (all[guildId][userId]) {
    return { ok: false, reason: 'already_registered', existing: all[guildId][userId] };
  }
  all[guildId][userId] = { ign, registeredAt: new Date().toISOString() };
  saveAll(all);
  return { ok: true };
}

function clearGuildRegistrations(guildId) {
  const all = loadAll();
  all[guildId] = {};
  saveAll(all);
}

function removeUser(guildId, userId) {
  const all = loadAll();
  if (all[guildId] && all[guildId][userId]) {
    delete all[guildId][userId];
    saveAll(all);
    return true;
  }
  return false;
}

module.exports = {
  getGuildRegistrations,
  isRegistered,
  registerUser,
  clearGuildRegistrations,
  removeUser,
};

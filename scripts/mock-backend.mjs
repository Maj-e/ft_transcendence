#!/usr/bin/env node

import { createServer } from "node:http";
import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const PORT = Number(process.env.MOCK_API_PORT || 3100);
const HOST = process.env.MOCK_API_HOST || "127.0.0.1";
const COOKIE_SECURE = (process.env.MOCK_COOKIE_SECURE || "false") === "true";
const PERSIST = (process.env.MOCK_DB_PERSIST || "true") === "true";
const DB_FILE = resolve(process.cwd(), process.env.MOCK_DB_FILE || "tmp/mock-db.json");

const ACCESS_COOKIE = "access_token";
const REFRESH_COOKIE = "refresh_token";
const CSRF_COOKIE = "csrf_token";

const CLASS_DEFAULTS = {
  fighter: { str: 7, dex: 5, int: 4, con: 7, melee: 2, ranged: 0, magic: 0 },
  mage: { str: 3, dex: 4, int: 8, con: 4, melee: 0, ranged: 0, magic: 3 },
  rogue: { str: 5, dex: 8, int: 5, con: 4, melee: 1, ranged: 1, magic: 0 },
  ranger: { str: 5, dex: 7, int: 5, con: 5, melee: 0, ranged: 2, magic: 0 },
  barbarian: { str: 9, dex: 4, int: 3, con: 8, melee: 2, ranged: 0, magic: 0 },
};

const EQUIP_LIMITS = {
  fighter: { talent: 4, spell: 0, weapon: 3, item: 5, potion: 0 },
  ranger: { talent: 5, spell: 0, weapon: 2, item: 4, potion: 1 },
  barbarian: { talent: 6, spell: 0, weapon: 1, item: 4, potion: 1 },
  rogue: { talent: 5, spell: 0, weapon: 2, item: 4, potion: 1 },
  mage: { talent: 0, spell: 6, weapon: 1, item: 4, potion: 1 },
};

const primaryUserId = "96df586d-b2e8-4fb0-b5df-5de57157333e";
const secondaryUserId = "46338919-d208-495e-966c-087714f58473";

function nowIso() {
  return new Date().toISOString();
}

function baseProfile(displayName) {
  return {
    firstName: displayName,
    lastName: "User",
    displayName,
    poolYear: "2025",
    poolMonth: "january",
    wallet: 0,
    correctionPoints: 0,
    cursusLevel: 1.2,
    isStaff: false,
    coalition: null,
    coalitionColor: null,
    approvedProjects: [],
    projectScores: {},
  };
}

function basePrivacy() {
  return {
    showLevel: true,
    showProjects: true,
    showStats: true,
    showFriends: true,
    showStatus: true,
  };
}

function createCharacter({ userId, name, className = "fighter", maxCustomizationPoints = 20 }) {
  const klass = CLASS_DEFAULTS[className] ? className : "fighter";
  const defaults = CLASS_DEFAULTS[klass];
  const maxHP = 15 + defaults.con * 2;
  const ts = nowIso();

  return {
    id: randomUUID(),
    userId,
    name,
    className: klass,
    str: defaults.str,
    dex: defaults.dex,
    int: defaults.int,
    con: defaults.con,
    melee: defaults.melee,
    ranged: defaults.ranged,
    magic: defaults.magic,
    maxHP,
    currentHP: maxHP,
    magicPoints: 10,
    maxCustomizationPoints,
    currentCustomizationPoints: maxCustomizationPoints,
    talents: [],
    inventory: [],
    spells: [],
    equippedTalents: [],
    equippedSpells: [],
    equippedWeapons: [],
    equippedItems: [],
    equippedPotion: null,
    createdAt: ts,
    updatedAt: ts,
  };
}

function defaultDb() {
  const createdAt = nowIso();
  const primary = {
    id: primaryUserId,
    ftId: 999001,
    login: "testuser1",
    email: "testuser1@test.42.fr",
    imageUrl: null,
    profileData: baseProfile("testuser1"),
    registrationComplete: true,
    customizationPoints: 20,
    customizationPointsBreakdown: {},
    statusMessage: "Integration mode",
    customAvatar: null,
    privacySettings: basePrivacy(),
    lastSeenAt: createdAt,
    createdAt,
    updatedAt: createdAt,
    password: "Test1234!",
  };

  const secondary = {
    id: secondaryUserId,
    ftId: 999002,
    login: "testuser2",
    email: "testuser2@test.42.fr",
    imageUrl: null,
    profileData: baseProfile("testuser2"),
    registrationComplete: true,
    customizationPoints: 20,
    customizationPointsBreakdown: {},
    statusMessage: "Ready",
    customAvatar: null,
    privacySettings: basePrivacy(),
    lastSeenAt: createdAt,
    createdAt,
    updatedAt: createdAt,
    password: "Test1234!",
  };

  return {
    users: [primary, secondary],
    characters: [
      createCharacter({ userId: primary.id, name: "TestHero1", className: "fighter", maxCustomizationPoints: 20 }),
      createCharacter({ userId: secondary.id, name: "TestHero2", className: "mage", maxCustomizationPoints: 20 }),
    ],
    friends: [
      {
        id: "f0000000-0000-0000-0000-000000000001",
        requesterId: primary.id,
        addresseeId: secondary.id,
        status: "accepted",
        createdAt,
        updatedAt: createdAt,
      },
    ],
  };
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function normalizeClassName(value) {
  const raw = String(value || "").toLowerCase().trim();
  const map = {
    fighter: "fighter",
    warrior: "fighter",
    mage: "mage",
    wizard: "mage",
    rogue: "rogue",
    ranger: "ranger",
    barbarian: "barbarian",
    any: "any",
    all: "any",
  };
  return map[raw] || "any";
}

function loadCatalog() {
  const dataDir = resolve(process.cwd(), "backend/game-logic/data");
  const talents = readJson(resolve(dataDir, "talents.json"));
  const spells = readJson(resolve(dataDir, "spells.json"));
  const weapons = readJson(resolve(dataDir, "weapons.json"));
  const items = readJson(resolve(dataDir, "items.json"));

  const list = [];

  for (const [className, values] of Object.entries(talents)) {
    for (const talent of values) {
      const id = String(talent.talentId || talent.id || "").trim();
      if (!id) continue;
      list.push({
        id,
        type: "talent",
        className: normalizeClassName(className),
        cost: Number(talent.cost || 0),
        name: String(talent.name || id),
        description: String(talent.description || ""),
        raw: talent,
      });
    }
  }

  for (const spell of spells) {
    const id = String(spell.spellId || spell.id || "").trim();
    if (!id) continue;
    list.push({
      id,
      type: "spell",
      className: normalizeClassName(spell.class),
      cost: Number(spell.cost || 0),
      name: String(spell.name || id),
      description: String(spell.description || ""),
      raw: spell,
    });
  }

  for (const [id, value] of Object.entries(weapons)) {
    list.push({
      id,
      type: "weapon",
      className: normalizeClassName(value.class),
      cost: Number(value.cost || 0),
      name: String(value.name || id),
      description: String(value.description || ""),
      raw: value,
    });
  }

  for (const [id, value] of Object.entries(items)) {
    list.push({
      id,
      type: "item",
      className: normalizeClassName(value.class),
      cost: Number(value.cost || 0),
      name: String(value.name || id),
      description: String(value.description || ""),
      raw: value,
    });
  }

  return list;
}

function parseCookies(req) {
  const cookieHeader = req.headers.cookie || "";
  const pairs = cookieHeader.split(";");
  const cookies = {};

  for (const pair of pairs) {
    const trimmed = pair.trim();
    if (!trimmed) continue;
    const idx = trimmed.indexOf("=");
    if (idx <= 0) continue;
    const key = trimmed.slice(0, idx);
    const value = trimmed.slice(idx + 1);
    cookies[key] = decodeURIComponent(value);
  }

  return cookies;
}

function readBody(req) {
  return new Promise((resolveBody, rejectBody) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        rejectBody(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw) {
        resolveBody({});
        return;
      }
      try {
        resolveBody(JSON.parse(raw));
      } catch {
        rejectBody(new Error("Invalid JSON"));
      }
    });
    req.on("error", rejectBody);
  });
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function sendNoContent(res, extraHeaders = {}) {
  res.writeHead(204, extraHeaders);
  res.end();
}

function withCors(req, res, allowOrigin) {
  const origin = req.headers.origin;
  const headers = {
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Headers": "Content-Type, x-csrf-token, authorization, x-user-id",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,PUT,DELETE,OPTIONS",
    "Vary": "Origin",
  };

  if (origin && origin === allowOrigin) {
    headers["Access-Control-Allow-Origin"] = origin;
  } else if (!origin) {
    headers["Access-Control-Allow-Origin"] = allowOrigin;
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204, headers);
    res.end();
    return null;
  }

  return headers;
}

function setCookie(name, value, options = {}) {
  const attrs = [`${name}=${encodeURIComponent(value)}`, "Path=/", "HttpOnly", "SameSite=Lax"];
  if (options.httpOnly === false) {
    const i = attrs.indexOf("HttpOnly");
    if (i >= 0) attrs.splice(i, 1);
  }
  if (COOKIE_SECURE) attrs.push("Secure");
  if (options.maxAge !== undefined) attrs.push(`Max-Age=${options.maxAge}`);
  return attrs.join("; ");
}

function clearCookie(name) {
  return `${name}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${COOKIE_SECURE ? "; Secure" : ""}`;
}

function publicUser(user) {
  return {
    id: user.id,
    login: user.login,
    email: user.email,
    imageUrl: user.customAvatar || user.imageUrl || null,
  };
}

function fullUserResponse(user) {
  return {
    id: user.id,
    ftId: user.ftId,
    login: user.login,
    email: user.email,
    imageUrl: user.imageUrl,
    customAvatar: user.customAvatar,
    profileData: user.profileData,
    registrationComplete: user.registrationComplete,
    customizationPoints: user.customizationPoints,
    customizationPointsBreakdown: user.customizationPointsBreakdown || {},
    statusMessage: user.statusMessage,
    privacySettings: user.privacySettings,
    lastSeenAt: user.lastSeenAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function publicProfile(user) {
  return {
    id: user.id,
    login: user.login,
    displayName: user.profileData?.displayName || user.login,
    avatar: user.customAvatar || user.imageUrl || null,
    imageUrl: user.imageUrl,
    customAvatar: user.customAvatar,
    statusMessage: user.statusMessage,
    online: isOnline(user),
    lastSeenAt: user.lastSeenAt,
    profileData: user.profileData,
    customizationPoints: user.customizationPoints,
    customizationPointsBreakdown: user.customizationPointsBreakdown || {},
    createdAt: user.createdAt,
    privacySettings: user.privacySettings,
  };
}

function isOnline(user) {
  if (!user.lastSeenAt) return false;
  const delta = Date.now() - new Date(user.lastSeenAt).getTime();
  return Number.isFinite(delta) && delta <= 2 * 60 * 1000;
}

function getUserById(db, userId) {
  return db.users.find((u) => u.id === userId) || null;
}

function sha(input) {
  return createHash("sha256").update(input).digest("hex");
}

function createToken(userId, kind = "access") {
  return `${kind}.${sha(`${userId}:${Date.now()}:${Math.random()}`).slice(0, 32)}`;
}

function decodeBearerSub(authHeader) {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

function extractUserIdFromRequest(req, sessions) {
  const cookies = parseCookies(req);
  const cookieToken = cookies[ACCESS_COOKIE];
  if (cookieToken && sessions[cookieToken]) return sessions[cookieToken];

  const headerUser = req.headers["x-user-id"];
  if (typeof headerUser === "string" && headerUser.trim()) return headerUser.trim();

  const bearerSub = decodeBearerSub(typeof req.headers.authorization === "string" ? req.headers.authorization : "");
  if (bearerSub) return bearerSub;

  return null;
}

function getCatalogElement(catalog, type, elementId) {
  return catalog.find((it) => it.type === type && it.id === elementId) || null;
}

function isCompatible(element, className) {
  return element.className === "any" || element.className === className;
}

function isOwned(character, type, elementId) {
  if (type === "talent") return character.talents.includes(elementId);
  if (type === "spell") return character.spells.includes(elementId);
  if (type === "weapon" || type === "item") return character.inventory.includes(elementId);
  return false;
}

function addOwned(character, type, elementId) {
  if (type === "talent" && !character.talents.includes(elementId)) character.talents.push(elementId);
  if (type === "spell" && !character.spells.includes(elementId)) character.spells.push(elementId);
  if ((type === "weapon" || type === "item") && !character.inventory.includes(elementId)) character.inventory.push(elementId);
}

function equipLimit(className, type) {
  const limits = EQUIP_LIMITS[className] || EQUIP_LIMITS.fighter;
  if (type === "talent") return limits.talent;
  if (type === "spell") return limits.spell;
  if (type === "weapon") return limits.weapon;
  if (type === "item") return limits.item;
  return limits.potion;
}

function assignSlot(list, elementId, slot, limit) {
  const deduped = list.filter((x) => x !== elementId);
  if (typeof slot === "number") {
    const next = [...deduped];
    next[slot] = elementId;
    return next.filter(Boolean).slice(0, limit);
  }
  return [...deduped, elementId].slice(0, limit);
}

function removeFromEquipped(list, elementId, slot) {
  if (typeof slot === "number") {
    const next = [...list];
    next.splice(slot, 1);
    return next;
  }
  if (elementId) return list.filter((x) => x !== elementId);
  return [];
}

function progressionSnapshot(character) {
  return {
    characterId: character.id,
    className: character.className,
    customizationPoints: {
      current: character.currentCustomizationPoints,
      max: character.maxCustomizationPoints,
    },
    owned: {
      talents: character.talents,
      spells: character.spells,
      inventory: character.inventory,
    },
    equipped: {
      talents: character.equippedTalents,
      spells: character.equippedSpells,
      weapons: character.equippedWeapons,
      items: character.equippedItems,
      potion: character.equippedPotion,
    },
  };
}

function computeStatContext(character, catalog) {
  const base = {
    str: character.str,
    dex: character.dex,
    int: character.int,
    con: character.con,
    melee: character.melee,
    ranged: character.ranged,
    magic: character.magic,
    maxHP: 15 + character.con * 2,
  };

  const mods = {
    str: 0,
    dex: 0,
    int: 0,
    con: 0,
    melee: 0,
    ranged: 0,
    magic: 0,
    maxHP: 0,
  };

  const passiveTalentIds = [];
  const equippedIds = [
    ...character.equippedItems,
    ...character.equippedWeapons,
    ...character.equippedTalents,
    ...character.equippedSpells,
    ...(character.equippedPotion ? [character.equippedPotion] : []),
  ];

  const applyEffects = (input) => {
    if (!input || typeof input !== "object") return;
    for (const [k, v] of Object.entries(input)) {
      if (typeof v !== "number" || Number.isNaN(v)) continue;
      const key = String(k).toLowerCase();
      if (key === "str" || key === "strength") mods.str += v;
      else if (key === "dex" || key === "dexterity") mods.dex += v;
      else if (key === "int" || key === "intelligence") mods.int += v;
      else if (key === "con" || key === "constitution") mods.con += v;
      else if (key === "melee") mods.melee += v;
      else if (key === "ranged") mods.ranged += v;
      else if (key === "magic") mods.magic += v;
      else if (key === "hp" || key === "maxhp" || key === "max_hp") mods.maxHP += v;
    }
  };

  for (const talentId of character.talents) {
    const talent = getCatalogElement(catalog, "talent", talentId);
    if (!talent) continue;
    if (String(talent.raw?.type || "").toLowerCase() !== "passive") continue;
    passiveTalentIds.push(talentId);
    applyEffects(talent.raw?.effects);
  }

  for (const itemId of character.equippedItems) {
    const item = getCatalogElement(catalog, "item", itemId);
    if (!item) continue;
    applyEffects(item.raw?.effect);
    applyEffects(item.raw?.bonus);
  }

  for (const weaponId of character.equippedWeapons) {
    const weapon = getCatalogElement(catalog, "weapon", weaponId);
    if (!weapon) continue;
    applyEffects(weapon.raw?.effect);
    applyEffects(weapon.raw?.bonus);
  }

  mods.maxHP += mods.con * 2;

  return { base, mods, passiveTalentIds, equippedIds };
}

function parseStatName(raw) {
  const normalized = String(raw || "").toLowerCase().trim();
  const map = {
    str: "str",
    dex: "dex",
    int: "int",
    con: "con",
    melee: "melee",
    ranged: "ranged",
    magic: "magic",
    hp: "maxHP",
    maxhp: "maxHP",
    max_hp: "maxHP",
  };
  return map[normalized] || null;
}

function ensureParent(path) {
  const dir = dirname(path);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

function loadDbFromDisk() {
  if (!PERSIST || !existsSync(DB_FILE)) return defaultDb();
  try {
    const parsed = JSON.parse(readFileSync(DB_FILE, "utf8"));
    if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.characters) || !Array.isArray(parsed.friends)) {
      return defaultDb();
    }
    return parsed;
  } catch {
    return defaultDb();
  }
}

function persistDb(db) {
  if (!PERSIST) return;
  ensureParent(DB_FILE);
  writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

const catalog = loadCatalog();
const db = loadDbFromDisk();
const sessions = Object.create(null);

function issueSessionCookies(userId) {
  const access = createToken(userId, "access");
  const refresh = createToken(userId, "refresh");
  const csrf = sha(`${userId}:${Math.random()}`).slice(0, 48);
  sessions[access] = userId;

  return {
    access,
    refresh,
    csrf,
    headers: [
      setCookie(ACCESS_COOKIE, access, { maxAge: 86400 * 7 }),
      setCookie(REFRESH_COOKIE, refresh, { maxAge: 86400 * 7 }),
      setCookie(CSRF_COOKIE, csrf, { maxAge: 86400 * 7, httpOnly: false }),
    ],
  };
}

function clearSessionFromRequest(req) {
  const cookies = parseCookies(req);
  if (cookies[ACCESS_COOKIE]) delete sessions[cookies[ACCESS_COOKIE]];
}

function routeMatch(pathname, expr) {
  const m = pathname.match(expr);
  return m || null;
}

const server = createServer(async (req, res) => {
  const allowOrigin = process.env.MOCK_ALLOW_ORIGIN || `http://localhost:${process.env.FRONTEND_PORT || 5173}`;
  const corsHeaders = withCors(req, res, allowOrigin);
  if (!corsHeaders) return;

  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  try {
    if (pathname === "/api/health" && req.method === "GET") {
      sendJson(res, 200, { status: "ok", service: "mock-backend", timestamp: Date.now() }, corsHeaders);
      return;
    }

    if (pathname === "/api/auth/login" && req.method === "GET") {
      const primary = db.users[0];
      const session = issueSessionCookies(primary.id);
      res.writeHead(302, {
        ...corsHeaders,
        "Set-Cookie": session.headers,
        "Location": "/auth/success",
      });
      res.end();
      persistDb(db);
      return;
    }

    if (pathname === "/api/auth/login-local" && req.method === "POST") {
      const body = await readBody(req);
      const email = String(body.email || "").toLowerCase().trim();
      const password = String(body.password || "");
      const user = db.users.find((u) => u.email.toLowerCase() === email && u.password === password);

      if (!user) {
        sendJson(res, 401, { message: "Invalid email or password" }, corsHeaders);
        return;
      }

      user.lastSeenAt = nowIso();
      user.updatedAt = nowIso();

      const session = issueSessionCookies(user.id);
      sendJson(
        res,
        200,
        {
          accessToken: session.access,
          user: publicUser(user),
        },
        {
          ...corsHeaders,
          "Set-Cookie": session.headers,
        },
      );
      persistDb(db);
      return;
    }

    if (pathname === "/api/auth/me" && req.method === "GET") {
      const userId = extractUserIdFromRequest(req, sessions);
      const user = userId ? getUserById(db, userId) : null;
      if (!user) {
        sendJson(res, 401, { authenticated: false, user: null }, corsHeaders);
        return;
      }
      user.lastSeenAt = nowIso();
      sendJson(res, 200, { authenticated: true, user: publicUser(user) }, corsHeaders);
      persistDb(db);
      return;
    }

    if (pathname === "/api/auth/session" && req.method === "GET") {
      const userId = extractUserIdFromRequest(req, sessions);
      const user = userId ? getUserById(db, userId) : null;
      if (!user) {
        sendJson(res, 200, { authenticated: false, user: null }, corsHeaders);
        return;
      }
      sendJson(res, 200, { authenticated: true, user: publicUser(user) }, corsHeaders);
      return;
    }

    if (pathname === "/api/auth/csrf-token" && req.method === "GET") {
      const userId = extractUserIdFromRequest(req, sessions);
      if (!userId) {
        sendJson(res, 401, { message: "Unauthorized" }, corsHeaders);
        return;
      }
      const csrf = sha(`${userId}:${Math.random()}`).slice(0, 48);
      sendJson(
        res,
        200,
        { csrfToken: csrf },
        {
          ...corsHeaders,
          "Set-Cookie": setCookie(CSRF_COOKIE, csrf, { maxAge: 86400 * 7, httpOnly: false }),
        },
      );
      return;
    }

    if (pathname === "/api/auth/logout" && req.method === "POST") {
      clearSessionFromRequest(req);
      sendJson(
        res,
        200,
        { message: "Logged out successfully" },
        {
          ...corsHeaders,
          "Set-Cookie": [
            clearCookie(ACCESS_COOKIE),
            clearCookie(REFRESH_COOKIE),
            `${CSRF_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${COOKIE_SECURE ? "; Secure" : ""}`,
          ],
        },
      );
      return;
    }

    if (pathname === "/api/auth/verify" && req.method === "GET") {
      const userId = extractUserIdFromRequest(req, sessions);
      const user = userId ? getUserById(db, userId) : null;
      if (!user) {
        sendJson(res, 401, { valid: false }, corsHeaders);
        return;
      }
      sendJson(res, 200, { valid: true, payload: { sub: user.id, login: user.login, isStaff: false } }, corsHeaders);
      return;
    }

    if (pathname === "/api/auth/refresh-registration" && req.method === "POST") {
      const userId = extractUserIdFromRequest(req, sessions);
      const user = userId ? getUserById(db, userId) : null;
      if (!user) {
        sendJson(res, 401, { message: "Unauthorized" }, corsHeaders);
        return;
      }
      const session = issueSessionCookies(user.id);
      sendJson(
        res,
        200,
        { accessToken: session.access, user: publicUser(user) },
        { ...corsHeaders, "Set-Cookie": session.headers },
      );
      return;
    }

    if (pathname === "/api/users" && req.method === "GET") {
      sendJson(res, 200, db.users.map((u) => fullUserResponse(u)), corsHeaders);
      return;
    }

    const userByIdMatch = routeMatch(pathname, /^\/api\/users\/([0-9a-fA-F-]+)$/);
    if (userByIdMatch && req.method === "GET") {
      const user = getUserById(db, userByIdMatch[1]);
      if (!user) {
        sendJson(res, 404, { message: "User not found" }, corsHeaders);
        return;
      }
      sendJson(res, 200, fullUserResponse(user), corsHeaders);
      return;
    }

    const publicProfileMatch = routeMatch(pathname, /^\/api\/users\/([0-9a-fA-F-]+)\/public-profile$/);
    if (publicProfileMatch && req.method === "GET") {
      const user = getUserById(db, publicProfileMatch[1]);
      if (!user) {
        sendJson(res, 404, { message: "User not found" }, corsHeaders);
        return;
      }
      sendJson(res, 200, publicProfile(user), corsHeaders);
      return;
    }

    const heartbeatMatch = routeMatch(pathname, /^\/api\/users\/([0-9a-fA-F-]+)\/heartbeat$/);
    if (heartbeatMatch && req.method === "PATCH") {
      const user = getUserById(db, heartbeatMatch[1]);
      if (!user) {
        sendJson(res, 404, { message: "User not found" }, corsHeaders);
        return;
      }
      user.lastSeenAt = nowIso();
      user.updatedAt = nowIso();
      sendJson(res, 200, fullUserResponse(user), corsHeaders);
      persistDb(db);
      return;
    }

    const profilePatchMatch = routeMatch(pathname, /^\/api\/users\/([0-9a-fA-F-]+)\/profile$/);
    if (profilePatchMatch && req.method === "PATCH") {
      const user = getUserById(db, profilePatchMatch[1]);
      if (!user) {
        sendJson(res, 404, { message: "User not found" }, corsHeaders);
        return;
      }
      const body = await readBody(req);
      user.statusMessage = typeof body.statusMessage === "string" || body.statusMessage === null
        ? body.statusMessage
        : user.statusMessage;
      user.updatedAt = nowIso();
      sendJson(res, 200, fullUserResponse(user), corsHeaders);
      persistDb(db);
      return;
    }

    const privacyPatchMatch = routeMatch(pathname, /^\/api\/users\/([0-9a-fA-F-]+)\/privacy-settings$/);
    if (privacyPatchMatch && req.method === "PATCH") {
      const user = getUserById(db, privacyPatchMatch[1]);
      if (!user) {
        sendJson(res, 404, { message: "User not found" }, corsHeaders);
        return;
      }
      const body = await readBody(req);
      user.privacySettings = {
        ...user.privacySettings,
        ...(body && typeof body === "object" ? body : {}),
      };
      user.updatedAt = nowIso();
      sendJson(res, 200, fullUserResponse(user), corsHeaders);
      persistDb(db);
      return;
    }

    const avatarMatch = routeMatch(pathname, /^\/api\/users\/([0-9a-fA-F-]+)\/avatar$/);
    if (avatarMatch && req.method === "POST") {
      const user = getUserById(db, avatarMatch[1]);
      if (!user) {
        sendJson(res, 404, { message: "User not found" }, corsHeaders);
        return;
      }
      const body = await readBody(req);
      if (typeof body.avatar !== "string" || !body.avatar.trim()) {
        sendJson(res, 400, { message: "avatar is required" }, corsHeaders);
        return;
      }
      user.customAvatar = body.avatar;
      user.updatedAt = nowIso();
      sendJson(res, 200, fullUserResponse(user), corsHeaders);
      persistDb(db);
      return;
    }

    if (avatarMatch && req.method === "DELETE") {
      const user = getUserById(db, avatarMatch[1]);
      if (!user) {
        sendJson(res, 404, { message: "User not found" }, corsHeaders);
        return;
      }
      user.customAvatar = null;
      user.updatedAt = nowIso();
      sendJson(res, 200, fullUserResponse(user), corsHeaders);
      persistDb(db);
      return;
    }

    if (pathname === "/api/player/catalog" && req.method === "GET") {
      const type = url.searchParams.get("type");
      const className = normalizeClassName(url.searchParams.get("className"));
      const out = catalog.filter((it) => {
        if (type && it.type !== type) return false;
        if (url.searchParams.has("className") && it.className !== className) return false;
        return true;
      });
      sendJson(res, 200, out, corsHeaders);
      return;
    }

    if (pathname === "/api/player/classes/base-stats" && req.method === "GET") {
      const out = Object.entries(CLASS_DEFAULTS).map(([className, stats]) => ({
        className,
        stats: {
          str: stats.str,
          dex: stats.dex,
          int: stats.int,
          con: stats.con,
          melee: stats.melee,
          ranged: stats.ranged,
          magic: stats.magic,
        },
        maxHP: 15 + stats.con * 2,
        magicPoints: 10,
      }));
      sendJson(res, 200, out, corsHeaders);
      return;
    }

    const catalogOneMatch = routeMatch(pathname, /^\/api\/player\/catalog\/(talent|spell|weapon|item)\/([^/]+)$/);
    if (catalogOneMatch && req.method === "GET") {
      const [, type, elementId] = catalogOneMatch;
      const element = getCatalogElement(catalog, type, decodeURIComponent(elementId));
      if (!element) {
        sendJson(res, 404, { message: "Catalog element not found" }, corsHeaders);
        return;
      }
      sendJson(res, 200, element, corsHeaders);
      return;
    }

    const byUserCharsMatch = routeMatch(pathname, /^\/api\/player\/characters\/by-user\/([0-9a-fA-F-]+)$/);
    if (byUserCharsMatch && req.method === "GET") {
      const userId = byUserCharsMatch[1];
      sendJson(res, 200, db.characters.filter((c) => c.userId === userId), corsHeaders);
      return;
    }

    if (pathname === "/api/player/me/characters" && req.method === "GET") {
      const userId = extractUserIdFromRequest(req, sessions);
      if (!userId) {
        sendJson(res, 400, { message: "User identity is required: send x-user-id or Bearer JWT with sub" }, corsHeaders);
        return;
      }
      sendJson(res, 200, db.characters.filter((c) => c.userId === userId), corsHeaders);
      return;
    }

    if (pathname === "/api/player/me/characters" && req.method === "POST") {
      const userId = extractUserIdFromRequest(req, sessions);
      if (!userId) {
        sendJson(res, 400, { message: "User identity is required: send x-user-id or Bearer JWT with sub" }, corsHeaders);
        return;
      }
      const body = await readBody(req);
      const name = String(body.name || "").trim();
      const className = normalizeClassName(body.className || "fighter");
      const owner = getUserById(db, userId);
      if (!owner) {
        sendJson(res, 404, { message: "User not found" }, corsHeaders);
        return;
      }
      if (name.length < 2) {
        sendJson(res, 400, { message: "name must have at least 2 characters" }, corsHeaders);
        return;
      }

      const maxCustomizationPoints = Number(owner.customizationPoints ?? 20);
      const character = createCharacter({
        userId,
        name,
        className,
        maxCustomizationPoints: Number.isFinite(maxCustomizationPoints) ? maxCustomizationPoints : 20,
      });
      db.characters.push(character);
      persistDb(db);
      sendJson(res, 201, character, corsHeaders);
      return;
    }

    const myProgressMatch = routeMatch(pathname, /^\/api\/player\/me\/characters\/([0-9a-fA-F-]+)\/progression$/);
    if (myProgressMatch && req.method === "GET") {
      const userId = extractUserIdFromRequest(req, sessions);
      const character = db.characters.find((c) => c.id === myProgressMatch[1]);
      if (!character) {
        sendJson(res, 404, { message: "Character not found" }, corsHeaders);
        return;
      }
      if (!userId || character.userId !== userId) {
        sendJson(res, 403, { message: "Cannot access another user's character" }, corsHeaders);
        return;
      }
      sendJson(res, 200, progressionSnapshot(character), corsHeaders);
      return;
    }

    const myStatsMatch = routeMatch(pathname, /^\/api\/player\/me\/characters\/([0-9a-fA-F-]+)\/stats$/);
    if (myStatsMatch && req.method === "GET") {
      const userId = extractUserIdFromRequest(req, sessions);
      const character = db.characters.find((c) => c.id === myStatsMatch[1]);
      if (!character) {
        sendJson(res, 404, { message: "Character not found" }, corsHeaders);
        return;
      }
      if (!userId || character.userId !== userId) {
        sendJson(res, 403, { message: "Cannot access another user's character" }, corsHeaders);
        return;
      }

      const computed = computeStatContext(character, catalog);
      const tracked = ["str", "dex", "int", "con", "melee", "ranged", "magic", "maxHP"];
      const stats = {};
      const flat = {};
      for (const key of tracked) {
        const base = computed.base[key] || 0;
        const mods = computed.mods[key] || 0;
        const total = base + mods;
        stats[key] = { base, mods, total };
        flat[`${key}_base`] = base;
        flat[`${key}_mods`] = mods;
        flat[`${key}_total`] = total;
      }

      sendJson(res, 200, {
        characterId: character.id,
        className: character.className,
        stats,
        flat,
        sources: {
          passiveTalents: computed.passiveTalentIds,
          equipped: computed.equippedIds,
        },
      }, corsHeaders);
      return;
    }

    const myOneStatMatch = routeMatch(pathname, /^\/api\/player\/me\/characters\/([0-9a-fA-F-]+)\/stats\/([a-zA-Z_]+)$/);
    if (myOneStatMatch && req.method === "GET") {
      const userId = extractUserIdFromRequest(req, sessions);
      const character = db.characters.find((c) => c.id === myOneStatMatch[1]);
      if (!character) {
        sendJson(res, 404, { message: "Character not found" }, corsHeaders);
        return;
      }
      if (!userId || character.userId !== userId) {
        sendJson(res, 403, { message: "Cannot access another user's character" }, corsHeaders);
        return;
      }
      const stat = parseStatName(myOneStatMatch[2]);
      if (!stat) {
        sendJson(res, 400, { message: `Unsupported stat "${myOneStatMatch[2]}"` }, corsHeaders);
        return;
      }

      const computed = computeStatContext(character, catalog);
      const base = computed.base[stat] || 0;
      const mods = computed.mods[stat] || 0;
      const total = base + mods;

      sendJson(res, 200, {
        characterId: character.id,
        className: character.className,
        stat,
        base,
        mods,
        total,
        flat: {
          [`${stat}_base`]: base,
          [`${stat}_mods`]: mods,
          [`${stat}_total`]: total,
        },
        sources: {
          passiveTalents: computed.passiveTalentIds,
          equipped: computed.equippedIds,
        },
      }, corsHeaders);
      return;
    }

    const unlockMatch = routeMatch(pathname, /^\/api\/player\/me\/characters\/([0-9a-fA-F-]+)\/unlock$/);
    if (unlockMatch && req.method === "POST") {
      const userId = extractUserIdFromRequest(req, sessions);
      const character = db.characters.find((c) => c.id === unlockMatch[1]);
      if (!character) {
        sendJson(res, 404, { message: "Character not found" }, corsHeaders);
        return;
      }
      if (!userId || character.userId !== userId) {
        sendJson(res, 403, { message: "Cannot access another user's character" }, corsHeaders);
        return;
      }

      const body = await readBody(req);
      const type = String(body.type || "").toLowerCase();
      const elementId = String(body.elementId || "").trim();
      const element = getCatalogElement(catalog, type, elementId);

      if (!element) {
        sendJson(res, 404, { message: "Catalog element not found" }, corsHeaders);
        return;
      }
      if (!isCompatible(element, character.className)) {
        sendJson(res, 400, { message: `Element ${elementId} is not compatible with class ${character.className}` }, corsHeaders);
        return;
      }
      if (isOwned(character, type, elementId)) {
        sendJson(res, 409, { message: `Element ${elementId} is already owned` }, corsHeaders);
        return;
      }
      if (character.currentCustomizationPoints < element.cost) {
        sendJson(res, 409, { message: "Not enough customization points" }, corsHeaders);
        return;
      }

      character.currentCustomizationPoints -= element.cost;
      addOwned(character, type, elementId);
      character.updatedAt = nowIso();
      persistDb(db);
      sendJson(res, 200, progressionSnapshot(character), corsHeaders);
      return;
    }

    const equipMatch = routeMatch(pathname, /^\/api\/player\/me\/characters\/([0-9a-fA-F-]+)\/equip$/);
    if (equipMatch && req.method === "POST") {
      const userId = extractUserIdFromRequest(req, sessions);
      const character = db.characters.find((c) => c.id === equipMatch[1]);
      if (!character) {
        sendJson(res, 404, { message: "Character not found" }, corsHeaders);
        return;
      }
      if (!userId || character.userId !== userId) {
        sendJson(res, 403, { message: "Cannot access another user's character" }, corsHeaders);
        return;
      }

      const body = await readBody(req);
      const type = String(body.type || "").toLowerCase();
      const elementId = String(body.elementId || "").trim();
      const slot = typeof body.slot === "number" ? body.slot : undefined;
      const element = getCatalogElement(catalog, type, elementId);

      if (!element) {
        sendJson(res, 404, { message: "Catalog element not found" }, corsHeaders);
        return;
      }
      if (!isCompatible(element, character.className)) {
        sendJson(res, 400, { message: `Element ${elementId} is not compatible with class ${character.className}` }, corsHeaders);
        return;
      }
      if (!isOwned(character, type, elementId)) {
        sendJson(res, 400, { message: `Cannot equip non-owned element ${elementId}` }, corsHeaders);
        return;
      }

      if (type === "talent" && String(element.raw?.type || "").toLowerCase() === "passive") {
        sendJson(res, 400, { message: `Passive talent ${elementId} is always active and cannot be equipped` }, corsHeaders);
        return;
      }

      if (type === "item" && String(element.raw?.category || "") === "potion") {
        if (equipLimit(character.className, "potion") <= 0) {
          sendJson(res, 400, { message: `Class ${character.className} cannot equip potions` }, corsHeaders);
          return;
        }
        character.equippedPotion = elementId;
      } else {
        const limit = equipLimit(character.className, type);
        if (limit <= 0) {
          sendJson(res, 400, { message: `Class ${character.className} cannot equip ${type}s` }, corsHeaders);
          return;
        }
        if (typeof slot === "number" && slot >= limit) {
          sendJson(res, 400, { message: `Invalid slot ${slot} for ${type}` }, corsHeaders);
          return;
        }

        if (type === "talent") character.equippedTalents = assignSlot(character.equippedTalents, elementId, slot, limit);
        else if (type === "spell") character.equippedSpells = assignSlot(character.equippedSpells, elementId, slot, limit);
        else if (type === "weapon") character.equippedWeapons = assignSlot(character.equippedWeapons, elementId, slot, limit);
        else if (type === "item") character.equippedItems = assignSlot(character.equippedItems, elementId, slot, limit);
      }

      character.updatedAt = nowIso();
      persistDb(db);
      sendJson(res, 200, progressionSnapshot(character), corsHeaders);
      return;
    }

    const unequipMatch = routeMatch(pathname, /^\/api\/player\/me\/characters\/([0-9a-fA-F-]+)\/unequip$/);
    if (unequipMatch && req.method === "POST") {
      const userId = extractUserIdFromRequest(req, sessions);
      const character = db.characters.find((c) => c.id === unequipMatch[1]);
      if (!character) {
        sendJson(res, 404, { message: "Character not found" }, corsHeaders);
        return;
      }
      if (!userId || character.userId !== userId) {
        sendJson(res, 403, { message: "Cannot access another user's character" }, corsHeaders);
        return;
      }

      const body = await readBody(req);
      const type = String(body.type || "").toLowerCase();
      const elementId = typeof body.elementId === "string" ? body.elementId : undefined;
      const slot = typeof body.slot === "number" ? body.slot : undefined;

      if (type === "talent") character.equippedTalents = removeFromEquipped(character.equippedTalents, elementId, slot);
      else if (type === "spell") character.equippedSpells = removeFromEquipped(character.equippedSpells, elementId, slot);
      else if (type === "weapon") character.equippedWeapons = removeFromEquipped(character.equippedWeapons, elementId, slot);
      else if (type === "item") {
        if (elementId && character.equippedPotion === elementId) character.equippedPotion = null;
        character.equippedItems = removeFromEquipped(character.equippedItems, elementId, slot);
      }

      character.updatedAt = nowIso();
      persistDb(db);
      sendJson(res, 200, progressionSnapshot(character), corsHeaders);
      return;
    }

    // ── GET /api/player/me/characters/:id/name ────────────────────────────────
    const myNameMatch = routeMatch(pathname, /^\/api\/player\/me\/characters\/([0-9a-fA-F-]+)\/name$/);
    if (myNameMatch && req.method === "GET") {
      const userId = extractUserIdFromRequest(req, sessions);
      const character = db.characters.find((c) => c.id === myNameMatch[1]);
      if (!character) { sendJson(res, 404, { message: "Character not found" }, corsHeaders); return; }
      if (!userId || character.userId !== userId) { sendJson(res, 403, { message: "Cannot access another user's character" }, corsHeaders); return; }
      sendJson(res, 200, { characterId: character.id, name: character.name }, corsHeaders);
      return;
    }

    // ── GET /api/player/characters/by-user/:userId/class/:className ───────────
    const byUserClassMatch = routeMatch(pathname, /^\/api\/player\/characters\/by-user\/([0-9a-fA-F-]+)\/class\/([^/]+)$/);
    if (byUserClassMatch && req.method === "GET") {
      const [, userId, rawClass] = byUserClassMatch;
      const norm = normalizeClassName(rawClass);
      sendJson(res, 200, db.characters.filter((c) => c.userId === userId && (norm === "any" || c.className === norm)), corsHeaders);
      return;
    }

    // ── PATCH /api/player/characters/by-user/:userId/customization-points ─────
    const cpByUserMatch = routeMatch(pathname, /^\/api\/player\/characters\/by-user\/([0-9a-fA-F-]+)\/customization-points$/);
    if (cpByUserMatch && req.method === "PATCH") {
      const userId = cpByUserMatch[1];
      const body = await readBody(req);
      const points = Number(body.customizationPoints ?? body.points);
      if (!Number.isFinite(points)) { sendJson(res, 400, { message: "customizationPoints must be a number" }, corsHeaders); return; }
      const updated = db.characters.filter((c) => c.userId === userId);
      for (const c of updated) { c.maxCustomizationPoints = points; c.updatedAt = nowIso(); }
      const owner = getUserById(db, userId);
      if (owner) { owner.customizationPoints = points; owner.updatedAt = nowIso(); }
      persistDb(db);
      sendJson(res, 200, { updated: updated.length, customizationPoints: points }, corsHeaders);
      return;
    }

    // ── DELETE /api/player/by-user/:userId ────────────────────────────────────
    const deleteByUserMatch = routeMatch(pathname, /^\/api\/player\/by-user\/([0-9a-fA-F-]+)$/);
    if (deleteByUserMatch && req.method === "DELETE") {
      const userId = deleteByUserMatch[1];
      const before = db.characters.length;
      db.characters = db.characters.filter((c) => c.userId !== userId);
      persistDb(db);
      sendJson(res, 200, { deleted: before - db.characters.length }, corsHeaders);
      return;
    }

    // ── POST /api/player/characters (service — accepts x-user-id) ────────────
    if (pathname === "/api/player/characters" && req.method === "POST") {
      const body = await readBody(req);
      const userId = String(body.userId || req.headers["x-user-id"] || "").trim();
      const name = String(body.name || "").trim();
      const className = normalizeClassName(body.className || "fighter");
      const owner = getUserById(db, userId);
      if (!owner) { sendJson(res, 404, { message: "User not found" }, corsHeaders); return; }
      if (name.length < 2) { sendJson(res, 400, { message: "name must have at least 2 characters" }, corsHeaders); return; }
      const maxCP = Number(body.maxCustomizationPoints ?? owner.customizationPoints ?? 20);
      const character = createCharacter({ userId, name, className, maxCustomizationPoints: Number.isFinite(maxCP) ? maxCP : 20 });
      db.characters.push(character);
      persistDb(db);
      sendJson(res, 201, character, corsHeaders);
      return;
    }

    // ── GET /api/player/characters (all — service) ────────────────────────────
    if (pathname === "/api/player/characters" && req.method === "GET") {
      sendJson(res, 200, db.characters, corsHeaders);
      return;
    }

    // ── GET|PATCH|DELETE /api/player/characters/:id/progression ──────────────
    const charProgressMatch = routeMatch(pathname, /^\/api\/player\/characters\/([0-9a-fA-F-]+)\/progression$/);
    if (charProgressMatch && req.method === "GET") {
      const character = db.characters.find((c) => c.id === charProgressMatch[1]);
      if (!character) { sendJson(res, 404, { message: "Character not found" }, corsHeaders); return; }
      sendJson(res, 200, progressionSnapshot(character), corsHeaders);
      return;
    }

    // ── GET /api/player/characters/:id/stats/:stat ────────────────────────────
    const charOneStatMatch = routeMatch(pathname, /^\/api\/player\/characters\/([0-9a-fA-F-]+)\/stats\/([a-zA-Z_]+)$/);
    if (charOneStatMatch && req.method === "GET") {
      const character = db.characters.find((c) => c.id === charOneStatMatch[1]);
      if (!character) { sendJson(res, 404, { message: "Character not found" }, corsHeaders); return; }
      const stat = parseStatName(charOneStatMatch[2]);
      if (!stat) { sendJson(res, 400, { message: `Unsupported stat "${charOneStatMatch[2]}"` }, corsHeaders); return; }
      const computed = computeStatContext(character, catalog);
      const base = computed.base[stat] || 0;
      const mods = computed.mods[stat] || 0;
      sendJson(res, 200, { characterId: character.id, stat, base, mods, total: base + mods }, corsHeaders);
      return;
    }

    // ── GET /api/player/characters/:id/stats ──────────────────────────────────
    const charStatsMatch = routeMatch(pathname, /^\/api\/player\/characters\/([0-9a-fA-F-]+)\/stats$/);
    if (charStatsMatch && req.method === "GET") {
      const character = db.characters.find((c) => c.id === charStatsMatch[1]);
      if (!character) { sendJson(res, 404, { message: "Character not found" }, corsHeaders); return; }
      const computed = computeStatContext(character, catalog);
      const tracked = ["str", "dex", "int", "con", "melee", "ranged", "magic", "maxHP"];
      const stats = {};
      const flat = {};
      for (const key of tracked) {
        const base = computed.base[key] || 0;
        const mods = computed.mods[key] || 0;
        stats[key] = { base, mods, total: base + mods };
        flat[`${key}_base`] = base;
        flat[`${key}_mods`] = mods;
        flat[`${key}_total`] = base + mods;
      }
      sendJson(res, 200, { characterId: character.id, className: character.className, stats, flat, sources: { passiveTalents: computed.passiveTalentIds, equipped: computed.equippedIds } }, corsHeaders);
      return;
    }

    // ── POST /api/player/characters/:id/unlock ────────────────────────────────
    const svcUnlockMatch = routeMatch(pathname, /^\/api\/player\/characters\/([0-9a-fA-F-]+)\/unlock$/);
    if (svcUnlockMatch && req.method === "POST") {
      const character = db.characters.find((c) => c.id === svcUnlockMatch[1]);
      if (!character) { sendJson(res, 404, { message: "Character not found" }, corsHeaders); return; }
      const body = await readBody(req);
      const type = String(body.type || "").toLowerCase();
      const elementId = String(body.elementId || "").trim();
      const element = getCatalogElement(catalog, type, elementId);
      if (!element) { sendJson(res, 404, { message: "Catalog element not found" }, corsHeaders); return; }
      if (!isCompatible(element, character.className)) { sendJson(res, 400, { message: `Element not compatible with class ${character.className}` }, corsHeaders); return; }
      if (isOwned(character, type, elementId)) { sendJson(res, 409, { message: "Already owned" }, corsHeaders); return; }
      if (character.currentCustomizationPoints < element.cost) { sendJson(res, 409, { message: "Not enough customization points" }, corsHeaders); return; }
      character.currentCustomizationPoints -= element.cost;
      addOwned(character, type, elementId);
      character.updatedAt = nowIso();
      persistDb(db);
      sendJson(res, 200, progressionSnapshot(character), corsHeaders);
      return;
    }

    // ── POST /api/player/characters/:id/equip ─────────────────────────────────
    const svcEquipMatch = routeMatch(pathname, /^\/api\/player\/characters\/([0-9a-fA-F-]+)\/equip$/);
    if (svcEquipMatch && req.method === "POST") {
      const character = db.characters.find((c) => c.id === svcEquipMatch[1]);
      if (!character) { sendJson(res, 404, { message: "Character not found" }, corsHeaders); return; }
      const body = await readBody(req);
      const type = String(body.type || "").toLowerCase();
      const elementId = String(body.elementId || "").trim();
      const slot = typeof body.slot === "number" ? body.slot : undefined;
      const element = getCatalogElement(catalog, type, elementId);
      if (!element) { sendJson(res, 404, { message: "Catalog element not found" }, corsHeaders); return; }
      if (!isCompatible(element, character.className)) { sendJson(res, 400, { message: `Element not compatible with class ${character.className}` }, corsHeaders); return; }
      if (!isOwned(character, type, elementId)) { sendJson(res, 400, { message: "Cannot equip non-owned element" }, corsHeaders); return; }
      if (type === "item" && String(element.raw?.category || "") === "potion") {
        character.equippedPotion = elementId;
      } else {
        const limit = equipLimit(character.className, type);
        if (limit <= 0) { sendJson(res, 400, { message: `Class ${character.className} cannot equip ${type}s` }, corsHeaders); return; }
        if (type === "talent") character.equippedTalents = assignSlot(character.equippedTalents, elementId, slot, limit);
        else if (type === "spell") character.equippedSpells = assignSlot(character.equippedSpells, elementId, slot, limit);
        else if (type === "weapon") character.equippedWeapons = assignSlot(character.equippedWeapons, elementId, slot, limit);
        else if (type === "item") character.equippedItems = assignSlot(character.equippedItems, elementId, slot, limit);
      }
      character.updatedAt = nowIso();
      persistDb(db);
      sendJson(res, 200, progressionSnapshot(character), corsHeaders);
      return;
    }

    // ── POST /api/player/characters/:id/unequip ───────────────────────────────
    const svcUnequipMatch = routeMatch(pathname, /^\/api\/player\/characters\/([0-9a-fA-F-]+)\/unequip$/);
    if (svcUnequipMatch && req.method === "POST") {
      const character = db.characters.find((c) => c.id === svcUnequipMatch[1]);
      if (!character) { sendJson(res, 404, { message: "Character not found" }, corsHeaders); return; }
      const body = await readBody(req);
      const type = String(body.type || "").toLowerCase();
      const elementId = typeof body.elementId === "string" ? body.elementId : undefined;
      const slot = typeof body.slot === "number" ? body.slot : undefined;
      if (type === "talent") character.equippedTalents = removeFromEquipped(character.equippedTalents, elementId, slot);
      else if (type === "spell") character.equippedSpells = removeFromEquipped(character.equippedSpells, elementId, slot);
      else if (type === "weapon") character.equippedWeapons = removeFromEquipped(character.equippedWeapons, elementId, slot);
      else if (type === "item") {
        if (elementId && character.equippedPotion === elementId) character.equippedPotion = null;
        character.equippedItems = removeFromEquipped(character.equippedItems, elementId, slot);
      }
      character.updatedAt = nowIso();
      persistDb(db);
      sendJson(res, 200, progressionSnapshot(character), corsHeaders);
      return;
    }

    // ── GET|PATCH|DELETE /api/player/characters/:id ───────────────────────────
    const charByIdMatch = routeMatch(pathname, /^\/api\/player\/characters\/([0-9a-fA-F-]+)$/);
    if (charByIdMatch && req.method === "GET") {
      const character = db.characters.find((c) => c.id === charByIdMatch[1]);
      if (!character) { sendJson(res, 404, { message: "Character not found" }, corsHeaders); return; }
      sendJson(res, 200, character, corsHeaders);
      return;
    }
    if (charByIdMatch && req.method === "PATCH") {
      const character = db.characters.find((c) => c.id === charByIdMatch[1]);
      if (!character) { sendJson(res, 404, { message: "Character not found" }, corsHeaders); return; }
      const body = await readBody(req);
      const allowed = ["name", "str", "dex", "int", "con", "melee", "ranged", "magic", "currentHP", "magicPoints", "statusMessage"];
      for (const key of allowed) { if (key in body) character[key] = body[key]; }
      character.updatedAt = nowIso();
      persistDb(db);
      sendJson(res, 200, character, corsHeaders);
      return;
    }
    if (charByIdMatch && req.method === "DELETE") {
      const idx = db.characters.findIndex((c) => c.id === charByIdMatch[1]);
      if (idx < 0) { sendJson(res, 404, { message: "Character not found" }, corsHeaders); return; }
      db.characters.splice(idx, 1);
      persistDb(db);
      sendNoContent(res, corsHeaders);
      return;
    }

    const friendsUserMatch = routeMatch(pathname, /^\/api\/friends\/user\/([0-9a-fA-F-]+)$/);
    if (friendsUserMatch && req.method === "GET") {
      const userId = friendsUserMatch[1];
      const result = db.friends.filter((f) => f.status === "accepted" && (f.requesterId === userId || f.addresseeId === userId));
      sendJson(res, 200, result, corsHeaders);
      return;
    }

    const friendsPendingMatch = routeMatch(pathname, /^\/api\/friends\/user\/([0-9a-fA-F-]+)\/pending$/);
    if (friendsPendingMatch && req.method === "GET") {
      const userId = friendsPendingMatch[1];
      sendJson(res, 200, db.friends.filter((f) => f.status === "pending" && f.addresseeId === userId), corsHeaders);
      return;
    }

    const friendsSentMatch = routeMatch(pathname, /^\/api\/friends\/user\/([0-9a-fA-F-]+)\/sent$/);
    if (friendsSentMatch && req.method === "GET") {
      const userId = friendsSentMatch[1];
      sendJson(res, 200, db.friends.filter((f) => f.status === "pending" && f.requesterId === userId), corsHeaders);
      return;
    }

    if (pathname === "/api/friends/request" && req.method === "POST") {
      const body = await readBody(req);
      const requesterId = String(body.requesterId || "").trim();
      const addresseeId = String(body.addresseeId || "").trim();
      if (!requesterId || !addresseeId) {
        sendJson(res, 400, { message: "requesterId and addresseeId are required" }, corsHeaders);
        return;
      }

      const existing = db.friends.find(
        (f) =>
          (f.requesterId === requesterId && f.addresseeId === addresseeId) ||
          (f.requesterId === addresseeId && f.addresseeId === requesterId),
      );
      if (existing) {
        sendJson(res, 409, { message: "Friendship already exists" }, corsHeaders);
        return;
      }

      const ts = nowIso();
      const friendship = {
        id: randomUUID(),
        requesterId,
        addresseeId,
        status: "pending",
        createdAt: ts,
        updatedAt: ts,
      };
      db.friends.push(friendship);
      persistDb(db);
      sendJson(res, 201, friendship, corsHeaders);
      return;
    }

    const friendsAcceptMatch = routeMatch(pathname, /^\/api\/friends\/([0-9a-fA-F-]+)\/accept$/);
    if (friendsAcceptMatch && req.method === "PATCH") {
      const friendship = db.friends.find((f) => f.id === friendsAcceptMatch[1]);
      if (!friendship) {
        sendJson(res, 404, { message: "Friendship not found" }, corsHeaders);
        return;
      }
      friendship.status = "accepted";
      friendship.updatedAt = nowIso();
      persistDb(db);
      sendJson(res, 200, friendship, corsHeaders);
      return;
    }

    const friendsRejectMatch = routeMatch(pathname, /^\/api\/friends\/([0-9a-fA-F-]+)\/reject$/);
    if (friendsRejectMatch && req.method === "PATCH") {
      const friendship = db.friends.find((f) => f.id === friendsRejectMatch[1]);
      if (!friendship) {
        sendJson(res, 404, { message: "Friendship not found" }, corsHeaders);
        return;
      }
      friendship.status = "rejected";
      friendship.updatedAt = nowIso();
      persistDb(db);
      sendJson(res, 200, friendship, corsHeaders);
      return;
    }

    const friendsDeleteMatch = routeMatch(pathname, /^\/api\/friends\/([0-9a-fA-F-]+)$/);
    if (friendsDeleteMatch && req.method === "DELETE") {
      const idx = db.friends.findIndex((f) => f.id === friendsDeleteMatch[1]);
      if (idx < 0) {
        sendJson(res, 404, { message: "Friendship not found" }, corsHeaders);
        return;
      }
      db.friends.splice(idx, 1);
      persistDb(db);
      sendNoContent(res, corsHeaders);
      return;
    }

    sendJson(res, 404, {
      message: "Endpoint not implemented in mock backend",
      path: pathname,
      method: req.method,
    }, corsHeaders);
  } catch (err) {
    sendJson(res, 500, { message: "Mock backend internal error", error: String(err?.message || err) }, corsHeaders);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[mock-backend] listening on http://${HOST}:${PORT}`);
  console.log(`[mock-backend] users: ${db.users.map((u) => `${u.email} / ${u.password}`).join(" | ")}`);
  console.log(`[mock-backend] persistence: ${PERSIST ? DB_FILE : "disabled"}`);
});

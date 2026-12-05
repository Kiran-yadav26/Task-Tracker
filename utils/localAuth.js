const USERS_KEY = "task-tracker.users.v1";
const LOCAL_SESSION_KEY = "task-tracker.session.v1";

function readUsers() {
  try {
    return JSON.parse(window.localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function toBase64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

function fromBase64(value) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

async function hashPassword(password, salt) {
  const key = await window.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await window.crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" },
    key,
    256,
  );
  return toBase64(bits);
}

export async function registerLocalAccount({ name, email, password }) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const normalizedName = String(name || "").trim();

  if (!normalizedName || normalizedName.length > 60) {
    throw new Error("Please enter your name (up to 60 characters).");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("Please enter a valid email address.");
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    throw new Error("Password must be between 8 and 72 characters.");
  }

  const users = readUsers();
  if (users.some((user) => user.email === normalizedEmail)) {
    throw new Error("An account with this email already exists. Please sign in.");
  }

  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const passwordHash = await hashPassword(password, salt);
  const user = {
    id: window.crypto.randomUUID(),
    name: normalizedName,
    email: normalizedEmail,
    salt: toBase64(salt),
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  window.localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
  saveLocalSession(user, true);
  return { id: user.id, name: user.name, email: user.email };
}

export async function loginLocalAccount({ email, password, rememberMe = true }) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const user = readUsers().find((item) => item.email === normalizedEmail);
  if (!user || typeof password !== "string") {
    throw new Error("Incorrect email or password.");
  }

  const actualHash = await hashPassword(password, fromBase64(user.salt));
  if (actualHash !== user.passwordHash) {
    throw new Error("Incorrect email or password.");
  }

  saveLocalSession(user, rememberMe);
  return { id: user.id, name: user.name, email: user.email };
}

function saveLocalSession(user, rememberMe) {
  const session = JSON.stringify({
    id: user.id,
    name: user.name,
    email: user.email,
    signedInAt: new Date().toISOString(),
  });
  window.localStorage.removeItem(LOCAL_SESSION_KEY);
  window.sessionStorage.removeItem(LOCAL_SESSION_KEY);
  (rememberMe ? window.localStorage : window.sessionStorage).setItem(LOCAL_SESSION_KEY, session);
}

export function getLocalSession() {
  try {
    const raw = window.localStorage.getItem(LOCAL_SESSION_KEY)
      || window.sessionStorage.getItem(LOCAL_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function logoutLocalAccount() {
  window.localStorage.removeItem(LOCAL_SESSION_KEY);
  window.sessionStorage.removeItem(LOCAL_SESSION_KEY);
}

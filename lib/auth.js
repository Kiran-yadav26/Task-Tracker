import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import clientPromise from "./mongodb";

const COOKIE_NAME = "task_tracker_session";
const SESSION_DURATION = 60 * 60 * 24 * 30;

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function getUsersCollection() {
  const getClient = clientPromise;
  const client = await getClient();
  const db = client.db(process.env.MONGODB_DB || "task_tracker");
  const users = db.collection("users");
  await users.createIndex({ email: 1 }, { unique: true });
  return users;
}

export async function createSession(userId, rememberMe = true) {
  const token = await new SignJWT({ sub: userId.toString() })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(rememberMe ? "30d" : "12h")
    .sign(getSecret());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(rememberMe ? { maxAge: SESSION_DURATION } : {}),
  });
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret());
    const { ObjectId } = await import("mongodb");
    if (!payload.sub || !ObjectId.isValid(payload.sub)) return null;
    const users = await getUsersCollection();
    const user = await users.findOne(
      { _id: new ObjectId(payload.sub) },
      { projection: { passwordHash: 0 } }
    );
    if (!user) return null;
    return { id: user._id.toString(), name: user.name, email: user.email };
  } catch {
    return null;
  }
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

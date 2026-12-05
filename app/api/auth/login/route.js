import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getUsersCollection, createSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { email, password, rememberMe } = await request.json();
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(normalizedEmail) || typeof password !== "string" || !password) {
      return NextResponse.json({ error: "Enter a valid email address and password." }, { status: 400 });
    }

    const users = await getUsersCollection();
    const user = await users.findOne({ email: normalizedEmail });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
    }

    await createSession(user._id, Boolean(rememberMe));
    return NextResponse.json({ message: "Welcome back!" });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Unable to sign in right now. Check your database configuration." }, { status: 500 });
  }
}

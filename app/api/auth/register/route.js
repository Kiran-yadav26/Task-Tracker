import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getUsersCollection, createSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const normalizedName = String(name || "").trim();

    if (!normalizedName || normalizedName.length > 60) {
      return NextResponse.json({ error: "Please enter your name (up to 60 characters)." }, { status: 400 });
    }
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < 8 || password.length > 72) {
      return NextResponse.json({ error: "Password must be at least 8 characters long." }, { status: 400 });
    }

    const users = await getUsersCollection();
    const existing = await users.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists. Please sign in." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await users.insertOne({
      name: normalizedName,
      email: normalizedEmail,
      passwordHash,
      createdAt: new Date(),
    });

    await createSession(result.insertedId, true);
    return NextResponse.json({ message: "Account created successfully." }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Unable to create your account right now. Check your database configuration." }, { status: 500 });
  }
}

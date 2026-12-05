import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getAuthenticatedUser } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = await getDb();
    const tasks = await db.collection("tasks")
      .find({ userId: new ObjectId(user.id) })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      tasks: tasks.map(({ _id, userId, ...task }) => ({ ...task, id: _id.toString() })),
    });
  } catch (error) {
    console.error("Get tasks error:", error);
    return NextResponse.json({ error: "Unable to load tasks." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) return NextResponse.json({ error: "Task title is required." }, { status: 400 });

    const task = {
      userId: new ObjectId(user.id),
      title,
      description: String(body.description || "").trim(),
      priority: ["High", "Medium", "Low"].includes(body.priority) ? body.priority : "Medium",
      category: String(body.category || "General").trim() || "General",
      dueDate: String(body.dueDate || ""),
      completed: Boolean(body.completed),
      createdAt: new Date(),
    };

    const db = await getDb();
    const result = await db.collection("tasks").insertOne(task);
    return NextResponse.json({ task: { ...task, id: result.insertedId.toString(), createdAt: task.createdAt.toISOString() } }, { status: 201 });
  } catch (error) {
    console.error("Create task error:", error);
    return NextResponse.json({ error: "Unable to create task." }, { status: 500 });
  }
}

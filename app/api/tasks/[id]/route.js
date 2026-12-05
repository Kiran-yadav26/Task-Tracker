import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getAuthenticatedUser } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

export const runtime = "nodejs";

async function getOwnedTask(request, id) {
  const user = await getAuthenticatedUser(request);
  if (!user) return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (!ObjectId.isValid(id)) return { response: NextResponse.json({ error: "Task not found." }, { status: 404 }) };

  const db = await getDb();
  const filter = { _id: new ObjectId(id), userId: new ObjectId(user.id) };
  const task = await db.collection("tasks").findOne(filter);
  if (!task) return { response: NextResponse.json({ error: "Task not found." }, { status: 404 }) };
  return { db, filter, task };
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const owned = await getOwnedTask(request, id);
    if (owned.response) return owned.response;

    const body = await request.json();
    const updates = {};
    if (body.title !== undefined) {
      const title = String(body.title).trim();
      if (!title) return NextResponse.json({ error: "Task title cannot be empty." }, { status: 400 });
      updates.title = title;
    }
    if (body.description !== undefined) updates.description = String(body.description).trim();
    if (body.priority !== undefined && ["High", "Medium", "Low"].includes(body.priority)) updates.priority = body.priority;
    if (body.category !== undefined) updates.category = String(body.category).trim() || "General";
    if (body.dueDate !== undefined) updates.dueDate = String(body.dueDate || "");
    if (body.completed !== undefined) updates.completed = Boolean(body.completed);

    await owned.db.collection("tasks").updateOne(owned.filter, { $set: updates });
    const updated = await owned.db.collection("tasks").findOne(owned.filter);
    const { _id, userId, ...task } = updated;
    return NextResponse.json({ task: { ...task, id: _id.toString() } });
  } catch (error) {
    console.error("Update task error:", error);
    return NextResponse.json({ error: "Unable to update task." }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const owned = await getOwnedTask(request, id);
    if (owned.response) return owned.response;
    await owned.db.collection("tasks").deleteOne(owned.filter);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete task error:", error);
    return NextResponse.json({ error: "Unable to delete task." }, { status: 500 });
  }
}

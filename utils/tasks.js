"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
async function requestTasks(url, options) {
  const response = await fetch(url, { ...options, headers: { "Content-Type": "application/json", ...(options?.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Task request failed.");
  return data;
}
export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [ready, setReady] = useState(false);
  const refreshTasks = useCallback(async () => {
    try { const data = await requestTasks("/api/tasks"); setTasks(data.tasks || []); }
    catch (error) { if (error.message !== "Unauthorized") console.error(error); setTasks([]); }
    finally { setReady(true); }
  }, []);
  useEffect(() => { refreshTasks(); }, [refreshTasks]);
  const addTask = async (task) => {
    const data = await requestTasks("/api/tasks", { method: "POST", body: JSON.stringify(task) });
    setTasks((current) => [data.task, ...current]); return data.task;
  };
  const updateTask = async (id, updates) => {
    const data = await requestTasks(`/api/tasks/${id}`, { method: "PATCH", body: JSON.stringify(updates) });
    setTasks((current) => current.map((task) => task.id === id ? data.task : task)); return data.task;
  };
  const toggleTask = async (id) => { const task = tasks.find((item) => item.id === id); if (task) await updateTask(id, { completed: !task.completed }); };
  const deleteTask = async (id) => {
    await requestTasks(`/api/tasks/${id}`, { method: "DELETE" });
    setTasks((current) => current.filter((task) => task.id !== id));
  };
  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length;
    const pending = tasks.length - completed;
    const overdue = tasks.filter(isOverdue).length;
    const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
    return { total: tasks.length, completed, pending, overdue, progress };
  }, [tasks]);
  return { tasks, stats, ready, addTask, updateTask, toggleTask, deleteTask, refreshTasks };
}
export function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return new Date(`${task.dueDate}T00:00:00`) < today;
}
export function formatDate(value) {
  if (!value) return "No due date";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

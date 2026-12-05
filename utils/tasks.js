"use client";

import { useEffect, useMemo, useState } from "react";

const LEGACY_STORAGE_KEY = "task-tracker.tasks.v2";
const STORAGE_PREFIX = "task-tracker.tasks.v3.";

export const defaultTasks = [
  {
    id: "next-components",
    title: "Learn Next.js Components",
    description: "Practice reusable components, props, state, and event handling.",
    priority: "High",
    category: "Learning",
    dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "routing-assignment",
    title: "Complete Dynamic Routing",
    description: "Build individual task pages with /tasks/[id] and link every task card.",
    priority: "High",
    category: "Assignment",
    dueDate: new Date(Date.now() + 172800000).toISOString().slice(0, 10),
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "open-source",
    title: "Explore Open Source Repositories",
    description: "Find three repositories related to your domain and note what makes them useful.",
    priority: "Medium",
    category: "Research",
    dueDate: "",
    completed: true,
    createdAt: new Date().toISOString(),
  },
];

function getStorageKey() {
  if (typeof window === "undefined") return null;
  try {
    const session = JSON.parse(
      window.localStorage.getItem("task-tracker.session.v1")
      || window.sessionStorage.getItem("task-tracker.session.v1")
      || "null",
    );
    const email = session?.email?.toLowerCase();
    return email ? STORAGE_PREFIX + encodeURIComponent(email) : null;
  } catch {
    return null;
  }
}

function loadTasks() {
  if (typeof window === "undefined") return defaultTasks;

  try {
    const key = getStorageKey();
    if (!key) return [];
    const stored = window.localStorage.getItem(key);
    if (stored) return JSON.parse(stored);

    // Move old single-user tasks into the first local account that opens the app.
    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      window.localStorage.setItem(key, legacy);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      return JSON.parse(legacy);
    }
    return defaultTasks;
  } catch {
    return defaultTasks;
  }
}

function saveTasks(tasks) {
  const key = getStorageKey();
  if (key) window.localStorage.setItem(key, JSON.stringify(tasks));
}

function createTaskId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function useTasks() {
  const [tasks, setTasks] = useState(() => loadTasks());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setTasks(loadTasks());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready && typeof window !== "undefined") saveTasks(tasks);
  }, [tasks, ready]);

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length;
    const pending = tasks.length - completed;
    const overdue = tasks.filter((task) => isOverdue(task)).length;
    const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
    return { total: tasks.length, completed, pending, overdue, progress };
  }, [tasks]);

  const addTask = (task) => {
    const nextTask = {
      id: createTaskId(),
      title: task.title.trim(),
      description: task.description.trim(),
      priority: task.priority || "Medium",
      category: task.category?.trim() || "General",
      dueDate: task.dueDate || "",
      completed: Boolean(task.completed),
      createdAt: new Date().toISOString(),
    };
    setTasks((current) => [nextTask, ...current]);
    return nextTask;
  };

  const updateTask = (id, updates) => {
    setTasks((current) => current.map((task) => task.id === id ? {
      ...task,
      ...updates,
      title: updates.title?.trim() ?? task.title,
      description: updates.description?.trim() ?? task.description,
      category: updates.category?.trim() || task.category,
    } : task));
  };

  const toggleTask = (id) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task));
  };

  const deleteTask = (id) => setTasks((current) => current.filter((task) => task.id !== id));
  const replaceTasks = (incomingTasks) => setTasks(incomingTasks);

  return { tasks, stats, ready, addTask, updateTask, toggleTask, deleteTask, replaceTasks };
}

export function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${task.dueDate}T00:00:00`) < today;
}

export function formatDate(value) {
  if (!value) return "No due date";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

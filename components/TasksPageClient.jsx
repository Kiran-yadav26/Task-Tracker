"use client";

import { useMemo, useState } from "react";
import ConfirmDialog from "./ConfirmDialog";
import TaskFilters from "./TaskFilters";
import TaskForm from "./TaskForm";
import TaskList from "./TaskList";
import TaskStats from "./TaskStats";
import { isOverdue, useTasks } from "../utils/tasks";

export default function TasksPageClient() {
  const { tasks, stats, addTask, toggleTask, deleteTask, replaceTasks } = useTasks();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [backupMessage, setBackupMessage] = useState("");

  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks
      .filter((task) => {
        if (filter === "completed") return task.completed;
        if (filter === "pending") return !task.completed;
        if (filter === "today") return !task.completed && task.dueDate === todayKey;
        if (filter === "overdue") return isOverdue(task);
        return true;
      })
      .filter((task) => !query || [task.title, task.description, task.category].join(" ").toLowerCase().includes(query))
      .sort((a, b) => {
        if (sort === "priority") return priorityScore(b.priority) - priorityScore(a.priority);
        if (sort === "due") return dueScore(a.dueDate) - dueScore(b.dueDate);
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [filter, search, sort, tasks, todayKey]);

  const exportBackup = () => {
    const payload = { app: "Task Tracker", version: 1, exportedAt: new Date().toISOString(), tasks };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `task-tracker-backup-${todayKey}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupMessage("Backup downloaded. Keep this file safe.");
  };

  const importBackup = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = Array.isArray(parsed) ? parsed : parsed.tasks;
      if (!Array.isArray(incoming) || !incoming.every((task) => task && typeof task.title === "string" && task.title.trim())) {
        throw new Error("This file does not contain a valid task backup.");
      }
      const restored = incoming.map((task, index) => ({
        id: typeof task.id === "string" ? task.id : `restored-${Date.now()}-${index}`,
        title: task.title.trim(),
        description: typeof task.description === "string" ? task.description : "",
        priority: ["High", "Medium", "Low"].includes(task.priority) ? task.priority : "Medium",
        category: typeof task.category === "string" && task.category.trim() ? task.category : "General",
        dueDate: typeof task.dueDate === "string" ? task.dueDate : "",
        completed: Boolean(task.completed),
        createdAt: typeof task.createdAt === "string" ? task.createdAt : new Date().toISOString(),
      }));
      replaceTasks(restored);
      setBackupMessage(`Restored ${restored.length} tasks. Your previous task list was replaced.`);
    } catch (error) {
      setBackupMessage(error.message || "Unable to import this file.");
    } finally {
      event.target.value = "";
    }
  };

  const confirmDelete = () => {
    if (taskToDelete) {
      deleteTask(taskToDelete.id);
      setTaskToDelete(null);
    }
  };

  return (
    <main className="app-shell">
      <section className="section">
        <div className="section-header">
          <div>
            <p className="eyebrow">Your personal workspace</p>
            <h1>All tasks</h1>
            <p className="lead">Plan your day, keep an eye on deadlines, and track what you have finished. Your tasks are saved in this browser.</p>
          </div>
        </div>

        <div className="panel" style={{ marginBottom: 18 }}>
          <TaskStats stats={stats} />
          <div className="task-insights">
            <span><strong>{stats.overdue}</strong> overdue</span>
            <span><strong>{tasks.filter((task) => !task.completed && task.dueDate === todayKey).length}</strong> due today</span>
          </div>
        </div>

        <TaskForm onSubmit={addTask} submitLabel="+ Add Task" />

        <section className="backup-tools" aria-label="Task backup tools">
          <div>
            <h2>Keep your tasks safe</h2>
            <p className="muted">Export a backup before clearing browser data or moving to another device.</p>
          </div>
          <div className="backup-actions">
            <button className="button" type="button" onClick={exportBackup}>↓ Export backup</button>
            <label className="button" htmlFor="task-backup-file">↑ Import backup</label>
            <input id="task-backup-file" className="visually-hidden" type="file" accept="application/json,.json" onChange={importBackup} />
          </div>
          {backupMessage ? <p className="backup-message" role="status">{backupMessage}</p> : null}
        </section>

        <div className="toolbar" style={{ marginTop: 18 }}>
          <input className="input search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks by title, details, or category" aria-label="Search tasks" />
          <TaskFilters filter={filter} setFilter={setFilter} />
          <select className="select sort-select" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort tasks">
            <option value="newest">Newest</option>
            <option value="priority">Priority</option>
            <option value="due">Due date</option>
          </select>
        </div>

        <div className="filter-shortcuts" aria-label="Deadline filters">
          <button type="button" className={filter === "today" ? "shortcut active" : "shortcut"} onClick={() => setFilter(filter === "today" ? "all" : "today")}>Due today</button>
          <button type="button" className={filter === "overdue" ? "shortcut active" : "shortcut"} onClick={() => setFilter(filter === "overdue" ? "all" : "overdue")}>Overdue</button>
          <span className="muted results-count">Showing {visibleTasks.length} of {tasks.length} tasks</span>
        </div>

        <TaskList tasks={visibleTasks} onToggle={toggleTask} onDelete={setTaskToDelete} />
      </section>

      <ConfirmDialog task={taskToDelete} onCancel={() => setTaskToDelete(null)} onConfirm={confirmDelete} />
    </main>
  );
}

function priorityScore(priority) {
  return { High: 3, Medium: 2, Low: 1 }[priority] || 0;
}

function dueScore(dueDate) {
  return dueDate ? new Date(`${dueDate}T00:00:00`).getTime() : Number.MAX_SAFE_INTEGER;
}

"use client";

import Link from "next/link";
import TaskStats from "./TaskStats";
import TaskList from "./TaskList";
import ConfirmDialog from "./ConfirmDialog";
import { useTasks } from "../utils/tasks";
import { useState } from "react";

export default function DashboardClient() {
  const { tasks, stats, ready, toggleTask, deleteTask } = useTasks();
  const [taskToDelete, setTaskToDelete] = useState(null);

  const importantTasks = tasks
    .filter((task) => !task.completed)
    .sort((a, b) => priorityScore(b.priority) - priorityScore(a.priority))
    .slice(0, 4);

  const confirmDelete = () => {
    if (taskToDelete) {
      deleteTask(taskToDelete.id);
      setTaskToDelete(null);
    }
  };

  return (
    <main className="app-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Your personal workspace</p>
          <h1>Make time for what matters.</h1>
          <p className="lead">
            Keep your tasks in one simple place. Add what you need to do,
            choose what matters most, and celebrate each task you finish.
          </p>
          <div className="hero-actions">
            <Link className="button primary" href="/tasks">
              + Create or manage tasks
            </Link>
            <Link className="button" href="/about">
              How it works
            </Link>
          </div>
          <p className="privacy-note">Your tasks are saved in this browser. No account needed.</p>
        </div>

        <aside className="panel dashboard-summary">
          <div className="summary-heading">
            <div>
              <p className="eyebrow">Your progress</p>
              <h2>At a glance</h2>
            </div>
            <span className="summary-icon" aria-hidden="true">✓</span>
          </div>
          <TaskStats stats={stats} />
          <p className="muted progress-caption">
            {ready ? `${stats.progress}% complete — ${stats.pending} ${stats.pending === 1 ? "task" : "tasks"} left to go.` : "Loading your tasks..."}
          </p>
        </aside>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <p className="eyebrow">A good place to start</p>
            <h2>Your next priorities</h2>
            <p className="muted section-hint">Your highest-priority unfinished tasks appear here.</p>
          </div>
          <Link className="button" href="/tasks">
            View all tasks <span aria-hidden="true">→</span>
          </Link>
        </div>
        <TaskList tasks={importantTasks} onToggle={toggleTask} onDelete={setTaskToDelete} />
      </section>

      <ConfirmDialog
        task={taskToDelete}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={confirmDelete}
      />
    </main>
  );
}

function priorityScore(priority) {
  return { High: 3, Medium: 2, Low: 1 }[priority] || 0;
}

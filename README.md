# Task Tracker

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://kiranyadav190526-create.github.io/Task-Tracker/)
![Next.js](https://img.shields.io/badge/Next.js-App%20Router-black?logo=next.js)
![React](https://img.shields.io/badge/React-JavaScript-61DAFB?logo=react)
![Storage](https://img.shields.io/badge/Persistence-localStorage-orange)

A responsive task management web application built with **Next.js (App Router)** and **React**. Originally started as a single-page tracker, it has evolved into a multi-route application with a live dashboard, dynamic task detail pages, filtering, sorting, and automatic `localStorage` persistence.

**Live Demo:** [kiranyadav190526-create.github.io/Task-Tracker](https://kiranyadav190526-create.github.io/Task-Tracker/)

---

## Key Features

- **Dashboard Overview:** View task statistics at a glance alongside a priority queue.
- **Full CRUD Management:** Create, read, update, and delete tasks with a confirmation dialog before permanent removal.
- **Dynamic Task Details (`/tasks/[id]`):** Inspect and edit individual task fields, including title, description, priority, status, category, and due date.
- **Status Toggling:** Quickly switch tasks between **Pending** and **Completed** states.
- **Search, Filter & Sort:**
  - Filter tasks by **All**, **Pending**, or **Completed**.
  - Search across task titles, descriptions, and categories.
  - Sort by **Newest**, **Priority**, or **Due Date**.
- **Browser Persistence:** Automatically saves task state to `localStorage` so data survives page reloads and browser restarts.
- **Responsive Design:** Adapts cleanly across desktop and mobile viewports.

---

## Tech Stack

- **Framework:** Next.js (App Router)
- **UI Library:** React (JavaScript)
- **Styling:** CSS (`globals.css` & component styles)
- **State & Persistence:** React Hooks (`useState`, `useEffect`) + Browser `localStorage`

---

## Project Structure

```text
Task-Tracker/
├── app/
│   ├── about/page.js          # About page
│   ├── page.js                # Main dashboard entry
│   └── tasks/
│       ├── page.js            # All tasks view
│       └── [id]/page.js       # Dynamic task detail & edit view
├── components/
│   ├── ConfirmDialog.jsx      # Delete confirmation modal/dialog
│   ├── DashboardClient.jsx    # Client dashboard state & priority queue
│   ├── Navbar.jsx             # Navigation bar
│   ├── TaskCard.jsx           # Individual task card
│   ├── TaskDetailClient.jsx   # Client logic for single task view/edit
│   ├── TaskFilters.jsx        # Search, filter, and sort controls
│   ├── TaskForm.jsx           # Create / edit task form
│   ├── TaskList.jsx           # Task collection renderer
│   └── TaskStats.jsx          # Summary metrics display
├── utils/
│   └── tasks.js               # Task helpers & localStorage utilities
├── FilterButtons.js
├── Header.js
├── TaskCard.js
├── TaskForm.js
├── TaskList.js
├── TaskStats.js
├── globals.css
├── next.config.mjs
└── package.json

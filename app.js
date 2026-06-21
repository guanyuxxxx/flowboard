const STORAGE_KEY = "flowboard.tasks.v1";
const THEME_KEY = "flowboard.theme.v1";

const columns = [
  { id: "backlog", title: "Backlog" },
  { id: "todo", title: "To Do" },
  { id: "doing", title: "Doing" },
  { id: "done", title: "Done" },
];

const starterTasks = [
  {
    id: crypto.randomUUID(),
    column: "backlog",
    title: "Collect product requirements",
    description: "Clarify the core workflow and confirm what should be in the first release.",
    priority: "High",
    due: getOffsetDate(1),
    owner: "Mia",
    createdAt: Date.now(),
  },
  {
    id: crypto.randomUUID(),
    column: "todo",
    title: "Create reusable task cards",
    description: "Cards need priority, due date, owner, edit controls, and drag support.",
    priority: "Medium",
    due: getOffsetDate(4),
    owner: "Noah",
    createdAt: Date.now() + 1,
  },
  {
    id: crypto.randomUUID(),
    column: "doing",
    title: "Wire drag and drop states",
    description: "Move cards between columns and keep board data saved locally.",
    priority: "High",
    due: getOffsetDate(2),
    owner: "Ava",
    createdAt: Date.now() + 2,
  },
  {
    id: crypto.randomUUID(),
    column: "done",
    title: "Choose visual direction",
    description: "Use a calm workspace UI with clear contrast and compact task density.",
    priority: "Low",
    due: getOffsetDate(-1),
    owner: "Leo",
    createdAt: Date.now() + 3,
  },
];

let tasks = loadTasks();
let activeTaskId = null;

const board = document.querySelector("#board");
const searchInput = document.querySelector("#searchInput");
const dialog = document.querySelector("#taskDialog");
const taskForm = document.querySelector("#taskForm");
const deleteTaskButton = document.querySelector("#deleteTaskButton");
const themeToggle = document.querySelector("#themeToggle");

const fields = {
  id: document.querySelector("#taskId"),
  column: document.querySelector("#taskColumn"),
  title: document.querySelector("#taskTitle"),
  description: document.querySelector("#taskDescription"),
  priority: document.querySelector("#taskPriority"),
  due: document.querySelector("#taskDue"),
  owner: document.querySelector("#taskOwner"),
};

applySavedTheme();
renderBoard();

searchInput.addEventListener("input", renderBoard);
themeToggle.addEventListener("click", toggleTheme);

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (event.submitter?.value === "cancel") {
    dialog.close();
    return;
  }
  saveTaskFromForm();
});

deleteTaskButton.addEventListener("click", () => {
  if (!activeTaskId) return;
  tasks = tasks.filter((task) => task.id !== activeTaskId);
  persist();
  dialog.close();
  renderBoard();
});

function renderBoard() {
  const query = searchInput.value.trim().toLowerCase();
  board.innerHTML = "";

  columns.forEach((column) => {
    const columnTasks = tasks
      .filter((task) => task.column === column.id)
      .filter((task) => matchesSearch(task, query))
      .sort((a, b) => a.createdAt - b.createdAt);

    const columnElement = document.createElement("section");
    columnElement.className = "column";
    columnElement.innerHTML = `
      <div class="column-header">
        <div class="column-title">
          <h2>${column.title}</h2>
          <span class="count-pill">${columnTasks.length}</span>
        </div>
        <button class="icon-button add-task" type="button" aria-label="Add task to ${column.title}" title="Add task">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
      <div class="task-list" data-column="${column.id}"></div>
    `;

    columnElement.querySelector(".add-task").addEventListener("click", () => openTaskDialog({ column: column.id }));
    const list = columnElement.querySelector(".task-list");
    wireDropZone(list);

    if (columnTasks.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = query ? "No matching tasks" : "Drop a task here";
      list.append(empty);
    } else {
      columnTasks.forEach((task) => list.append(createTaskCard(task)));
    }

    board.append(columnElement);
  });

  updateSummary();
}

function createTaskCard(task) {
  const card = document.createElement("article");
  card.className = "task-card";
  card.draggable = true;
  card.dataset.taskId = task.id;
  card.innerHTML = `
    <div class="task-meta">
      <span class="badge priority-${task.priority.toLowerCase()}">${task.priority}</span>
      ${task.due ? `<span class="due-date ${isOverdue(task) ? "overdue" : ""}">${formatDate(task.due)}</span>` : ""}
    </div>
    <div>
      <h3>${escapeHtml(task.title)}</h3>
      ${task.description ? `<p>${escapeHtml(task.description)}</p>` : ""}
    </div>
    <div class="card-footer">
      ${task.owner ? `<span class="owner">${escapeHtml(task.owner)}</span>` : ""}
    </div>
  `;

  card.addEventListener("click", () => openTaskDialog(task));
  card.addEventListener("dragstart", (event) => {
    card.classList.add("dragging");
    event.dataTransfer.setData("text/plain", task.id);
    event.dataTransfer.effectAllowed = "move";
  });
  card.addEventListener("dragend", () => card.classList.remove("dragging"));

  return card;
}

function wireDropZone(list) {
  list.addEventListener("dragover", (event) => {
    event.preventDefault();
    list.classList.add("drag-over");
  });
  list.addEventListener("dragleave", () => list.classList.remove("drag-over"));
  list.addEventListener("drop", (event) => {
    event.preventDefault();
    list.classList.remove("drag-over");
    const taskId = event.dataTransfer.getData("text/plain");
    const nextColumn = list.dataset.column;
    tasks = tasks.map((task) => (task.id === taskId ? { ...task, column: nextColumn } : task));
    persist();
    renderBoard();
  });
}

function openTaskDialog(task) {
  activeTaskId = task.id ?? null;
  document.querySelector("#dialogTitle").textContent = activeTaskId ? "Edit task" : "Add task";
  deleteTaskButton.hidden = !activeTaskId;

  fields.id.value = task.id ?? "";
  fields.column.value = task.column;
  fields.title.value = task.title ?? "";
  fields.description.value = task.description ?? "";
  fields.priority.value = task.priority ?? "Medium";
  fields.due.value = task.due ?? "";
  fields.owner.value = task.owner ?? "";

  dialog.showModal();
  fields.title.focus();
}

function saveTaskFromForm() {
  const taskData = {
    id: fields.id.value || crypto.randomUUID(),
    column: fields.column.value,
    title: fields.title.value.trim(),
    description: fields.description.value.trim(),
    priority: fields.priority.value,
    due: fields.due.value,
    owner: fields.owner.value.trim(),
    createdAt: activeTaskId ? tasks.find((task) => task.id === activeTaskId)?.createdAt : Date.now(),
  };

  if (activeTaskId) {
    tasks = tasks.map((task) => (task.id === activeTaskId ? taskData : task));
  } else {
    tasks = [...tasks, taskData];
  }

  persist();
  dialog.close();
  renderBoard();
}

function updateSummary() {
  document.querySelector("#totalCount").textContent = tasks.length;
  document.querySelector("#progressCount").textContent = tasks.filter((task) => task.column === "doing").length;
  document.querySelector("#doneCount").textContent = tasks.filter((task) => task.column === "done").length;
  document.querySelector("#overdueCount").textContent = tasks.filter(isOverdue).length;
}

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return starterTasks;

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : starterTasks;
  } catch {
    return starterTasks;
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function matchesSearch(task, query) {
  if (!query) return true;
  return [task.title, task.description, task.priority, task.owner].some((value) =>
    String(value || "").toLowerCase().includes(query),
  );
}

function isOverdue(task) {
  if (!task.due || task.column === "done") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${task.due}T00:00:00`) < today;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${value}T00:00:00`));
}

function getOffsetDate(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[character],
  );
}

function applySavedTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "dark") {
    document.documentElement.dataset.theme = "dark";
  }
}

function toggleTheme() {
  const isDark = document.documentElement.dataset.theme === "dark";
  document.documentElement.dataset.theme = isDark ? "" : "dark";
  localStorage.setItem(THEME_KEY, isDark ? "light" : "dark");
}

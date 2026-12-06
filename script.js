
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const searchInput = document.getElementById("searchInput");

let currentFilter = "all";
let editingTaskId = null;

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("tasks"));
    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch {
    tasks = [];
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function updateStats() {
    totalTasks.textContent = tasks.length;
    pendingTasks.textContent = tasks.filter(task => !task.completed).length;
    completedTasks.textContent = tasks.filter(task => task.completed).length;
}

function renderTasks() {
    taskList.innerHTML = "";
    const searchTerm = searchInput.value.trim().toLowerCase();

    const filteredTasks = tasks.filter(task => {
    const matchesFilter =
        currentFilter === "all" ||
        (currentFilter === "pending" && !task.completed) ||
        (currentFilter === "completed" && task.completed);

    const matchesSearch = task.text.toLowerCase().includes(searchTerm);

    return matchesFilter && matchesSearch;
});

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<p class="empty-message">No tasks found.</p>';
    }

    filteredTasks.forEach(task => {
        const taskItem = document.createElement("div");
        taskItem.className = "task-item";

        if (editingTaskId === task.id) {
            taskItem.innerHTML = `
                <div class="task-left edit-form">
                    <input
                        type="text"
                        class="edit-input"
                        value="${escapeHTML(task.text)}"
                        maxlength="150"
                        aria-label="Edit task"
                    >
                    <button class="save-btn" data-id="${task.id}">Save</button>
                    <button class="cancel-btn" data-id="${task.id}">Cancel</button>
                </div>
            `;
        } else {
            taskItem.innerHTML = `
                <div class="task-left">
                    <input
                        type="checkbox"
                        class="task-checkbox"
                        data-id="${task.id}"
                        ${task.completed ? "checked" : ""}
                        aria-label="Mark task completed"
                    >
                    <span class="${task.completed ? "completed" : ""}">
                        ${escapeHTML(task.text)}
                    </span>
                </div>

                <div class="task-actions">
                    <button class="edit-btn" data-id="${task.id}">Edit</button>
                    <button class="delete-btn" data-id="${task.id}">Delete</button>
                </div>
            `;
        }

        taskList.appendChild(taskItem);
    });

    updateStats();
}

function addTask() {
    const text = taskInput.value.trim();

    if (!text) {
        alert("Please enter a task.");
        return;
    }

    tasks.push({
        id: Date.now().toString(),
        text,
        completed: false
    });

    taskInput.value = "";
    currentFilter = "all";

    saveTasks();
    renderTasks();
    updateActiveFilter();
}

function updateActiveFilter() {
    document.querySelectorAll(".sidebar nav a[data-filter]").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.filter === currentFilter
        );
    });
}

function toggleTask(id, completed) {
    tasks = tasks.map(task =>
        task.id === id ? { ...task, completed } : task
    );

    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    if (editingTaskId === id) {
        editingTaskId = null;
    }

    saveTasks();
    renderTasks();
}

function editTask(id) {
    editingTaskId = id;
    renderTasks();

    const editInput = taskList.querySelector(".edit-input");
    if (editInput) {
        editInput.focus();
        editInput.select();
    }
}

function saveEditedTask(id) {
    const editInput = taskList.querySelector(".edit-input");
    const updatedText = editInput.value.trim();

    if (!updatedText) {
        alert("Task cannot be empty.");
        editInput.focus();
        return;
    }

    tasks = tasks.map(task =>
        task.id === id ? { ...task, text: updatedText } : task
    );

    editingTaskId = null;
    saveTasks();
    renderTasks();
}

function cancelEdit() {
    editingTaskId = null;
    renderTasks();
}

addTaskBtn.addEventListener("click", addTask);

searchInput.addEventListener("input", renderTasks);

taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") addTask();
});

document.querySelectorAll(".sidebar nav a[data-filter]").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        currentFilter = link.dataset.filter;
        updateActiveFilter();
        renderTasks();
    });
});

taskList.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;

    const id = button.dataset.id;

    if (button.classList.contains("edit-btn")) editTask(id);
    if (button.classList.contains("delete-btn")) deleteTask(id);
    if (button.classList.contains("save-btn")) saveEditedTask(id);
    if (button.classList.contains("cancel-btn")) cancelEdit();
});

taskList.addEventListener("change", event => {
    if (event.target.classList.contains("task-checkbox")) {
        toggleTask(event.target.dataset.id, event.target.checked);
    }
});

taskList.addEventListener("keydown", event => {
    if (event.target.classList.contains("edit-input")) {
        if (event.key === "Enter") {
            const button = taskList.querySelector(".save-btn");
            if (button) saveEditedTask(button.dataset.id);
        }

        if (event.key === "Escape") cancelEdit();
    }
});

updateActiveFilter();
renderTasks();

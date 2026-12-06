
// Get HTML elements
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

// Current sidebar filter
let currentFilter = "all";

// Load tasks from localStorage
let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("tasks")) || [];
} catch (error) {
    tasks = [];
}

// Save tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Update dashboard statistics
function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;
}

// Render tasks with filters
function renderTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    if (filteredTasks.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";

        message.textContent = tasks.length === 0
            ? "No tasks yet. Add your first task!"
            : "No tasks found in this filter.";

        taskList.appendChild(message);
    }

    filteredTasks.forEach(task => {
        const taskItem = document.createElement("div");
        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        // Left section
        const taskLeft = document.createElement("div");
        taskLeft.className = "task-left";

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        // Task text
        const taskText = document.createElement("span");
        taskText.textContent = task.text;

        if (task.completed) {
            taskText.classList.add("completed");
        }

        taskLeft.append(checkbox, taskText);

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            deleteTask(task.id);
        });

        taskItem.append(taskLeft, deleteBtn);
        taskList.appendChild(taskItem);
    });

    updateStatistics();
}

// Add a new task
function addTask() {
    const taskText = taskInput.value.trim();

    if (!taskText) {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    // Show new task in All Tasks
    currentFilter = "all";
    updateActiveFilter();

    renderTasks();

    taskInput.value = "";
    taskInput.focus();
}

// Mark task as completed or pending
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}

// Delete a task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

// Update active sidebar item
function updateActiveFilter() {
    document.querySelectorAll(".sidebar nav a").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.filter === currentFilter
        );
    });
}

// Sidebar filters
document.querySelectorAll(".sidebar nav a").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();

        currentFilter = link.dataset.filter || "all";

        updateActiveFilter();
        renderTasks();
    });
});

// Add task button
addTaskBtn.addEventListener("click", addTask);

// Enter key
taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addTask();
    }
});

// Initial display
updateActiveFilter();
renderTasks();

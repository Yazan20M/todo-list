
let taskInput = document.getElementById("taskInput");
let addBtn = document.getElementById("addBtn");
let taskList = document.getElementById("taskList");
let emptyMsg = document.getElementById("emptyMsg");
let emptyText = document.getElementById("emptyText");
let tasksCount = document.getElementById("tasksCount");
let clearCompletedBtn = document.getElementById("clearCompleted");
let filterBtns = document.querySelectorAll(".filter-btn");

let tasks = [];
let currentFilter = "all";

// Load saved tasks

try {
    let savedTasks = JSON.parse(localStorage.getItem("tasks"));

    if (Array.isArray(savedTasks)) {
        tasks = savedTasks;
    }
} catch (error) {
    tasks = [];
}

let nextId = Date.now();

for (let i = 0; i < tasks.length; i++) {
    nextId = Math.max(nextId, tasks[i].id + 1);
}

// Save tasks

function saveTasks() {
    try {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    } catch (error) {
        console.log("Unable to save tasks");
    }
}

// Add task

function addTask() {
    let text = taskInput.value.trim();

    if (text === "") {
        taskInput.focus();
        return;
    }

    tasks.push({
        id: nextId++,
        text: text,
        completed: false
    });

    taskInput.value = "";
    taskInput.focus();

    if (currentFilter === "completed") {
        changeFilter("all");
    }

    saveTasks();
    renderTasks();
}

// Complete task

function toggleTask(id) {
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].id === id) {
            tasks[i].completed = !tasks[i].completed;
            break;
        }
    }

    saveTasks();
    renderTasks();
}

// Delete task

function deleteTask(id) {
    tasks = tasks.filter(function (task) {
        return task.id !== id;
    });

    saveTasks();
    renderTasks();
}

// Display tasks

function renderTasks() {
    taskList.innerHTML = "";

    let filtered = tasks.filter(function (task) {
        if (currentFilter === "active") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    if (filtered.length === 0) {
        emptyMsg.style.display = "block";

        if (tasks.length === 0) {
            emptyText.textContent = "No tasks yet. Add one above!";
        } else if (currentFilter === "active") {
            emptyText.textContent = "No active tasks!";
        } else {
            emptyText.textContent = "No completed tasks yet!";
        }

    } else {
        emptyMsg.style.display = "none";
    }

    for (let i = 0; i < filtered.length; i++) {
        let task = filtered[i];

        let li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        let leftDiv = document.createElement("div");
        leftDiv.className = "task-left";

        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Complete " + task.text);

        checkbox.addEventListener("change", function () {
            toggleTask(task.id);
        });

        let span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.text;

        leftDiv.appendChild(checkbox);
        leftDiv.appendChild(span);

        let delBtn = document.createElement("button");
        delBtn.className = "delete-btn";
        delBtn.textContent = "Delete";

        delBtn.addEventListener("click", function () {
            deleteTask(task.id);
        });

        li.appendChild(leftDiv);
        li.appendChild(delBtn);

        taskList.appendChild(li);
    }

    let remaining = tasks.filter(function (task) {
        return !task.completed;
    }).length;

    tasksCount.textContent = remaining +
        (remaining === 1 ? " task remaining" : " tasks remaining");
}

// Change filter

function changeFilter(filter) {
    currentFilter = filter;

    for (let i = 0; i < filterBtns.length; i++) {
        let selected = filterBtns[i].getAttribute("data-filter") === filter;

        filterBtns[i].classList.toggle("active", selected);
        filterBtns[i].setAttribute("aria-pressed", selected);
    }

    renderTasks();
}

// Events

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        addTask();
    }
});

clearCompletedBtn.addEventListener("click", function () {
    tasks = tasks.filter(function (task) {
        return !task.completed;
    });

    saveTasks();
    renderTasks();
});

for (let i = 0; i < filterBtns.length; i++) {
    filterBtns[i].addEventListener("click", function () {
        changeFilter(this.getAttribute("data-filter"));
    });
}

changeFilter("all");

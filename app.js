
// ========================================
// TASKFLOW - INTERACTIVE TO-DO APPLICATION
// ========================================

// 1. DOM ELEMENTS
const form = document.getElementById("form");
const input = document.getElementById("text");
const list = document.getElementById("list");
const count = document.getElementById("count");

const totalCount = document.getElementById("total-count");
const completedCount = document.getElementById("completed-count");

const emptyState = document.getElementById("empty-state");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");

// 2. APPLICATION STATE
let tasks = [];
let currentFilter = "all";

// 3. LOAD TASKS FROM LOCAL STORAGE
function load() {
    try {
        const savedTasks = JSON.parse(localStorage.getItem("tasks"));

        if (!Array.isArray(savedTasks)) {
            return [];
        }

        return savedTasks.filter(task =>
            task &&
            typeof task.id === "number" &&
            typeof task.text === "string" &&
            typeof task.done === "boolean"
        );

    } catch (error) {
        console.error("Unable to load tasks:", error);
        return [];
    }
}

// 4. SAVE TASKS TO LOCAL STORAGE
function save() {
    try {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    } catch (error) {
        console.error("Unable to save tasks:", error);
        alert("Your tasks could not be saved in this browser.");
    }
}

// 5. RENDER TASKS
function render() {

    list.innerHTML = "";

    const filteredTasks = tasks.filter(task => {

        if (currentFilter === "active") {
            return !task.done;
        }

        if (currentFilter === "done") {
            return task.done;
        }

        return true;
    });

    filteredTasks.forEach(task => {

        const li = document.createElement("li");

        li.className = task.done
            ? "task-item done"
            : "task-item";

        li.dataset.id = task.id;

        // Checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = task.done;
        checkbox.dataset.action = "toggle";
        checkbox.setAttribute(
            "aria-label",
            "Mark task as completed"
        );

        // Task text - textContent prevents HTML injection
        const label = document.createElement("span");

        label.className = "task-text";
        label.textContent = task.text;

        // Delete button
        const deleteBtn = document.createElement("button");

        deleteBtn.type = "button";
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.dataset.action = "delete";

        li.append(checkbox, label, deleteBtn);

        list.append(li);
    });

    // Update statistics
    const remaining = tasks.filter(task => !task.done).length;

    const completed = tasks.filter(task => task.done).length;

    count.textContent = remaining;
    totalCount.textContent = tasks.length;
    completedCount.textContent = completed;

    // Empty state
    emptyState.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    // Clear completed button
    clearCompletedBtn.disabled = completed === 0;

    clearCompletedBtn.style.opacity =
        completed === 0 ? "0.4" : "1";
}

// 6. ADD NEW TASK
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskText = input.value.trim();

    // Reject empty tasks
    if (!taskText) {
        input.focus();
        return;
    }

    // Create new task object
    const newTask = {
        id: Date.now() + Math.random(),
        text: taskText,
        done: false
    };

    tasks.push(newTask);

    input.value = "";

    save();
    render();

    input.focus();
});

// 7. COMPLETE AND DELETE TASKS
// Event delegation: one listener for the entire list
list.addEventListener("click", function(event) {

    const action = event.target.dataset.action;

    if (!action) {
        return;
    }

    const taskItem = event.target.closest("li");

    if (!taskItem) {
        return;
    }

    const id = Number(taskItem.dataset.id);

    if (action === "delete") {

        tasks = tasks.filter(task => task.id !== id);

    }

    if (action === "toggle") {

        tasks.forEach(task => {

            if (task.id === id) {
                task.done = !task.done;
            }

        });

    }

    save();
    render();
});

// Checkbox change event
list.addEventListener("change", function(event) {

    if (event.target.dataset.action !== "toggle") {
        return;
    }

    const taskItem = event.target.closest("li");

    if (!taskItem) {
        return;
    }

    const id = Number(taskItem.dataset.id);

    tasks.forEach(task => {

        if (task.id === id) {
            task.done = event.target.checked;
        }

    });

    save();
    render();
});

// 8. FILTER TASKS
filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        render();
    });

});

// 9. CLEAR COMPLETED TASKS
clearCompletedBtn.addEventListener("click", function() {

    tasks = tasks.filter(task => !task.done);

    save();
    render();

});

// 10. INITIALIZE APPLICATION
tasks = load();

render();

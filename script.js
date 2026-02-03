// DOM Elements
const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const tasksList = document.getElementById('tasks-list');
const emptyState = document.getElementById('empty-state');
const totalTasksEl = document.getElementById('total-tasks');
const activeTasksEl = document.getElementById('active-tasks');
const completedTasksEl = document.getElementById('completed-tasks');
const filterButtons = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed');
const quickActionButtons = document.querySelectorAll('.quick-btn');

// Task data and state
let tasks = [];
let currentFilter = 'all';

// Load tasks from localStorage
function loadTasks() {
    const savedTasks = localStorage.getItem('todo-tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
    renderTasks();
    updateStats();
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('todo-tasks', JSON.stringify(tasks));
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Initialize
loadTasks();
console.log('Todo List initialized!');
// Create a new task object
function createTask(text, priority = 'low') {
    return {
        id: generateId(),
        text: text,
        completed: false,
        priority: priority,
        createdAt: new Date().toISOString(),
        dueDate: null
    };
}

// Add new task
function addTask(text, priority = 'low') {
    if (!text.trim()) {
        alert('Please enter a task!');
        return;
    }
    
    const newTask = createTask(text, priority);
    tasks.unshift(newTask); // Add to beginning
    saveTasks();
    renderTasks();
    updateStats();
    taskInput.value = '';
    taskInput.focus();
}

// Render all tasks
function renderTasks() {
    // Clear current tasks
    tasksList.innerHTML = '';
    
    // Filter tasks based on current filter
    let filteredTasks = tasks;
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }
    
    // Show/hide empty state
    if (filteredTasks.length === 0) {
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';
    }
    
    // Create task elements
    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        tasksList.appendChild(taskElement);
    });
}

// Create HTML element for a task
function createTaskElement(task) {
    // Clone template
    const template = document.querySelector('.task-item.template');
    const taskElement = template.cloneNode(true);
    taskElement.classList.remove('template');
    taskElement.style.display = 'flex';
    taskElement.dataset.id = task.id;
    
    // Set task content
    const taskText = taskElement.querySelector('.task-text');
    taskText.value = task.text;
    
    // Set checkbox state
    const checkbox = taskElement.querySelector('.task-checkbox');
    checkbox.checked = task.completed;
    
    // Set priority
    const priorityElement = taskElement.querySelector('.task-priority');
    priorityElement.textContent = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
    priorityElement.className = `task-priority ${task.priority}`;
    
    // Set date
    const dateElement = taskElement.querySelector('.task-date');
    const date = new Date(task.createdAt);
    dateElement.textContent = date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
    });
    
    // Add completed class if needed
    if (task.completed) {
        taskElement.classList.add('completed');
        taskText.classList.add('completed');
    }
    
    // Add event listeners
    addTaskEventListeners(taskElement, task);
    
    return taskElement;
}
// Add event listeners to a task element
function addTaskEventListeners(taskElement, task) {
    const checkbox = taskElement.querySelector('.task-checkbox');
    const editBtn = taskElement.querySelector('.edit-btn');
    const deleteBtn = taskElement.querySelector('.delete-btn');
    const taskText = taskElement.querySelector('.task-text');
    
    // Toggle completion
    checkbox.addEventListener('change', () => {
        toggleTaskCompletion(task.id);
    });
    
    // Edit task
    editBtn.addEventListener('click', () => {
        if (taskText.hasAttribute('readonly')) {
            taskText.removeAttribute('readonly');
            taskText.focus();
            taskText.select();
            editBtn.innerHTML = '<i class="fas fa-save"></i>';
        } else {
            updateTaskText(task.id, taskText.value);
            taskText.setAttribute('readonly', true);
            editBtn.innerHTML = '<i class="fas fa-edit"></i>';
        }
    });
    
    // Save on Enter, cancel on Escape
    taskText.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            updateTaskText(task.id, taskText.value);
            taskText.setAttribute('readonly', true);
            editBtn.innerHTML = '<i class="fas fa-edit"></i>';
            taskText.blur();
        } else if (e.key === 'Escape') {
            taskText.value = task.text;
            taskText.setAttribute('readonly', true);
            editBtn.innerHTML = '<i class="fas fa-edit"></i>';
            taskText.blur();
        }
    });
    
    // Delete task
    deleteBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this task?')) {
            deleteTask(task.id);
        }
    });
}

// Task actions
function toggleTaskCompletion(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

function updateTaskText(taskId, newText) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1 && newText.trim()) {
        tasks[taskIndex].text = newText.trim();
        saveTasks();
    }
}

function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
    updateStats();
}
// Update statistics
function updateStats() {
    const total = tasks.length;
    const active = tasks.filter(task => !task.completed).length;
    const completed = tasks.filter(task => task.completed).length;
    
    totalTasksEl.textContent = total;
    activeTasksEl.textContent = active;
    completedTasksEl.textContent = completed;
}

// Filter tasks
function setFilter(filter) {
    currentFilter = filter;
    
    // Update active filter button
    filterButtons.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderTasks();
}

// Clear completed tasks
function clearCompletedTasks() {
    if (!confirm('Are you sure you want to clear all completed tasks?')) return;
    
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
    updateStats();
}

// Add quick task with template
function addQuickTask(template) {
    let text = '';
    let priority = 'low';
    
    switch(template) {
        case 'high':
            text = 'Important task!';
            priority = 'high';
            break;
        case 'today':
            text = 'Due today';
            priority = 'medium';
            break;
        case 'shopping':
            text = 'Buy groceries';
            priority = 'low';
            break;
    }
    
    addTask(text, priority);
}
// Event Listeners Setup
function setupEventListeners() {
    // Add task on button click
    addBtn.addEventListener('click', () => {
        addTask(taskInput.value);
    });
    
    // Add task on Enter key
    taskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            addTask(taskInput.value);
        }
    });
    
    // Filter buttons
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            setFilter(btn.dataset.filter);
        });
    });
    
    // Clear completed button
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
    
    // Quick action buttons
    quickActionButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            addQuickTask(btn.dataset.priority);
        });
    });
}

// Initialize with sample data if empty
function initializeWithSampleData() {
    if (tasks.length === 0) {
        const sampleTasks = [
            createTask('Complete portfolio website', 'high'),
            createTask('Learn JavaScript arrays', 'medium'),
            createTask('Buy groceries', 'low'),
            createTask('Call mom', 'medium'),
            createTask('Finish todo list app', 'high')
        ];
        
        tasks = sampleTasks;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Initialize the app
setupEventListeners();
initializeWithSampleData();
// Drag and drop functionality
function setupDragAndDrop() {
    let draggedTask = null;
    
    tasksList.addEventListener('dragstart', (e) => {
        if (e.target.classList.contains('task-item')) {
            draggedTask = e.target;
            e.target.classList.add('dragging');
        }
    });
    
    tasksList.addEventListener('dragend', (e) => {
        if (draggedTask) {
            draggedTask.classList.remove('dragging');
            draggedTask = null;
        }
    });
    
    tasksList.addEventListener('dragover', (e) => {
        e.preventDefault();
        const afterElement = getDragAfterElement(tasksList, e.clientY);
        const draggable = document.querySelector('.dragging');
        
        if (afterElement == null) {
            tasksList.appendChild(draggable);
        } else {
            tasksList.insertBefore(draggable, afterElement);
        }
    });
    
    // Update order in tasks array
    tasksList.addEventListener('dragend', () => {
        const taskElements = Array.from(tasksList.querySelectorAll('.task-item:not(.template)'));
        const newOrder = taskElements.map(el => el.dataset.id);
        
        // Reorder tasks array
        tasks.sort((a, b) => {
            return newOrder.indexOf(a.id) - newOrder.indexOf(b.id);
        });
        
        saveTasks();
    });
}

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.task-item:not(.dragging):not(.template)')];
    
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// Make tasks draggable
function makeTasksDraggable() {
    const taskItems = tasksList.querySelectorAll('.task-item:not(.template)');
    taskItems.forEach(item => {
        item.setAttribute('draggable', 'true');
        const dragBtn = item.querySelector('.drag-btn');
        dragBtn.addEventListener('mousedown', () => {
            item.draggable = true;
        });
        dragBtn.addEventListener('mouseup', () => {
            item.draggable = false;
        });
    });
}

// Update renderTasks to make tasks draggable
const originalRenderTasks = renderTasks;
renderTasks = function() {
    originalRenderTasks();
    makeTasksDraggable();
};

// Initialize drag and drop
setupDragAndDrop();
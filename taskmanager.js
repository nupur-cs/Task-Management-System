const fs = require('fs');
const readline = require('readline');

// File where tasks will be saved, file name will be different for each user
let FILE = '';

// Create input interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// -------- INPUT FUNCTION --------
function ask(question, callback) {
  rl.question(question, function(answer) {
    callback(answer);
  });
}

// -------- LOAD & SAVE --------
function loadTasks() {
  if (fs.existsSync(FILE)) {
    return JSON.parse(fs.readFileSync(FILE));
  }
  return [];
}

function saveTasks(tasks) {
  fs.writeFileSync(FILE, JSON.stringify(tasks, null, 2));
}

let currentUser = '';
let tasks = [];

// -------- USER LOGIN --------
function loginUser() {
  ask('Enter username: ', function(name) {
    currentUser = name;
    FILE = name + '_tasks.json';
    tasks = loadTasks();
    console.log(`
Welcome ${name}!`);
    showMenu();
  });
}

// -------- MENU --------
function showMenu() {
  console.log('\n--- TASK MANAGEMENT SYSTEM ---');
  console.log('1. Add Task');
  console.log('2. View Tasks');
  console.log('3. Edit Task');
  console.log('4. Delete Task');
  console.log('5. Mark Task Completed / Pending');
  console.log('6. Sort Tasks');
  console.log('7. Exit');

  ask('Choose option: ', handleMenu);
}

// -------- MENU HANDLER --------
function handleMenu(choice) {
  if (choice === '1') addTask();
  else if (choice === '2') viewTasks();
  else if (choice === '3') editTask();
  else if (choice === '4') deleteTask();
  else if (choice === '5') markTask();
  else if (choice === '6') sortTasks();
  else if (choice === '7') exitProgram();
  else {
    console.log('Invalid option');
    showMenu();
  }
}

// -------- DATE VALIDATOR FUNCTION --------

function isValidDate(date) {
  const parts = date.split('-');

  if (parts.length !== 3) return false;

  const year = parts[0];
  const month = parts[1];
  const day = parts[2];

  if (year.length !== 4 || month.length !== 2 || day.length !== 2) {
    return false;
  }

  return true;
}


// -------- ADD TASK --------
function addTask() {

  // -------- TITLE --------
  ask('Title: ', function(title) {

    if (title.trim() === '') {
      console.log('Title cannot be empty');
      addTask(); // ask again
      return;
    }

    // -------- DESCRIPTION --------
    ask('Description: ', function(description) {

      // -------- PRIORITY --------
      function askPriority() {
        ask('Priority (low/medium/high or blank): ', function(priority) {

          if (priority === '') {
            priority = 'medium';
          }

          if (
            priority !== 'low' &&
            priority !== 'medium' &&
            priority !== 'high'
          ) {
            console.log('Invalid priority');
            askPriority(); // ask again
            return;
          }

          // -------- DUE DATE --------
          function askDueDate() {
            ask('Due Date (YYYY-MM-DD or blank): ', function(dueDate) {

              if (dueDate !== '' && !isValidDate(dueDate)) {
                console.log('Invalid date format');
                askDueDate(); // ask again
                return;
              }

              // -------- CREATE TASK --------
              const task = {
                id: tasks.length + 1,
                title: title,
                description: description,
                priority: priority,
                dueDate: dueDate || null,
                completed: false,
                createdAt: new Date().toISOString()
              };

              tasks.push(task);
              saveTasks(tasks);
              console.log('Task added successfully');
              showMenu();
            });
          }

          askDueDate();
        });
      }

      askPriority();
    });
  });
}


// -------- VIEW TASKS --------
function viewTasks() {
  if (tasks.length === 0) {
    console.log('No tasks found');
  } else {
    for (let i = 0; i < tasks.length; i++) {
      const t = tasks[i];
      console.log(`\nID: ${t.id}`);
      console.log(`Title: ${t.title}`);
      console.log(`Description: ${t.description}`);
      console.log(`Priority: ${t.priority}`);
      console.log(`Due Date: ${t.dueDate}`);
      console.log(`Status: ${t.completed ? 'Completed' : 'Pending'}`);
      console.log(`Created At: ${t.createdAt}`);
    }
  }
  showMenu();
}

// -------- EDIT TASK --------
function editTask() {
  ask('Enter task ID: ', function(id) {
    const task = tasks.find(t => t.id == id);

    if (!task) {
      console.log('Task not found');
      showMenu();
      return;
    }

    ask('New title (blank = no change): ', function(title) {
      ask('New description (blank = no change): ', function(desc) {
        ask('New priority (blank = no change): ', function(priority) {
          ask('New due date (blank = no change): ', function(due) {

            if (title) task.title = title;
            if (desc) task.description = desc;
            if (priority) task.priority = priority;
            if (due) task.dueDate = due;

            saveTasks(tasks);
            console.log('Task updated');
            showMenu();
          });
        });
      });
    });
  });
}

// -------- DELETE TASK --------
function deleteTask() {
  ask('Enter task ID: ', function(id) {
    tasks = tasks.filter(t => t.id != id);
    saveTasks(tasks);
    console.log('Task deleted');
    showMenu();
  });
}

// -------- MARK COMPLETE / PENDING --------
function markTask() {
  ask('Enter task ID: ', function(id) {
    const task = tasks.find(t => t.id == id);

    if (!task) {
      console.log('Task not found');
    } else {
      task.completed = !task.completed;
      saveTasks(tasks);
      console.log('Task status updated');
    }
    showMenu();
  });
}

// -------- SORT TASKS --------
function sortTasks() {
  console.log('\n1. By Priority');
  console.log('2. By Completion Status');
  console.log('3. By Creation Date');

  ask('Choose sort option: ', function(choice) {
    if (choice === '1') {
      const order = { low: 1, medium: 2, high: 3 };
      tasks.sort((a, b) => order[b.priority] - order[a.priority]);
    }
    else if (choice === '2') {
      tasks.sort((a, b) => a.completed - b.completed);
    }
    else if (choice === '3') {
      tasks.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }

    saveTasks(tasks);
    console.log('Tasks sorted');
    showMenu();
  });
}

// -------- EXIT --------
function exitProgram() {
  console.log('Thank you for using our Task Management System!');
  rl.close();
}

// -------- START --------
loginUser();

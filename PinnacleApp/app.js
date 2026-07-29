// ------------------------------
// Pinnacle Fitness App
// ------------------------------

const STEP_GOAL = 10000;

let fitness = JSON.parse(localStorage.getItem("fitnessData")) || {
    steps: 0,
    water: 0,
    workouts: [],
    streak: 0,
    badge: "Beginner",
    history: [0, 0, 0, 0, 0, 0, 0],
    lastDate: ""
};

// DOM Elements
const stepsEl = document.getElementById("steps");
const caloriesEl = document.getElementById("calories");
const distanceEl = document.getElementById("distance");
const waterEl = document.getElementById("water");
const progressBar = document.getElementById("progressBar");
const goalText = document.getElementById("goalText");
const workoutList = document.getElementById("workoutList");
const streakEl = document.getElementById("streak");
const badgeEl = document.getElementById("badge");
const canvas = document.getElementById("weeklyChart");
const ctx = canvas.getContext("2d");

// Buttons
const addStepsBtn = document.getElementById("addSteps");
const drinkWaterBtn = document.getElementById("drinkWater");
const addWorkoutBtn = document.getElementById("addWorkoutBtn");
const resetBtn = document.getElementById("reset");

// ------------------------------
// Save Data
// ------------------------------

function saveData() {
    localStorage.setItem("fitnessData", JSON.stringify(fitness));
}

// ------------------------------
// Badge System
// ------------------------------

function updateBadge() {

    if (fitness.steps >= 50000) {
        fitness.badge = "🏆 Champion";
    }
    else if (fitness.steps >= 30000) {
        fitness.badge = "🥇 Gold";
    }
    else if (fitness.steps >= 15000) {
        fitness.badge = "🥈 Silver";
    }
    else if (fitness.steps >= 5000) {
        fitness.badge = "🥉 Bronze";
    }
    else {
        fitness.badge = "Beginner";
    }

}

// ------------------------------
// Update UI
// ------------------------------

function updateUI() {

    let calories = (fitness.steps * 0.04).toFixed(0);
    let distance = (fitness.steps * 0.0008).toFixed(2);

    stepsEl.textContent = fitness.steps;

    caloriesEl.textContent =
        calories + " kcal";

    distanceEl.textContent =
        distance + " km";

    waterEl.textContent =
        (fitness.water / 1000).toFixed(2) + " L";

    let percent =
        Math.min((fitness.steps / STEP_GOAL) * 100, 100);

    progressBar.style.width =
        percent + "%";

    goalText.textContent =
        fitness.steps + " / " + STEP_GOAL + " Steps";

    streakEl.textContent =
        fitness.streak + " Days";

    badgeEl.textContent =
        fitness.badge;

    workoutList.innerHTML = "";

    fitness.workouts.forEach(workout => {

        const li = document.createElement("li");

        li.textContent = workout;

        workoutList.appendChild(li);

    });

    drawChart();

    saveData();

}

// ------------------------------
// Weekly Chart
// ------------------------------

function drawChart() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const data = fitness.history;

    const labels = ["M", "T", "W", "T", "F", "S", "S"];

    const max = Math.max(...data, 1000);

    const barWidth = 30;

    const gap = 18;

    data.forEach((value, index) => {

        let x = 25 + (barWidth + gap) * index;

        let h = (value / max) * 130;

        ctx.fillStyle = "#7c3aed";

        ctx.fillRect(
            x,
            160 - h,
            barWidth,
            h
        );

        ctx.fillStyle = "white";

        ctx.fillText(
            labels[index],
            x + 8,
            180
        );

    });

}

// ------------------------------
// Daily Streak
// ------------------------------

function checkDate() {

    const today = new Date().toLocaleDateString();

    if (fitness.lastDate === "") {

        fitness.lastDate = today;

        fitness.streak = 1;

    }

    else if (fitness.lastDate !== today) {

        fitness.lastDate = today;

        fitness.streak++;

        fitness.history.shift();

        fitness.history.push(fitness.steps);

        fitness.steps = 0;

        fitness.water = 0;

    }

}

checkDate();

updateBadge();

updateUI();
// ------------------------------
// Add Steps
// ------------------------------

addStepsBtn.addEventListener("click", () => {

    fitness.steps += 500;

    updateBadge();

    updateUI();

});

// ------------------------------
// Drink Water
// ------------------------------

drinkWaterBtn.addEventListener("click", () => {

    fitness.water += 250;

    updateUI();

});

// ------------------------------
// Add Workout
// ------------------------------

addWorkoutBtn.addEventListener("click", () => {

    const input = document.getElementById("workoutInput");

    const workout = input.value.trim();

    if (workout === "") {

        alert("Please enter a workout.");

        return;

    }

    fitness.workouts.push(workout);

    input.value = "";

    updateUI();

});

// ------------------------------
// Reset Progress
// ------------------------------

resetBtn.addEventListener("click", () => {

    if (confirm("Reset all progress?")) {

        fitness = {

            steps: 0,
            water: 0,
            workouts: [],
            streak: 1,
            badge: "Beginner",
            history: [0, 0, 0, 0, 0, 0, 0],
            lastDate: new Date().toLocaleDateString()

        };

        updateUI();

    }

});

// ------------------------------
// Keyboard Shortcut
// Press Enter to add workout
// ------------------------------

document
    .getElementById("workoutInput")
    .addEventListener("keypress", function (e) {

        if (e.key === "Enter") {

            addWorkoutBtn.click();

        }

    });

// ------------------------------
// Notifications
// ------------------------------

if ("Notification" in window) {

    Notification.requestPermission();

}

function notifyGoal() {

    if (
        fitness.steps >= STEP_GOAL &&
        Notification.permission === "granted"
    ) {

        new Notification("🎉 Goal Completed!", {

            body: "Congratulations! You reached 10,000 steps today."

        });

    }

}

const originalUpdate = updateUI;

updateUI = function () {

    originalUpdate();

    notifyGoal();

};

// Refresh UI with notification support
updateUI();

// ------------------------------
// Register Service Worker
// ------------------------------

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker
            .register("sw.js")
            .then(() => {

                console.log("Service Worker Registered");

            })
            .catch(err => {

                console.log(err);

            });

    });

}

// ------------------------------
// Install Prompt
// ------------------------------

let deferredPrompt;

window.addEventListener("beforeinstallprompt", (e) => {

    e.preventDefault();

    deferredPrompt = e;

    console.log("App can be installed.");

});

// ------------------------------
// Console Welcome
// ------------------------------

console.log("Pinnacle Fitness Loaded Successfully!");
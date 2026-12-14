const ACTIVITIES_KEY = "codealpha_fitness_activities_v1";
const GOALS_KEY = "codealpha_fitness_goals_v1";

const DEFAULT_GOALS = {
  steps: 10000,
  calories: 500,
  minutes: 45
};

const EXERCISE_ICONS = {
  Running: "🏃",
  Walking: "🚶",
  Cycling: "🚴",
  "Strength Training": "🏋️",
  Yoga: "🧘",
  HIIT: "⚡",
  Swimming: "🏊"
};

function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateOffsetISO(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return toISODate(d);
}

function createSampleActivities() {
  return [
    { id: "act-1", type: "Running", duration: 30, calories: 310, steps: 4200, date: getDateOffsetISO(0) },
    { id: "act-2", type: "Walking", duration: 25, calories: 120, steps: 3200, date: getDateOffsetISO(0) },
    { id: "act-3", type: "Strength Training", duration: 40, calories: 280, steps: 1400, date: getDateOffsetISO(1) },
    { id: "act-4", type: "Cycling", duration: 45, calories: 390, steps: 1800, date: getDateOffsetISO(2) },
    { id: "act-5", type: "Yoga", duration: 35, calories: 140, steps: 900, date: getDateOffsetISO(3) },
    { id: "act-6", type: "Running", duration: 35, calories: 360, steps: 5100, date: getDateOffsetISO(4) },
    { id: "act-7", type: "HIIT", duration: 25, calories: 290, steps: 2400, date: getDateOffsetISO(5) },
    { id: "act-8", type: "Walking", duration: 50, calories: 210, steps: 6400, date: getDateOffsetISO(6) }
  ];
}

const state = {
  activities: [],
  goals: { ...DEFAULT_GOALS },
  chartMetric: "calories"
};

const els = {
  todayLabel: document.getElementById("todayLabel"),
  stepsValue: document.getElementById("stepsValue"),
  stepsGoalText: document.getElementById("stepsGoalText"),
  stepsBar: document.getElementById("stepsBar"),
  caloriesValue: document.getElementById("caloriesValue"),
  caloriesGoalText: document.getElementById("caloriesGoalText"),
  caloriesBar: document.getElementById("caloriesBar"),
  minutesValue: document.getElementById("minutesValue"),
  minutesGoalText: document.getElementById("minutesGoalText"),
  minutesBar: document.getElementById("minutesBar"),
  weeklyChart: document.getElementById("weeklyChart"),
  tabButtons: document.querySelectorAll(".tab-btn"),
  activityForm: document.getElementById("activityForm"),
  exerciseType: document.getElementById("exerciseType"),
  activityDate: document.getElementById("activityDate"),
  durationInput: document.getElementById("durationInput"),
  caloriesInput: document.getElementById("caloriesInput"),
  stepsInput: document.getElementById("stepsInput"),
  activityList: document.getElementById("activityList"),
  historyCount: document.getElementById("historyCount"),
  emptyHistory: document.getElementById("emptyHistory"),
  resetDemoBtn: document.getElementById("resetDemoBtn"),
  editGoalsBtn: document.getElementById("editGoalsBtn"),
  goalsModal: document.getElementById("goalsModal"),
  closeGoalsBtn: document.getElementById("closeGoalsBtn"),
  cancelGoalsBtn: document.getElementById("cancelGoalsBtn"),
  goalsForm: document.getElementById("goalsForm"),
  goalStepsInput: document.getElementById("goalStepsInput"),
  goalCaloriesInput: document.getElementById("goalCaloriesInput"),
  goalMinutesInput: document.getElementById("goalMinutesInput")
};

function loadData() {
  try {
    const rawActivities = localStorage.getItem(ACTIVITIES_KEY);
    if (!rawActivities) {
      state.activities = createSampleActivities();
      saveActivities();
    } else {
      const parsed = JSON.parse(rawActivities);
      state.activities = Array.isArray(parsed) ? parsed : createSampleActivities();
    }
  } catch {
    state.activities = createSampleActivities();
  }

  try {
    const rawGoals = localStorage.getItem(GOALS_KEY);
    if (rawGoals) {
      state.goals = { ...DEFAULT_GOALS, ...JSON.parse(rawGoals) };
    }
  } catch {
    state.goals = { ...DEFAULT_GOALS };
  }
}

function saveActivities() {
  localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(state.activities));
}

function saveGoals() {
  localStorage.setItem(GOALS_KEY, JSON.stringify(state.goals));
}

function renderSummary() {
  const todayISO = toISODate(new Date());
  const todaysEntries = state.activities.filter((item) => item.date === todayISO);

  const totals = todaysEntries.reduce(
    (acc, item) => {
      acc.steps += Number(item.steps) || 0;
      acc.calories += Number(item.calories) || 0;
      acc.minutes += Number(item.duration) || 0;
      return acc;
    },
    { steps: 0, calories: 0, minutes: 0 }
  );

  els.stepsValue.textContent = totals.steps.toLocaleString();
  els.stepsGoalText.textContent = `Goal: ${state.goals.steps.toLocaleString()} steps`;
  els.stepsBar.style.width = `${Math.min(100, (totals.steps / state.goals.steps) * 100)}%`;

  els.caloriesValue.textContent = `${totals.calories.toLocaleString()} kcal`;
  els.caloriesGoalText.textContent = `Goal: ${state.goals.calories.toLocaleString()} kcal`;
  els.caloriesBar.style.width = `${Math.min(100, (totals.calories / state.goals.calories) * 100)}%`;

  els.minutesValue.textContent = `${totals.minutes} min`;
  els.minutesGoalText.textContent = `Goal: ${state.goals.minutes} min`;
  els.minutesBar.style.width = `${Math.min(100, (totals.minutes / state.goals.minutes) * 100)}%`;
}

function renderWeeklyChart() {
  const days = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const iso = toISODate(d);
    const label = d.toLocaleDateString(undefined, { weekday: "short" });

    const daySum = state.activities
      .filter((item) => item.date === iso)
      .reduce((sum, item) => {
        if (state.chartMetric === "steps") return sum + (Number(item.steps) || 0);
        if (state.chartMetric === "minutes") return sum + (Number(item.duration) || 0);
        return sum + (Number(item.calories) || 0);
      }, 0);

    days.push({ iso, label, value: daySum, isToday: offset === 0 });
  }

  const goalForMetric =
    state.chartMetric === "steps"
      ? state.goals.steps
      : state.chartMetric === "minutes"
      ? state.goals.minutes
      : state.goals.calories;

  const maxValue = Math.max(goalForMetric, ...days.map((d) => d.value), 1);
  const colorVar =
    state.chartMetric === "steps"
      ? "var(--steps)"
      : state.chartMetric === "minutes"
      ? "var(--minutes)"
      : "var(--calories)";

  els.weeklyChart.innerHTML = "";
  days.forEach((day) => {
    const col = document.createElement("div");
    col.className = "chart-col";

    const valLabel = document.createElement("span");
    valLabel.className = "bar-value";
    valLabel.textContent = day.value > 0 ? day.value.toLocaleString() : "0";

    const track = document.createElement("div");
    track.className = "bar-track";

    const fill = document.createElement("div");
    fill.className = "bar-fill";
    const pct = day.value === 0 ? 3 : Math.max(8, Math.round((day.value / maxValue) * 100));
    fill.style.height = `${pct}%`;
    fill.style.background = day.value === 0 ? "#cbd5e1" : colorVar;
    fill.title = `${day.label} (${day.iso}): ${day.value.toLocaleString()}`;

    const dayLabel = document.createElement("span");
    dayLabel.className = `bar-day${day.isToday ? " is-today" : ""}`;
    dayLabel.textContent = day.isToday ? "Today" : day.label;

    track.appendChild(fill);
    col.append(valLabel, track, dayLabel);
    els.weeklyChart.appendChild(col);
  });
}

function renderHistory() {
  const sorted = [...state.activities].sort((a, b) => b.date.localeCompare(a.date));
  els.historyCount.textContent = `${sorted.length} ${sorted.length === 1 ? "entry" : "entries"} logged`;
  els.activityList.innerHTML = "";

  if (sorted.length === 0) {
    els.emptyHistory.classList.remove("hidden");
    return;
  }

  els.emptyHistory.classList.add("hidden");
  sorted.forEach((entry) => {
    const li = document.createElement("li");
    li.className = "activity-item";

    const icon = EXERCISE_ICONS[entry.type] || "🏅";

    li.innerHTML = `
      <div class="activity-left">
        <div class="activity-badge" aria-hidden="true">${icon}</div>
        <div>
          <div class="activity-title"></div>
          <div class="activity-meta"></div>
        </div>
      </div>
      <div class="activity-right">
        <span class="pill">${Number(entry.duration)} min</span>
        <span class="pill">${Number(entry.calories).toLocaleString()} kcal</span>
        <span class="pill">${Number(entry.steps || 0).toLocaleString()} steps</span>
        <button class="delete-btn" type="button" data-id="${entry.id}">Delete</button>
      </div>
    `;

    li.querySelector(".activity-title").textContent = entry.type;
    li.querySelector(".activity-meta").textContent = entry.date;
    li.querySelector(".delete-btn").addEventListener("click", () => deleteActivity(entry.id));

    els.activityList.appendChild(li);
  });
}

function renderAll() {
  renderSummary();
  renderWeeklyChart();
  renderHistory();
}

function deleteActivity(id) {
  state.activities = state.activities.filter((item) => item.id !== id);
  saveActivities();
  renderAll();
}

function handleAddActivity(event) {
  event.preventDefault();
  const type = els.exerciseType.value;
  const date = els.activityDate.value || toISODate(new Date());
  const duration = Number(els.durationInput.value);
  const calories = Number(els.caloriesInput.value);
  const steps = Number(els.stepsInput.value) || 0;

  if (!duration || duration <= 0 || calories < 0 || steps < 0) return;

  state.activities.unshift({
    id: `act-${Date.now()}`,
    type,
    date,
    duration,
    calories,
    steps
  });

  saveActivities();
  els.durationInput.value = "";
  els.caloriesInput.value = "";
  els.stepsInput.value = "";
  renderAll();
}

function openGoalsModal() {
  els.goalStepsInput.value = state.goals.steps;
  els.goalCaloriesInput.value = state.goals.calories;
  els.goalMinutesInput.value = state.goals.minutes;
  els.goalsModal.classList.remove("hidden");
}

function closeGoalsModal() {
  els.goalsModal.classList.add("hidden");
}

function handleGoalsSave(event) {
  event.preventDefault();
  state.goals = {
    steps: Math.max(500, Number(els.goalStepsInput.value) || DEFAULT_GOALS.steps),
    calories: Math.max(50, Number(els.goalCaloriesInput.value) || DEFAULT_GOALS.calories),
    minutes: Math.max(5, Number(els.goalMinutesInput.value) || DEFAULT_GOALS.minutes)
  };
  saveGoals();
  closeGoalsModal();
  renderAll();
}

function init() {
  const today = new Date();
  els.todayLabel.textContent = today.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric"
  });
  els.activityDate.value = toISODate(today);

  loadData();

  els.tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      els.tabButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.chartMetric = btn.dataset.metric;
      renderWeeklyChart();
    });
  });

  els.activityForm.addEventListener("submit", handleAddActivity);
  els.resetDemoBtn.addEventListener("click", () => {
    state.activities = createSampleActivities();
    saveActivities();
    renderAll();
  });

  els.editGoalsBtn.addEventListener("click", openGoalsModal);
  els.closeGoalsBtn.addEventListener("click", closeGoalsModal);
  els.cancelGoalsBtn.addEventListener("click", closeGoalsModal);
  els.goalsModal.addEventListener("click", (e) => {
    if (e.target === els.goalsModal) closeGoalsModal();
  });
  els.goalsForm.addEventListener("submit", handleGoalsSave);

  renderAll();
}

init();

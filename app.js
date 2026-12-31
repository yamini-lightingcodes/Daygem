const themes = {
  january: ["#310817", "#a71948", "#f8e8ee", "#a71948", "#d77b9b"],
  february: ["#291247", "#8b55b5", "#f3eafa", "#7137a0", "#bd91db"],
  march: ["#063b49", "#078b91", "#e2f5f1", "#006b78", "#69c9c5"],
  april: ["#39305f", "#a79bd7", "#f4f1ff", "#6959ad", "#b9b0ed"],
  may: ["#073d2d", "#16845d", "#e7f3dc", "#08734d", "#8fca91"],
  june: ["#5a3656", "#bd82ad", "#fff3f2", "#874d7d", "#dfa6c9"],
  july: ["#3b071b", "#a51e45", "#fae8ed", "#92163c", "#dc6b89"],
  august: ["#35400a", "#9b9d1c", "#f4f3d9", "#727514", "#c5c65d"],
  september: ["#071936", "#2866a3", "#e8f1fa", "#174d86", "#80b4e2"],
  october: ["#39254d", "#ad83c5", "#f5eff8", "#80539b", "#d2b4e2"],
  november: ["#4a260c", "#bd7130", "#fbefe0", "#965016", "#e2a45e"],
  december: ["#063345", "#078fa5", "#e4f7fa", "#08758c", "#78d3df"]
};

const themeBackgrounds = { january:"image/months/january.jpeg", february:"image/months/february.jpeg", march:"image/months/march.jpeg", april:"image/months/april.jpeg", may:"image/months/may.jpeg", june:"image/months/june.jpeg", july:"image/months/july.jpeg", august:"image/months/august.jpeg", september:"image/months/september.jpeg", october:"image/months/october.jpeg", november:"image/months/november.jpeg", december:"image/months/december.jpeg" };
const themeGrid = document.getElementById("themeGrid");
const themeGlider = document.getElementById("themeGlider");
const themeButtons = [...document.querySelectorAll(".theme-pill")];

function applyTheme(name) {
  const [deep, bright, card, accent, border] = themes[name];
  const root = document.documentElement;
  root.dataset.theme = name;

  root.style.setProperty("--deep", deep);
  root.style.setProperty("--bright", bright);
  root.style.setProperty("--card", card);
  root.style.setProperty("--accent", accent);
  root.style.setProperty("--border", border);
  root.style.setProperty("--sidebar-image", `url("${themeBackgrounds[name] || themeBackgrounds.january}")`);
}

function chooseTheme(button, animate = true) {
  applyTheme(button.dataset.theme);
  themeButtons.forEach((pill) => pill.classList.toggle("active", pill === button));

  const buttonRect = button.getBoundingClientRect();
  const gridRect = themeGrid.getBoundingClientRect();

  if (!animate) themeGlider.style.transition = "none";

  themeGlider.style.width = `${buttonRect.width}px`;
  themeGlider.style.height = `${buttonRect.height}px`;
  themeGlider.style.transform =
    `translate(${buttonRect.left - gridRect.left}px, ${buttonRect.top - gridRect.top}px)`;

  if (!animate) {
    requestAnimationFrame(() => {
      themeGlider.style.transition = "";
    });
  }

  localStorage.setItem("daygem-theme", button.dataset.theme);
}

themeButtons.forEach((button) => {
  button.addEventListener("click", () => chooseTheme(button));
});

const savedTheme = localStorage.getItem("daygem-theme") || "january";
const activeThemeButton =
  document.querySelector(`[data-theme="${savedTheme}"]`) || themeButtons[0];

if (activeThemeButton) chooseTheme(activeThemeButton, false);

window.addEventListener("resize", () => {
  const active = document.querySelector(".theme-pill.active");
  if (active) chooseTheme(active, false);
});

const panelTabs = [...document.querySelectorAll(".panel-tab")];
const panelsTrack = document.getElementById("panelsTrack");

panelTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => {
    panelTabs.forEach((item) => item.classList.toggle("active", item === tab));
    panelsTrack.style.transform = `translateX(-${index * (100 / 3)}%)`;
  });
});

const sideLinks = [...document.querySelectorAll(".side-link")];

function activateSidebarLink(link) {
  sideLinks.forEach((item) => item.classList.toggle("active", item === link));
}

function openSidebarDestination(link) {
  const panelName = link.dataset.panel;
  if (panelName) {
    document.querySelector(".panel-tab[data-panel=\"" + panelName + "\"]")?.click();
  }

  const destination = link.dataset.target;
  const focusTarget = link.dataset.focus;
  requestAnimationFrame(() => {
    const target = destination ? document.querySelector(destination) : focusTarget ? document.querySelector(focusTarget) : null;
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      if (focusTarget) target.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
  activateSidebarLink(link);
}

sideLinks.forEach((link) => {
  link.addEventListener("click", () => openSidebarDestination(link));
});

document.getElementById("headerAddTask")?.addEventListener("click", () => {
  showDaygemView("capture");
  requestAnimationFrame(() => taskInput.focus());
});

document.getElementById("headerTheme")?.addEventListener("click", () => showDaygemView("dashboard"));

function searchDaygem() {
  const query = document.getElementById("dashboardSearch")?.value.trim().toLowerCase();
  if (!query) return;
  const routes = [
    { words: ["calendar", "date", "weather"], view: "calendar" },
    { words: ["planner", "plan", "time"], view: "planner" },
    { words: ["vision", "dream"], view: "vision" },
    { words: ["capture", "task", "note", "voice"], view: "capture" },
    { words: ["reset", "week"], view: "reset" },
    { words: ["finance", "saving", "budget"], view: "finances" },
    { words: ["travel", "trip"], view: "travel" },
    { words: ["moving", "move"], view: "moving" },
    { words: ["career", "ece", "placement", "interview", "coding"], view: "career" },
    { words: ["health", "wellness", "habit", "water", "jog"], view: "health" },
    { words: ["business", "creative", "project", "idea"], view: "business" },
    { words: ["home", "lifestyle"], view: "home" },
    { words: ["growth", "personal"], view: "growth" },
    { words: ["progress", "streak", "complete"], view: "progress" },
    { words: ["dashboard", "today"], view: "dashboard" }
  ];
  const route = routes.find((item) => item.words.some((word) => query.includes(word)));
  const field = document.getElementById("dashboardSearch");
  if (!route) {
    field.setCustomValidity("Try dashboard, calendar, planner, vision, career, wellness, or progress.");
    field.reportValidity();
    field.setCustomValidity("");
    return;
  }
  showDaygemView(route.view);
}

document.getElementById("dashboardSearchButton")?.addEventListener("click", searchDaygem);
document.getElementById("dashboardSearch")?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") searchDaygem();
});

function moveNode(selector, targetSelector) {
  const node = document.querySelector(selector);
  const target = document.querySelector(targetSelector);
  if (node && target) target.appendChild(node);
}

moveNode(".theme-area", "#dashboardThemeHost");
moveNode("#calendarCard", "#calendarContent");
moveNode(".weather-card", "#weatherContent");
moveNode(".date-plan", "#plannerContent");
moveNode(".day-journal", "#quickJournalContent");
moveNode(".mood-card", "#healthMoodHost");
moveNode("#taskInput", "#quickTaskEntry");
moveNode("#addTask", "#quickTaskEntry");
moveNode("#taskList", "#quickTaskList");
moveNode(".weekly-review", "#resetReview");
moveNode(".ai-coach", "#careerGuideHost");
moveNode("#careerPanel", "#careerGoalsHost");
moveNode("#habitsPanel", "#healthHabitsHost");
document.querySelector(".day-overview")?.remove();
document.querySelector(".panel-tabs")?.remove();
document.querySelector(".panels-window")?.remove();

const viewButtons = [...document.querySelectorAll("[data-view-link]")];
const viewPages = [...document.querySelectorAll(".view-page")];

function showDaygemView(name) {
  viewPages.forEach((page) => page.classList.toggle("active", page.id === "view-" + name));
  viewButtons.forEach((button) => button.classList.toggle("active", button.dataset.viewLink === name));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function readStoredArray(key) {
  try { const value = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(value) ? value : []; }
  catch { return []; }
}

function updateDashboardCounts() {
  const taskData = readStoredArray("daygem-tasks");
  const habitData = readStoredArray("daygem-habits");
  const careerData = readStoredArray("daygem-career-goals");
  const set = (id, value) => { const node = document.getElementById(id); if (node) node.textContent = String(value); };
  set("dashboardTaskCount", taskData.filter((item) => !item.done).length);
  set("dashboardHabitCount", habitData.filter((item) => !item.done).length);
  set("dashboardCareerCount", careerData.filter((item) => !item.done).length);
  const progress = document.getElementById("progressDashboard");
  if (progress) {
    const all = [...taskData, ...habitData, ...careerData];
    const done = all.filter((item) => item.done).length;
    const percent = all.length ? Math.round(done / all.length * 100) : 0;
    progress.innerHTML = `<article class="progress-overview-card"><span>Overall completion</span><strong>${percent}%</strong><div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div><small>${done} of ${all.length} tracked items complete</small></article><article class="progress-overview-card"><span>Open tasks</span><strong>${taskData.filter((item) => !item.done).length}</strong><small>Tasks waiting for you</small></article><article class="progress-overview-card"><span>Habits in progress</span><strong>${habitData.length}</strong><small>${habitData.filter((item) => item.done).length} checked complete</small></article><article class="progress-overview-card"><span>Career goals</span><strong>${careerData.length}</strong><small>${careerData.filter((item) => item.done).length} completed</small></article>`;
  }
}

viewButtons.forEach((button) => {
  button.addEventListener("click", () => showDaygemView(button.dataset.viewLink));
});

document.querySelectorAll("[data-open-view]").forEach((button) => {
  button.addEventListener("click", () => showDaygemView(button.dataset.openView));
});

const taskInput = document.getElementById("taskInput");
const addTaskButton = document.getElementById("addTask");
const taskList = document.getElementById("taskList");
let tasks = JSON.parse(localStorage.getItem("daygem-tasks") || "[]");

function saveTasks() {
  localStorage.setItem("daygem-tasks", JSON.stringify(tasks));
}

function plantButton(label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "delete-item";
  button.setAttribute("aria-label", label);
  button.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21V11"/>
      <path d="M12 14C5 14 4 9 5 5c5 0 8 3 7 9Z"/>
      <path d="M12 17c0-6 4-9 8-9 1 5-2 9-8 9Z"/>
    </svg>`;
  button.addEventListener("click", onClick);
  return button;
}

function glassHeart(index, done, onClick, prefix) {
  const button = document.createElement("button");
  const clipId = `${prefix}-heart-clip-${index}`;

  button.type = "button";
  button.className = `heart-toggle${done ? " done" : ""}`;
  button.setAttribute("aria-label", done ? "Mark incomplete" : "Mark complete");
  button.innerHTML = `
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <clipPath id="${clipId}">
          <path d="M16 29 4.7 17.5C-2 10.7 7.8 1.4 16 8.4c8.2-7 18 2.3 11.3 9.1Z"/>
        </clipPath>
      </defs>
      <g clip-path="url(#${clipId})">
        <path class="heart-glass" d="M16 29 4.7 17.5C-2 10.7 7.8 1.4 16 8.4c8.2-7 18 2.3 11.3 9.1Z"/>
        <path class="heart-liquid" d="M0 16 Q8 12 16 16 T32 16 V32 H0 Z"/>
        <path class="heart-wave" d="M0 15 Q8 11 16 15 T32 15 V32 H0 Z"/>
        <path class="heart-shine" d="M8 10 Q10 7 13 9"/>
      </g>
      <path class="heart-glass-edge" d="M16 29 4.7 17.5C-2 10.7 7.8 1.4 16 8.4c8.2-7 18 2.3 11.3 9.1Z"/>
    </svg>`;
  button.addEventListener("click", onClick);
  return button;
}

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const item = document.createElement("li");
    const text = document.createElement("span");
    const done = Boolean(task.done);
    const taskName = task.text || "";

    text.className = "task-text" + (done ? " done" : "");
    text.textContent = taskName;
    item.append(
      glassHeart(index, done, () => {
        if (!tasks[index].done) recordWeeklyCompletion("task", tasks[index], tasks[index].text || "Task");
        tasks[index].done = !tasks[index].done;
        saveTasks();
        renderTasks();
updateDashboardCounts();
        renderWeeklyReview();
      }, "task"),
      text,
      plantButton("Delete task: " + taskName, () => {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
updateDashboardCounts();
        renderWeeklyReview();
      })
    );
    taskList.appendChild(item);
  });
}

addTaskButton.addEventListener("click", () => {
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.push({ text, done: false });
  saveTasks();
  renderTasks();
updateDashboardCounts();
  taskInput.value = "";
  taskInput.focus();
});
renderTasks();
updateDashboardCounts();

// Daily mood and energy check-ins are stored locally in this browser.
const moodChoices = [...document.querySelectorAll(".mood-choice")];
const energyChoices = [...document.querySelectorAll("#energyChoices button")];
const moodStatus = document.getElementById("moodStatus");
const energyValue = document.getElementById("energyValue");
const moodWeekChart = document.getElementById("moodWeekChart");
const moodWeekAverage = document.getElementById("moodWeekAverage");
const moodLabels = {
  low: { icon: "☁", label: "Low" },
  wobbly: { icon: "◔", label: "Unsure" },
  steady: { icon: "◡", label: "Steady" },
  good: { icon: "☀", label: "Good" },
  bright: { icon: "✦", label: "Bright" }
};
let moodLog = {};
try { moodLog = JSON.parse(localStorage.getItem("daygem-mood-log") || "{}") || {}; }
catch { moodLog = {}; }

function moodKey(date) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
function saveMoodLog() {
  localStorage.setItem("daygem-mood-log", JSON.stringify(moodLog));
}
function renderMood() {
  const todayKey = moodKey(new Date());
  const today = moodLog[todayKey] || {};
  moodChoices.forEach((button) => {
    const selected = button.dataset.mood === today.mood;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  energyChoices.forEach((button) => {
    const selected = Number(button.dataset.energy) === Number(today.energy);
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  energyValue.textContent = today.energy ? today.energy + " of 5" : "Not rated";
  moodWeekChart.replaceChildren();

  const days = [];
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - offset);
    days.push({ date, record: moodLog[moodKey(date)] || {} });
  }
  const ratings = days.map(({ record }) => Number(record.energy)).filter((rating) => rating > 0);
  moodWeekAverage.textContent = ratings.length
    ? "Average energy " + (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1) + " / 5"
    : "No check-ins yet";

  days.forEach(({ date, record }) => {
    const day = document.createElement("div");
    day.className = "mood-week-day";
    const icon = document.createElement("span");
    icon.className = "mood-week-icon";
    icon.textContent = record.mood ? (moodLabels[record.mood]?.icon || "·") : "·";
    const meter = document.createElement("span");
    meter.className = "mood-week-meter";
    const fill = document.createElement("span");
    fill.className = "mood-week-fill";
    fill.style.height = record.energy ? Number(record.energy) * 20 + "%" : "0%";
    meter.append(fill);
    const label = document.createElement("small");
    label.textContent = date.toLocaleDateString(undefined, { weekday: "short" });
    day.setAttribute("aria-label", label.textContent + ": " + (record.mood ? (moodLabels[record.mood]?.label || "mood saved") : "no mood saved") + "; energy " + (record.energy || "not rated"));
    day.append(icon, meter, label);
    moodWeekChart.append(day);
  });
}
function updateMood(field, value) {
  const key = moodKey(new Date());
  moodLog[key] = { ...(moodLog[key] || {}), [field]: value };
  saveMoodLog();
  moodStatus.textContent = "Saved";
  renderMood();
  renderWeeklyReview();
}
moodChoices.forEach((button) => button.addEventListener("click", () => updateMood("mood", button.dataset.mood)));
energyChoices.forEach((button) => button.addEventListener("click", () => updateMood("energy", Number(button.dataset.energy))));
renderMood();
// Weekly completion events are recorded locally from this point forward.
let weeklyActivity = [];
try { weeklyActivity = JSON.parse(localStorage.getItem("daygem-weekly-activity") || "[]") || []; }
catch { weeklyActivity = []; }

function recordWeeklyCompletion(kind, item, label) {
  if (!item.id) item.id = kind + "-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  const date = moodKey(new Date());
  const alreadyRecorded = weeklyActivity.some((event) => event.date === date && event.kind === kind && event.id === item.id);
  if (!alreadyRecorded) {
    weeklyActivity.push({ date, kind, id: item.id, label });
    localStorage.setItem("daygem-weekly-activity", JSON.stringify(weeklyActivity));
  }
}
function renderWeeklyReview() {
  const today = moodKey(new Date());
  const firstDay = new Date();
  firstDay.setDate(firstDay.getDate() - 6);
  const firstKey = moodKey(firstDay);
  const recent = weeklyActivity.filter((event) => event.date >= firstKey && event.date <= today);
  const checkins = Object.entries(moodLog).filter(([key, value]) => key >= firstKey && key <= today && value && value.mood);
  const energies = Object.entries(moodLog)
    .filter(([key, value]) => key >= firstKey && key <= today && value && Number(value.energy) > 0)
    .map(([, value]) => Number(value.energy));
  const average = energies.length
    ? (energies.reduce((sum, value) => sum + value, 0) / energies.length).toFixed(1)
    : "—";
  document.getElementById("weekMoodDays").textContent = String(checkins.length);
  document.getElementById("weekEnergyAverage").textContent = average;
  document.getElementById("weekTasksDone").textContent = String(recent.filter((event) => event.kind === "task").length);
  document.getElementById("weekHabitsDone").textContent = String(recent.filter((event) => event.kind === "habit").length);
  document.getElementById("weekCareerDone").textContent = String(recent.filter((event) => event.kind === "career").length);
  document.getElementById("weeklyReviewNote").textContent = recent.length || checkins.length
    ? "Every small step adds up. Keep going at your own pace."
    : "Your weekly snapshot will grow as you check in and complete things.";
}
renderWeeklyReview();

const habitInput = document.getElementById("habitInput");
const addHabitButton = document.getElementById("addHabit");
const habitList = document.getElementById("habitList");
const habitProgress = document.getElementById("habitProgress");
let habits = JSON.parse(localStorage.getItem("daygem-habits") || "[]");

function saveHabits() {
  localStorage.setItem("daygem-habits", JSON.stringify(habits));
}

function renderHabits() {
  habitList.innerHTML = "";

  habits.forEach((habit, index) => {
    const item = document.createElement("li");
    const label = document.createElement("span");
    const name = habit.name || "";

    label.className = `task-text${habit.done ? " done" : ""}`;
    label.textContent = name;

    item.append(
      glassHeart(index, Boolean(habit.done), () => {
        if (!habits[index].done) recordWeeklyCompletion("habit", habits[index], habits[index].name || "Habit");
        habits[index].done = !habits[index].done;
        saveHabits();
        renderHabits();
updateDashboardCounts();
        renderWeeklyReview();
        renderWeeklyReview();
      }, "habit"),
      label,
      plantButton(`Delete habit: ${name}`, () => {
        habits.splice(index, 1);
        saveHabits();
        renderHabits();
updateDashboardCounts();
        renderWeeklyReview();
      })
    );

    habitList.appendChild(item);
  });

  const completed = habits.filter((habit) => habit.done).length;
  habitProgress.textContent = `${completed} of ${habits.length} completed`;
}

addHabitButton.addEventListener("click", () => {
  const name = habitInput.value.trim();
  if (!name) return;

  habits.push({ name, done: false });
  saveHabits();
  renderHabits();
updateDashboardCounts();
  habitInput.value = "";
  habitInput.focus();
});

renderHabits();
updateDashboardCounts();

const careerInput = document.getElementById("careerInput");
const careerCategory = document.getElementById("careerCategory");
const addCareerGoal = document.getElementById("addCareerGoal");
const careerList = document.getElementById("careerList");
const careerProgress = document.getElementById("careerProgress");
const careerPercent = document.getElementById("careerPercent");
const careerCount = document.getElementById("careerCount");
let careerGoals = JSON.parse(localStorage.getItem("daygem-career-goals") || "[]");

function saveCareerGoals() {
  localStorage.setItem("daygem-career-goals", JSON.stringify(careerGoals));
}

function renderCareerGoals() {
  careerList.innerHTML = "";

  careerGoals.forEach((goal, index) => {
    const item = document.createElement("li");
    const details = document.createElement("span");
    const category = document.createElement("small");
    const title = document.createElement("span");

    category.className = "career-category";
    category.textContent = goal.category;
    title.className = `career-goal-title${goal.done ? " done" : ""}`;
    title.textContent = goal.title;
    details.append(category, title);

    item.append(
      glassHeart(index, Boolean(goal.done), () => {
        if (!careerGoals[index].done) recordWeeklyCompletion("career", careerGoals[index], careerGoals[index].title || "Goal");
        careerGoals[index].done = !careerGoals[index].done;
        saveCareerGoals();
        renderCareerGoals();
updateDashboardCounts();
        renderWeeklyReview();
        renderWeeklyReview();
      }, "career"),
      details,
      plantButton(`Delete goal: ${goal.title}`, () => {
        careerGoals.splice(index, 1);
        saveCareerGoals();
        renderCareerGoals();
updateDashboardCounts();
        renderWeeklyReview();
      })
    );

    careerList.appendChild(item);
  });

  const completed = careerGoals.filter((goal) => goal.done).length;
  const percent = careerGoals.length
    ? Math.round((completed / careerGoals.length) * 100)
    : 0;

  careerProgress.style.width = `${percent}%`;
  careerPercent.textContent = `${percent}%`;
  careerCount.textContent = `${completed} of ${careerGoals.length} goals complete`;
}

addCareerGoal.addEventListener("click", () => {
  const title = careerInput.value.trim();
  if (!title) return;

  careerGoals.push({
    title,
    category: careerCategory.value,
    done: false
  });

  saveCareerGoals();
  renderCareerGoals();
updateDashboardCounts();
  careerInput.value = "";
  careerInput.focus();
});

renderCareerGoals();
updateDashboardCounts();
// Calendar selection, multi-item day plans, local clock and weather.
const calMonth=document.getElementById("calendarMonth"),calDays=document.getElementById("calendarDays");
const todayText=document.getElementById("todayDateText"),selectedText=document.getElementById("selectedDateText");
const dateStatusLabel=document.getElementById("dateStatusLabel"),calendarSelectedFull=document.getElementById("calendarSelectedFull"),calendarDayBadge=document.getElementById("calendarDayBadge"),todayShortcut=document.getElementById("calendarToday");
const planNote=document.getElementById("planText"),planTimeInput=document.getElementById("planTime"),planTimeDisplay=document.getElementById("planTimeDisplay"),planFeedback=document.getElementById("planFeedback"),dayPlanList=document.getElementById("dayPlanList");
const cityInput=document.getElementById("weatherCity"),weatherOutput=document.getElementById("weatherResult");
const localKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
function readSaved(key,fallback){try{return JSON.parse(localStorage.getItem(key)||"null")??fallback}catch{return fallback}}
let chosenDay=new Date(),shownMonth=new Date(chosenDay.getFullYear(),chosenDay.getMonth(),1);
let dayPlans=readSaved("daygem-date-plans",{}),weatherPlace=readSaved("daygem-weather-place",null);
function plansFor(key){const saved=dayPlans[key];if(Array.isArray(saved)){const normalized=saved.map((p,i)=>({...p,id:p.id||`saved-${key}-${i}`}));dayPlans[key]=normalized;return normalized}if(saved&&(saved.note||saved.time||saved.marked))return[{id:`old-${key}`,note:saved.note||"",time:saved.time||""}];return[]}
function saveAllPlans(){localStorage.setItem("daygem-date-plans",JSON.stringify(dayPlans))}
function renderPlanList(){const items=plansFor(localKey(chosenDay));dayPlanList.innerHTML="";if(!items.length){const empty=document.createElement("li");empty.className="plan-empty";empty.textContent="No plans saved for this date yet.";dayPlanList.append(empty);return}for(const item of items){const row=document.createElement("li"),copy=document.createElement("span"),remove=document.createElement("button");row.className="day-plan-item";copy.className="day-plan-copy";copy.textContent=item.note||"Plan";if(item.time){const time=document.createElement("small");time.textContent=item.time;copy.append(time)}remove.type="button";remove.className="plan-remove";remove.textContent="Remove";remove.dataset.planId=String(item.id);remove.dataset.dateKey=localKey(chosenDay);remove.setAttribute("aria-label",`Remove ${item.note||"plan"}`);row.append(copy,remove);dayPlanList.append(row)}}
dayPlanList.addEventListener("click",event=>{const remove=event.target.closest("button.plan-remove");if(!remove||!dayPlanList.contains(remove))return;const key=remove.dataset.dateKey,id=remove.dataset.planId,before=plansFor(key),remaining=before.filter(item=>String(item.id)!==id);if(remaining.length===before.length)return;if(remaining.length)dayPlans[key]=remaining;else delete dayPlans[key];saveAllPlans();const draftNote=planNote.value,draftTime=planTimeInput.value;drawCalendar();planNote.value=draftNote;planTimeInput.value=draftTime;planTimeDisplay.textContent=draftTime?formatPlanTime(draftTime):"Any time";planFeedback.textContent="Plan removed."});function showPlan(){selectedText.textContent=chosenDay.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});planNote.value="";planTimeInput.value="";planTimeDisplay.textContent="Any time";renderPlanList();renderJournal()}
function drawCalendar(){const y=shownMonth.getFullYear(),m=shownMonth.getMonth(),start=new Date(y,m,1).getDay(),count=new Date(y,m+1,0).getDate(),todayKey=localKey(new Date()),chosenKey=localKey(chosenDay);calMonth.textContent=shownMonth.toLocaleDateString(undefined,{month:"long",year:"numeric"});calDays.innerHTML="";for(let i=0;i<start;i++){const blank=document.createElement("span");blank.className="calendar-empty";blank.setAttribute("aria-hidden","true");calDays.append(blank)}for(let n=1;n<=count;n++){const date=new Date(y,m,n),key=localKey(date),b=document.createElement("button"),items=plansFor(key);b.type="button";b.className="calendar-day";b.textContent=n;b.setAttribute("role","gridcell");b.setAttribute("aria-pressed",String(key===chosenKey));b.setAttribute("aria-label",date.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"})+(items.length?`, ${items.length} plan${items.length===1?"":"s"}`:""));if(key===todayKey){b.classList.add("is-today");b.setAttribute("aria-current","date")}if(key===chosenKey)b.classList.add("is-selected");if(items.length)b.classList.add("has-plan");b.addEventListener("click",()=>{chosenDay=date;planFeedback.textContent="";drawCalendar();showWeather()});calDays.append(b)}const chosenFull=chosenDay.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"}),isToday=chosenKey===todayKey;todayText.textContent=chosenFull;dateStatusLabel.textContent=isToday?"Today":"Selected date";calendarSelectedFull.textContent=chosenFull;calendarDayBadge.textContent=isToday?"TODAY":"SELECTED";todayShortcut.textContent=isToday?"Today":"Back to today";showPlan()}
function clockTick(){const now=new Date(),time=document.getElementById("liveClockTime"),period=document.getElementById("liveClockPeriod"),pad=n=>String(n).padStart(2,"0");if(time)time.textContent=`${String(now.getHours()%12||12).padStart(2,"0")}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;if(period)period.textContent=now.getHours()>=12?"PM":"AM";document.getElementById("todayLongDate").textContent=now.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"})}
function weatherWords(code){if(code===0)return["☀","Clear sky"];if(code===1)return["🌤","Mostly clear"];if(code===2)return["⛅","Partly cloudy"];if(code===3)return["☁","Overcast"];if(code===45||code===48)return["〰","Fog"];if([51,53,55,56,57].includes(code))return["☂","Drizzle"];if([61,63,65,66,67,80,81,82].includes(code))return["☔","Rain"];if([71,73,75,77,85,86].includes(code))return["❄","Snow"];if([95,96,99].includes(code))return["⛈","Thunderstorm"];return["🌡","Conditions"]}
async function showWeather(){if(!weatherPlace){weatherOutput.textContent="Enter a city to see the forecast for the selected date.";return}weatherOutput.textContent=`Looking up ${weatherPlace.name}…`;try{const q=new URLSearchParams({latitude:weatherPlace.latitude,longitude:weatherPlace.longitude,daily:"weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",past_days:"10",forecast_days:"16",timezone:"auto"});const res=await fetch(`https://api.open-meteo.com/v1/forecast?${q}`);if(!res.ok)throw Error();const data=await res.json(),i=data.daily.time.indexOf(localKey(chosenDay));if(i<0){weatherOutput.textContent=`Weather data covers the past 10 days and the upcoming forecast for ${weatherPlace.name}.`;return}const [icon,words]=weatherWords(data.daily.weather_code[i]),period=localKey(chosenDay)<localKey(new Date())?"Past weather":"Forecast";weatherOutput.textContent=`${period}: ${icon} ${words} · ${Math.round(data.daily.temperature_2m_min[i])}°–${Math.round(data.daily.temperature_2m_max[i])}°C · rain chance ${data.daily.precipitation_probability_max[i]??"—"}%`}catch{weatherOutput.textContent="Weather could not load right now. Check your connection and try again."}}
function formatPlanTime(value){const [hour,minute]=value.split(":").map(Number),period=hour>=12?"PM":"AM",shown=hour%12||12;return `${shown}:${String(minute).padStart(2,"0")} ${period}`}
const clockPickerBackdrop=document.getElementById("clockPickerBackdrop"),clockPickerTitle=document.getElementById("clockPickerTitle"),clockDialNumbers=document.getElementById("clockDialNumbers"),clockPreview=document.getElementById("clockPreview"),clockHand=document.getElementById("clockHand"),clockStepButton=document.getElementById("clockStepButton"),clockAm=document.getElementById("clockAm"),clockPm=document.getElementById("clockPm");
let clockPickerMode="hour",clockHour=12,clockMinute=0,clockPeriod="AM";
function updateClockPreview(){clockPreview.textContent=`${clockHour}:${String(clockMinute).padStart(2,"0")} ${clockPeriod}`;clockAm.setAttribute("aria-pressed",String(clockPeriod==="AM"));clockPm.setAttribute("aria-pressed",String(clockPeriod==="PM"));clockStepButton.textContent=clockPickerMode==="hour"?"Choose minutes":"Set time";clockPickerTitle.textContent=clockPickerMode==="hour"?"Choose hour":"Choose minutes";const angle=clockPickerMode==="hour"?(clockHour%12)*30:clockMinute*6;clockHand.style.transform=`translateX(-50%) rotate(${angle}deg)`}
function drawClockDial(){clockDialNumbers.innerHTML="";for(let i=0;i<12;i++){const button=document.createElement("button"),angle=(i*30-90)*Math.PI/180,radius=41,x=50+radius*Math.cos(angle),y=50+radius*Math.sin(angle);let value,label;if(clockPickerMode==="hour"){value=i===0?12:i;label=String(value)}else{value=i*5;label=String(value).padStart(2,"0")}button.type="button";button.className="clock-dial-number";button.textContent=label;button.style.left=`${x}%`;button.style.top=`${y}%`;button.setAttribute("aria-label",clockPickerMode==="hour"?`${value} o'clock`:`${value} minutes`);const selected=clockPickerMode==="hour"?value===clockHour:value===Math.round(clockMinute/5)*5%60;if(selected)button.classList.add("selected");button.addEventListener("click",()=>{if(clockPickerMode==="hour"){clockHour=value;clockPickerMode="minute";updateClockPreview();drawClockDial()}else{clockMinute=value;finishClockSelection()}});clockDialNumbers.append(button)}updateClockPreview()}
function openClockPicker(){if(planTimeInput.value){const [h,m]=planTimeInput.value.split(":").map(Number);clockHour=h%12||12;clockPeriod=h>=12?"PM":"AM";clockMinute=Math.round(m/5)*5%60}else{const now=new Date();clockHour=now.getHours()%12||12;clockPeriod=now.getHours()>=12?"PM":"AM";clockMinute=Math.round(now.getMinutes()/5)*5%60}clockPickerMode="hour";clockPickerBackdrop.hidden=false;drawClockDial();document.getElementById("closeClockPicker").focus()}
function closeClockPicker(){clockPickerBackdrop.hidden=true;document.getElementById("timePickerButton").focus()}
function finishClockSelection(){const h=clockHour%12+(clockPeriod==="PM"?12:0);planTimeInput.value=`${String(h).padStart(2,"0")}:${String(clockMinute).padStart(2,"0")}`;planTimeDisplay.textContent=formatPlanTime(planTimeInput.value);closeClockPicker()}
document.getElementById("timePickerButton").addEventListener("click",openClockPicker);document.getElementById("closeClockPicker").addEventListener("click",closeClockPicker);clockPickerBackdrop.addEventListener("click",event=>{if(event.target===clockPickerBackdrop)closeClockPicker()});clockAm.addEventListener("click",()=>{clockPeriod="AM";updateClockPreview()});clockPm.addEventListener("click",()=>{clockPeriod="PM";updateClockPreview()});clockStepButton.addEventListener("click",()=>{if(clockPickerMode==="hour"){clockPickerMode="minute";drawClockDial()}else finishClockSelection()});document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!clockPickerBackdrop.hidden)closeClockPicker()});document.getElementById("calendarPrev").addEventListener("click",()=>{shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth()-1,1);drawCalendar()});
document.getElementById("calendarNext").addEventListener("click",()=>{shownMonth=new Date(shownMonth.getFullYear(),shownMonth.getMonth()+1,1);drawCalendar()});
todayShortcut.addEventListener("click",()=>{chosenDay=new Date();shownMonth=new Date(chosenDay.getFullYear(),chosenDay.getMonth(),1);planFeedback.textContent="";drawCalendar();showWeather()});
document.getElementById("saveDatePlan").addEventListener("click",()=>{const note=planNote.value.trim(),time=planTimeInput.value;if(!note){planFeedback.textContent="Write a plan before adding it.";planNote.focus();return}const key=localKey(chosenDay);dayPlans[key]=[...plansFor(key),{id:`plan-${Date.now()}-${Math.random().toString(16).slice(2)}`,note,time}];saveAllPlans();drawCalendar();planFeedback.textContent="Plan added. Add another whenever you need."});
document.getElementById("clearDatePlan").addEventListener("click",()=>{delete dayPlans[localKey(chosenDay)];saveAllPlans();drawCalendar();planFeedback.textContent="Plans cleared for this date."});

document.getElementById("getWeather").addEventListener("click",async()=>{const city=cityInput.value.trim();if(!city){weatherOutput.textContent="Type a city name first.";cityInput.focus();return}weatherOutput.textContent="Finding that city…";try{const q=new URLSearchParams({name:city,count:"1",language:"en",format:"json"}),res=await fetch(`https://geocoding-api.open-meteo.com/v1/search?${q}`);if(!res.ok)throw Error();const place=(await res.json()).results?.[0];if(!place){weatherOutput.textContent="City not found. Try adding its country, like Chennai, India.";return}weatherPlace={name:[place.name,place.admin1,place.country].filter(Boolean).join(", "),latitude:place.latitude,longitude:place.longitude};localStorage.setItem("daygem-weather-place",JSON.stringify(weatherPlace));await showWeather()}catch{weatherOutput.textContent="Location search failed. Check your connection and try again."}});
// Date-linked text and audio journal.
const journalText = document.getElementById("journalText");
const journalDateLabel = document.getElementById("journalDateLabel");
const journalEntries = document.getElementById("journalEntries");
const journalVoiceEntries = document.getElementById("journalVoiceEntries");
const journalStatus = document.getElementById("journalStatus");
const recordJournalVoice = document.getElementById("recordJournalVoice");
let journalLog = {};
try { journalLog = JSON.parse(localStorage.getItem("daygem-journal-notes") || "{}") || {}; }
catch { journalLog = {}; }

function saveJournalLog() {
  localStorage.setItem("daygem-journal-notes", JSON.stringify(journalLog));
}
function journalDateKey() {
  return localKey(chosenDay);
}
function journalVoiceDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("daygem-voice-journal", 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("voiceNotes")) {
        const store = db.createObjectStore("voiceNotes", { keyPath: "id" });
        store.createIndex("dateKey", "dateKey", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function journalVoiceList(dateKey) {
  try {
    const db = await journalVoiceDb();
    return await new Promise((resolve, reject) => {
      const request = db.transaction("voiceNotes", "readonly").objectStore("voiceNotes").index("dateKey").getAll(dateKey);
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  } catch { return []; }
}
async function saveJournalVoice(record) {
  const db = await journalVoiceDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction("voiceNotes", "readwrite").objectStore("voiceNotes").put(record);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
async function deleteJournalVoice(id) {
  const db = await journalVoiceDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction("voiceNotes", "readwrite").objectStore("voiceNotes").delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
function renderJournalNotes() {
  const key = journalDateKey();
  const notes = journalLog[key] || [];
  journalEntries.replaceChildren();
  if (!notes.length) {
    const empty = document.createElement("li");
    empty.className = "journal-empty";
    empty.textContent = "No written notes for this date yet.";
    journalEntries.append(empty);
  } else {
    notes.forEach((entry) => {
      const item = document.createElement("li");
      item.className = "journal-entry";
      const copy = document.createElement("p");
      copy.textContent = entry.text;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "journal-delete";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove journal note");
      remove.addEventListener("click", () => {
        journalLog[key] = (journalLog[key] || []).filter((note) => note.id !== entry.id);
        saveJournalLog();
        renderJournalNotes();
      });
      item.append(copy, remove);
      journalEntries.append(item);
    });
  }
}
async function renderJournalVoices() {
  const key = journalDateKey();
  const entries = await journalVoiceList(key);
  journalVoiceEntries.replaceChildren();
  if (!entries.length) {
    const empty = document.createElement("p");
    empty.className = "journal-empty";
    empty.textContent = "No voice notes for this date yet.";
    journalVoiceEntries.append(empty);
    return;
  }
  entries.forEach((entry) => {
    const row = document.createElement("div");
    row.className = "journal-voice-entry";
    const audio = document.createElement("audio");
    audio.controls = true;
    audio.src = URL.createObjectURL(entry.blob);
    audio.addEventListener("ended", () => URL.revokeObjectURL(audio.src), { once: true });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "journal-delete";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove voice note");
    remove.addEventListener("click", async () => {
      await deleteJournalVoice(entry.id);
      renderJournalVoices();
    });
    row.append(audio, remove);
    journalVoiceEntries.append(row);
  });
}
function renderJournal() {
  if (!journalDateLabel) return;
  journalText.value = "";
  journalDateLabel.textContent = chosenDay.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  renderJournalNotes();
  renderJournalVoices();
}
document.getElementById("saveJournalNote").addEventListener("click", () => {
  const text = journalText.value.trim();
  if (!text) {
    journalStatus.textContent = "Write a note first.";
    journalText.focus();
    return;
  }
  const key = journalDateKey();
  journalLog[key] = [...(journalLog[key] || []), { id: "note-" + Date.now(), text }];
  saveJournalLog();
  journalText.value = "";
  journalStatus.textContent = "Note saved for " + journalDateLabel.textContent + ".";
  renderJournalNotes();
});

let voiceRecorder = null;
let voiceChunks = [];
let voiceDateKey = null;
let voiceStream = null;
recordJournalVoice.addEventListener("click", async () => {
  if (voiceRecorder && voiceRecorder.state === "recording") {
    voiceRecorder.stop();
    recordJournalVoice.textContent = "Saving voice note…";
    recordJournalVoice.disabled = true;
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    journalStatus.textContent = "Voice recording is not available in this browser.";
    return;
  }
  try {
    voiceStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    voiceDateKey = journalDateKey();
    voiceChunks = [];
    voiceRecorder = new MediaRecorder(voiceStream);
    voiceRecorder.addEventListener("dataavailable", (event) => {
      if (event.data.size) voiceChunks.push(event.data);
    });
    voiceRecorder.addEventListener("stop", async () => {
      try {
        const blob = new Blob(voiceChunks, { type: voiceRecorder.mimeType || "audio/webm" });
        await saveJournalVoice({ id: "voice-" + Date.now(), dateKey: voiceDateKey, blob });
        journalStatus.textContent = "Voice note saved for " + journalDateLabel.textContent + ".";
        if (voiceDateKey === journalDateKey()) renderJournalVoices();
      } catch {
        journalStatus.textContent = "This voice note could not be saved.";
      } finally {
        voiceStream?.getTracks().forEach((track) => track.stop());
        recordJournalVoice.disabled = false;
        recordJournalVoice.textContent = "Record voice note";
      }
    }, { once: true });
    voiceRecorder.start();
    recordJournalVoice.textContent = "Stop recording";
    journalStatus.textContent = "Recording voice note for " + journalDateLabel.textContent + ".";
  } catch {
    journalStatus.textContent = "Microphone access was not available. You can still write a note.";
    voiceStream?.getTracks().forEach((track) => track.stop());
  }
});
renderJournal();
if(weatherPlace)cityInput.value=weatherPlace.name;drawCalendar();clockTick();setInterval(clockTick,1000);showWeather();

// Place complete, glossy pearl spheres along the inside edge of the app shell.
const appShell=document.querySelector(".app-shell");
const pearlBorder=document.getElementById("pearlBorder");
function drawPearlBorder(){if(!appShell||!pearlBorder)return;pearlBorder.replaceChildren();const w=appShell.clientWidth,h=appShell.clientHeight,size=18,gap=25,inset=12,r=27;const add=(x,y,index)=>{const p=document.createElement("span");p.className="pearl-bead";p.style.left=`${x-size/2}px`;p.style.top=`${y-size/2}px`;p.style.animationDelay=`${(index%9)*.27}s`;pearlBorder.append(p)};let n=0;const arc=(cx,cy,angles)=>angles.forEach(a=>{const rad=a*Math.PI/180;add(cx+r*Math.cos(rad),cy+r*Math.sin(rad),n++)});arc(inset+r,inset+r,[180,225,270]);arc(w-inset-r,inset+r,[270,315,360]);arc(w-inset-r,h-inset-r,[0,45,90]);arc(inset+r,h-inset-r,[90,135,180]);for(let x=inset+r+gap;x<w-inset-r-gap;x+=gap){add(x,inset,n++);add(x,h-inset,n++)}for(let y=inset+r+gap;y<h-inset-r-gap;y+=gap){add(inset,y,n++);add(w-inset,y,n++)}}
const requestPearlLayout=()=>requestAnimationFrame(drawPearlBorder);requestPearlLayout();window.addEventListener("resize",requestPearlLayout);if(document.fonts?.ready)document.fonts.ready.then(requestPearlLayout);if("ResizeObserver" in window)new ResizeObserver(requestPearlLayout).observe(appShell);

// Daygem Guide chat: only messages typed or chosen here are sent to the AI.
const coachForm = document.getElementById("coachForm");
const coachInput = document.getElementById("coachInput");
const coachMessages = document.getElementById("coachMessages");
const coachSend = document.getElementById("coachSend");
const coachStatus = document.getElementById("coachStatus");
const coachConnection = document.getElementById("coachConnection");
const coachHistory = [];
const coachApiBase = window.location.port === "5500" ? "http://127.0.0.1:3000" : "";

function addCoachMessage(role, text) {
  const message = document.createElement("p");
  message.className = "coach-message " + (role === "assistant" ? "coach-assistant" : "coach-user");
  message.textContent = text;
  coachMessages.append(message);
  coachMessages.scrollTop = coachMessages.scrollHeight;
}
async function checkCoachConnection() {
  try {
    const response = await fetch(coachApiBase + "/api/status");
    if (!response.ok) throw new Error();
    const status = await response.json();
    coachConnection.textContent = status.ready ? "Ready" : "Needs API key";
    coachConnection.classList.toggle("is-ready", Boolean(status.ready));
    coachStatus.textContent = status.ready
      ? "Your journal, mood, and tracker data are not attached automatically."
      : "To connect the guide, add your API key to the server’s local .env file.";
  } catch {
    coachConnection.textContent = "Start Daygem server";
    coachConnection.classList.remove("is-ready");
    coachStatus.textContent = "Open Daygem through its local server to use the AI guide.";
  }
}
async function sendCoachMessage(text) {
  const clean = text.trim();
  if (!clean || coachSend.disabled) return;
  coachHistory.push({ role: "user", content: clean });
  addCoachMessage("user", clean);
  coachInput.value = "";
  coachSend.disabled = true;
  coachStatus.textContent = "Daygem Guide is thinking…";
  const pending = document.createElement("p");
  pending.className = "coach-message coach-assistant coach-pending";
  pending.textContent = "One moment…";
  coachMessages.append(pending);
  coachMessages.scrollTop = coachMessages.scrollHeight;
  try {
    const response = await fetch(coachApiBase + "/api/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: coachHistory.slice(-12) })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "The guide could not reply.");
    pending.remove();
    const answer = String(result.reply || "I’m here. Tell me what you’d like help with.").slice(0, 6000);
    coachHistory.push({ role: "assistant", content: answer });
    addCoachMessage("assistant", answer);
    coachStatus.textContent = "Your journal, mood, and tracker data are not attached automatically.";
  } catch (error) {
    pending.remove();
    addCoachMessage("assistant", error.message || "I couldn’t connect just now. Please try again.");
    coachStatus.textContent = "Check the server and API key, then try again.";
  } finally {
    coachSend.disabled = false;
    coachInput.focus();
  }
}
coachForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendCoachMessage(coachInput.value);
});
document.querySelectorAll("[data-coach-prompt]").forEach((button) => {
  button.addEventListener("click", () => sendCoachMessage(button.dataset.coachPrompt));
});
checkCoachConnection();



// Small private lists for vision, reset, and life-area pages.
function setupPersonalModules() {
  document.querySelectorAll(".module-card[data-module]").forEach((card) => {
    const key = `daygem-module-${card.dataset.module}`;
    let entries = readStoredArray(key);
    const heading = document.createElement("h3");
    heading.textContent = card.dataset.moduleTitle || "My list";
    const form = document.createElement("form");
    form.className = "module-entry";
    const input = document.createElement("input");
    input.type = "text"; input.maxLength = 180; input.placeholder = card.dataset.modulePrompt || "Add a note…";
    input.setAttribute("aria-label", input.placeholder);
    const add = document.createElement("button"); add.type = "submit"; add.textContent = "Add";
    form.append(input, add);
    const list = document.createElement("ul"); list.className = "module-list item-list";
    const render = () => {
      list.replaceChildren();
      if (!entries.length) { const empty = document.createElement("li"); empty.className = "module-empty"; empty.textContent = "Your list is ready when you are."; list.append(empty); return; }
      entries.forEach((entry, index) => {
        const row = document.createElement("li"); row.className = "module-item";
        const text = document.createElement("span"); text.textContent = entry.text;
        const remove = document.createElement("button"); remove.type = "button"; remove.className = "module-remove"; remove.textContent = "Remove"; remove.setAttribute("aria-label", `Remove ${entry.text}`);
        remove.addEventListener("click", () => { entries.splice(index, 1); localStorage.setItem(key, JSON.stringify(entries)); render(); });
        row.append(text, remove); list.append(row);
      });
    };
    form.addEventListener("submit", (event) => { event.preventDefault(); const text = input.value.trim(); if (!text) return; entries.push({ text, createdAt: Date.now() }); localStorage.setItem(key, JSON.stringify(entries)); input.value = ""; render(); input.focus(); });
    card.append(heading, form, list); render();
  });
}
setupPersonalModules();
updateDashboardCounts();

const graduationDateInput = document.getElementById("graduationDate");
const graduationCountdown = document.getElementById("graduationCountdown");
function refreshGraduationCountdown() {
  if (!graduationDateInput || !graduationCountdown) return;
  const saved = localStorage.getItem("daygem-graduation-date") || "";
  if (graduationDateInput.value !== saved) graduationDateInput.value = saved;
  if (!saved) {
    graduationCountdown.textContent = "Choose your expected graduation date to start the countdown.";
    return;
  }
  const target = new Date(`${saved}T00:00:00`);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.ceil((target - today) / 86400000);
  graduationCountdown.textContent = days < 0
    ? `That date was ${Math.abs(days)} days ago. Update it if your graduation date changed.`
    : days === 0
      ? "Your graduation day is today. You made it!"
      : `${days.toLocaleString()} days until graduation — keep building toward it.`;
}
graduationDateInput?.addEventListener("change", () => {
  localStorage.setItem("daygem-graduation-date", graduationDateInput.value);
  refreshGraduationCountdown();
});
refreshGraduationCountdown();





// Daygem extras. Load this AFTER app.js
(() => {
  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };

  // A different inspiring message and writing ideas for each page
  const pages = {
    vision: ["Dream it, then write it ✨", "What does your future self look like?", ["My dream job", "A place I want to see", "A skill I want to master"]],
    reset: ["Fresh week, fresh you 🌿", "Small steps make a calm week.", ["Clean my study table", "Plan 3 priorities", "Charge my devices"]],
    finances: ["Every rupee has a purpose 💰", "What are you saving for?", ["Save for a course", "Track bus fare", "Emergency fund"]],
    travel: ["Where to next? ✈️", "Write the place your heart wants to visit.", ["Ooty", "Kodaikanal", "Pondicherry"]],
    moving: ["One box at a time 📦", "Pack calmly, miss nothing.", ["Pack books", "Label boxes", "Keep documents safe"]],
    business: ["Catch that idea 💡", "Big things start as small notes.", ["An app idea", "A craft to try", "A project next step"]],
    home: ["Make your space happy 🏡", "What would make home feel lighter today?", ["Water the plants", "Fold clothes", "Tidy one shelf"]],
    growth: ["Grow a little every day 🌸", "What made you proud recently?", ["Read 10 pages", "Practise speaking English", "Sleep on time"]]
  };

  document.querySelectorAll(".module-card[data-module]").forEach((card) => {
    const page = pages[card.dataset.module];
    const form = card.querySelector(".module-entry");
    if (!page || !form) return;
    const banner = make("div", "page-inspire");
    banner.append(make("b", "", page[0]), make("span", "", page[1]));
    const chips = make("div", "idea-chips");
    page[2].forEach((idea) => {
      const chip = make("button", "", "+ " + idea);
      chip.type = "button";
      chip.addEventListener("click", () => {
        form.querySelector("input").value = idea;
        form.querySelector("input").focus();
      });
      chips.append(chip);
    });
    card.prepend(banner);
    form.before(chips);
  });

  // Money calendar and calculator on the Finances page
  const finance = document.getElementById("view-finances");
  if (finance) {
    let money = {};
    try { money = JSON.parse(localStorage.getItem("daygem-money") || "{}") || {}; } catch { money = {}; }
    const keyOf = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    let picked = new Date();
    let month = new Date(picked.getFullYear(), picked.getMonth(), 1);

    const wrap = make("div", "money-wrap");
    const cal = make("div", "money-box money-cal");
    const calc = make("div", "money-box money-calc");
    cal.innerHTML = `<div class="money-head"><button type="button" data-step="-1" aria-label="Previous month">‹</button><strong></strong><button type="button" data-step="1" aria-label="Next month">›</button></div>
      <div class="money-grid"></div>
      <p class="money-label"></p>
      <form class="money-entry"><input type="number" min="0" step="any" placeholder="Amount in ₹" aria-label="Amount in rupees"><button type="submit">Save amount</button></form>`;
    const grid = cal.querySelector(".money-grid");
    const amount = cal.querySelector("input");

    function draw() {
      cal.querySelector("strong").textContent = month.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
      grid.replaceChildren();
      ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].forEach((day) => grid.append(make("b", "", day)));
      for (let i = 0; i < month.getDay(); i++) grid.append(make("span"));
      const last = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
      for (let n = 1; n <= last; n++) {
        const date = new Date(month.getFullYear(), month.getMonth(), n);
        const key = keyOf(date);
        const cell = make("button", key === keyOf(picked) ? "picked" : "", String(n));
        cell.type = "button";
        cell.append(make("small", "", key in money ? "₹" + money[key] : "–"));
        cell.addEventListener("click", () => { picked = date; draw(); amount.focus(); });
        grid.append(cell);
      }
      cal.querySelector(".money-label").textContent = "Money for " + picked.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
      amount.value = money[keyOf(picked)] ?? "";
    }

    cal.querySelectorAll("[data-step]").forEach((button) => button.addEventListener("click", () => {
      month = new Date(month.getFullYear(), month.getMonth() + Number(button.dataset.step), 1);
      draw();
    }));
    cal.querySelector("form").addEventListener("submit", (event) => {
      event.preventDefault();
      if (amount.value === "") delete money[keyOf(picked)];
      else money[keyOf(picked)] = Number(amount.value);
      localStorage.setItem("daygem-money", JSON.stringify(money));
      draw();
    });

    calc.innerHTML = `<h3>Calculator</h3><input type="text" inputmode="decimal" placeholder="0" aria-label="Calculation"><div class="calc-keys"></div><button type="button" class="calc-use">Put in selected date</button>`;
    const screen = calc.querySelector("input");
    const solve = () => {
      if (!/^[\d+\-*/. ]+$/.test(screen.value)) return;
      try {
        const result = Function(`return (${screen.value})`)();
        screen.value = Number.isFinite(result) ? String(Math.round(result * 100) / 100) : "Error";
      } catch { screen.value = "Error"; }
    };
    "789/456*123-C0.+=".split("").forEach((symbol) => {
      const key = make("button", "", { "/": "÷", "*": "×", "-": "−" }[symbol] || symbol);
      key.type = "button";
      if (symbol === "=") key.style.gridColumn = "1 / -1";
      key.addEventListener("click", () => {
        if (screen.value === "Error") screen.value = "";
        if (symbol === "C") screen.value = "";
        else if (symbol === "=") solve();
        else screen.value += symbol;
      });
      calc.querySelector(".calc-keys").append(key);
    });
    screen.addEventListener("keydown", (event) => { if (event.key === "Enter") solve(); });
    calc.querySelector(".calc-use").addEventListener("click", () => {
      solve();
      if (screen.value !== "" && Number(screen.value) >= 0) amount.value = screen.value;
      cal.querySelector("form").requestSubmit();
    });

    wrap.append(cal, calc);
    finance.querySelector(".view-heading").after(wrap);
    draw();
  }

  // Mood faces (moodChoices, moodLabels, updateMood and renderMood come from app.js)
  const moodBox = document.getElementById("moodChoices");
  if (moodBox) {
    moodBox.replaceChildren();
    moodChoices.length = 0;
    [["happy", "😊", "Happy"], ["steady", "😌", "Calm"], ["sad", "😢", "Sad"], ["crying", "😭", "Crying"], ["stressed", "😫", "Stressed"], ["depressed", "😞", "Depressed"]].forEach(([mood, icon, label]) => {
      moodLabels[mood] = { icon, label };
      const button = make("button", "mood-choice");
      button.type = "button";
      button.dataset.mood = mood;
      button.append(make("span", "", icon), make("small", "", label));
      button.addEventListener("click", () => updateMood("mood", mood));
      moodBox.append(button);
      moodChoices.push(button);
    });
    renderMood();
  }

  // Memories page: photos stay in this browser
  const nav = document.querySelector(".sidebar-nav");
  const container = document.getElementById("pageContainer");
  if (nav && container) {
    const link = make("button", "side-link");
    link.type = "button";
    link.dataset.viewLink = "memories";
    link.append(make("span", "", "❤"), " Memories");
    nav.append(link);
    const page = make("section", "view-page");
    page.id = "view-memories";
    page.innerHTML = `<div class="view-heading"><p class="eyebrow">MOMENTS WORTH KEEPING</p><h2>Memories</h2><p>Add a photo and a few words about that day.</p></div>
      <form class="memory-form"><input type="file" accept="image/*" required aria-label="Choose a photo"><input type="text" maxlength="200" placeholder="What made this moment special?"><button type="submit">Save memory</button></form>
      <p class="memory-status" aria-live="polite"></p><div class="memory-grid"></div>`;
    container.append(page);
    viewButtons.push(link);
    viewPages.push(page);
    link.addEventListener("click", () => showDaygemView("memories"));

    const open = () => new Promise((resolve, reject) => {
      const request = indexedDB.open("daygem-memories", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("photos", { keyPath: "id" });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const run = async (mode, action) => {
      const db = await open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction("photos", mode);
        const request = action(tx.objectStore("photos"));
        tx.oncomplete = () => { db.close(); resolve(request.result); };
        tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
      });
    };
    const form = page.querySelector("form");
    const status = page.querySelector(".memory-status");
    const gallery = page.querySelector(".memory-grid");
    async function show() {
      const items = await run("readonly", (store) => store.getAll());
      gallery.querySelectorAll("img").forEach((img) => URL.revokeObjectURL(img.src));
      gallery.replaceChildren();
      items.sort((a, b) => b.id - a.id).forEach((item) => {
        const card = make("figure", "memory-card");
        const img = make("img");
        img.src = URL.createObjectURL(item.photo);
        img.alt = item.note || "Memory photo";
        const remove = make("button", "", "Remove");
        remove.type = "button";
        remove.addEventListener("click", async () => {
          if (!confirm("Remove this memory?")) return;
          await run("readwrite", (store) => store.delete(item.id));
          show();
        });
        card.append(img, make("figcaption", "", item.note), make("small", "", new Date(item.id).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })), remove);
        gallery.append(card);
      });
    }
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const [file, note] = form.querySelectorAll("input");
      if (!file.files[0]) return;
      try {
        await run("readwrite", (store) => store.put({ id: Date.now(), photo: file.files[0], note: note.value.trim() }));
        form.reset();
        status.textContent = "Memory saved.";
        show();
      } catch { status.textContent = "Could not save this photo."; }
    });
    show();
  }

  // Keep the "Last 7 days" numbers on the Dashboard up to date
  function updateStrip() {
    const count = document.getElementById("weekMoodDays");
    const energy = document.getElementById("weekEnergyAverage");
    if (!count || !energy) return;
    document.getElementById("dashboardMoodCheckins").textContent = count.textContent;
    document.getElementById("dashboardEnergyAverage").textContent = energy.textContent;
  }
  updateStrip();
  document.querySelectorAll(".mood-choice, #energyChoices button").forEach((button) => button.addEventListener("click", updateStrip));
})();

// ===== Update 2: mood faces, page features, memories =====
(() => {
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };

  // Mood faces (moodLabels, moodChoices, updateMood, renderMood come from app.js)
  const box = document.getElementById("moodChoices");
  if (box) {
    const faces = { low: ["☁️", "Low"], wobbly: ["🤔", "Unsure"], steady: ["🙂", "Steady"], good: ["☀️", "Good"], bright: ["🤩", "Bright"], happy: ["😊", "Happy"], calm: ["😌", "Calm"], sad: ["😢", "Sad"], crying: ["😭", "Crying"], stressed: ["😫", "Stressed"], depressed: ["😞", "Depressed"] };
    const care = el("p", "mood-care");
    box.replaceChildren();
    moodChoices.length = 0;
    Object.entries(faces).forEach(([mood, [icon, label]]) => {
      moodLabels[mood] = { icon, label };
      const b = el("button", "mood-choice");
      b.type = "button";
      b.dataset.mood = mood;
      b.setAttribute("aria-label", label);
      b.append(el("span", "", icon), el("small", "", label));
      b.addEventListener("click", () => {
        updateMood("mood", mood);
        document.getElementById("dashboardMoodCheckins").textContent = document.getElementById("weekMoodDays").textContent;
        care.textContent = ["crying", "depressed", "stressed", "sad"].includes(mood)
          ? "It's okay to feel this way. Talk to someone you trust. In India, Tele-MANAS (14416) is a free helpline." : "";
      });
      box.append(b);
      moodChoices.push(b);
    });
    box.after(care);
    renderMood();
  }

  // One special feature for each list page
  const read = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) || f; } catch { return f; } };
  const marks = read("daygem-marks", {});
  const empty = {
    vision: "🌠 Your first dream is waiting to be written", reset: "🫧 A clean slate. Add your first step",
    finances: "🪙 What is your first saving goal?", travel: "🧳 No trips yet. Where does your heart want to go?",
    moving: "📦 No boxes yet. Start with one", business: "💡 Your next big idea goes here",
    home: "🕯️ Add one thing to make home cosy", growth: "🌱 Plant your first goal"
  };
  document.querySelectorAll(".module-card[data-module]").forEach((card) => {
    const name = card.dataset.module;
    const list = card.querySelector(".module-list");
    if (!list) return;
    const feature = el("div", "page-feature");
    if (["moving", "home", "business", "growth", "travel"].includes(name)) list.before(feature);

    if (name === "travel") {
      const saved = read("daygem-trip", {});
      const title = el("b"), place = el("input"), date = el("input");
      place.placeholder = "Next trip place"; place.value = saved.place || "";
      date.type = "date"; date.value = saved.date || "";
      const show = () => {
        const days = Math.ceil((new Date(date.value + "T00:00:00") - new Date().setHours(0, 0, 0, 0)) / 86400000);
        title.textContent = date.value && days >= 0 ? `✈️ ${days} days to ${place.value || "your trip"}` : "🎫 Start a trip countdown";
        localStorage.setItem("daygem-trip", JSON.stringify({ place: place.value, date: date.value }));
      };
      place.addEventListener("input", show); date.addEventListener("change", show);
      feature.append(title, el("br"), place, date); show();
    }

    const decorate = () => {
      const entries = read("daygem-module-" + name, []);
      const blank = list.querySelector(".module-empty");
      if (blank) blank.textContent = empty[name];
      let done = 0;
      list.querySelectorAll(".module-item").forEach((row, i) => {
        const id = name + entries[i]?.createdAt;
        if (!["moving", "home", "business"].includes(name)) return;
        const steps = name === "business" ? ["💭 Idea", "🛠️ Doing", "🏆 Done"] : name === "moving" ? ["Pack", "✅ Packed"] : ["Do", "✅ Done"];
        const state = marks[id] || 0;
        if (state === steps.length - 1) { done++; row.classList.add("ticked"); }
        row.querySelector(".mark")?.remove();
        row.classList.toggle("ticked", state === steps.length - 1);
        const b = el("button", "mark", steps[state]);
        b.type = "button";
        b.addEventListener("click", () => {
          marks[id] = (state + 1) % steps.length;
          localStorage.setItem("daygem-marks", JSON.stringify(marks));
          decorate();
        });
        row.querySelector(".module-remove").before(b);
      });
      if (["moving", "home", "business"].includes(name)) {
        const word = { moving: "🚚 Truck loaded", home: "🏡 Home happiness", business: "🚀 Ideas launched" }[name];
        const bar = el("div", "bar"), fill = el("i");
        fill.style.width = (entries.length ? done / entries.length * 100 : 0) + "%";
        bar.append(fill);
        feature.replaceChildren(el("b", "", `${word}: ${done} of ${entries.length}`), bar);
      }
      if (name === "growth") {
        const plants = entries.map((_, i) => ["🌱", "🌿", "🌷", "🌻", "🌳"][i % 5]).join(" ");
        feature.replaceChildren(el("b", "", "Your growth garden"), el("div", "garden", plants || "🪴"));
      }
    };
    new MutationObserver(decorate).observe(list, { childList: true });
    decorate();
  });

  // Photos, videos and voice notes on every page
  const dbReady = new Promise((ok, fail) => {
    const r = indexedDB.open("daygem-page-media", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("items", { keyPath: "id" });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
  const run = async (mode, action) => {
    const db = await dbReady;
    return new Promise((ok, fail) => {
      const tx = db.transaction("items", mode);
      const request = action(tx.objectStore("items"));
      tx.oncomplete = () => ok(request.result);
      tx.onerror = tx.onabort = () => fail(tx.error);
    });
  };
  document.querySelectorAll(".view-page:not(#view-memories)").forEach((page) => {
    const panel = el("details", "memories");
    const titles = { "view-dashboard": "My Days", "view-calendar": "Date Diary", "view-planner": "Planner Diary", "view-vision": "Dream Book", "view-capture": "Scrap Book", "view-reset": "Weekly Pages", "view-finances": "Money Diary", "view-travel": "Travel Journal", "view-moving": "New Home Diary", "view-career": "Study Journal", "view-health": "Self-care Diary", "view-business": "Idea Book", "view-home": "Home Album", "view-growth": "Growth Journal", "view-progress": "Proud Moments" };
    const covers = ["#7b2d43", "#2f4b7c", "#2f6b4f", "#7a5230", "#5b3a7a"];
    const title = titles[page.id] || "My Journal";
    panel.style.setProperty("--cover", covers[Object.keys(titles).indexOf(page.id) % covers.length] || covers[0]);
    const left = el("div", "book-page"), right = el("div", "book-page"), book = el("div", "book");
    const words = el("textarea");
    const wordsKey = "daygem-book-" + page.id;
    words.placeholder = "Dear diary…";
    words.setAttribute("aria-label", title + " writing");
    words.value = localStorage.getItem(wordsKey) || "";
    words.addEventListener("input", () => localStorage.setItem(wordsKey, words.value));
    let timer;
    const tell = (text) => {
      clearTimeout(timer);
      note.textContent = text;
      if (text) timer = setTimeout(() => { note.textContent = ""; }, 2500);
    };
    const picker = el("input"), label = el("label", "", "📷 Add photos / videos"), mic = el("button", "", "🎙️ Record voice note");
    const note = el("p"), grid = el("div", "memory-grid");
    picker.type = "file"; picker.accept = "image/*,video/*,audio/*"; picker.multiple = true; picker.hidden = true;
    label.append(picker); mic.type = "button";
    left.append(el("h3", "", title), words, label, mic, note);
    right.append(grid);
    book.append(left, right);
    panel.append(el("summary", "", "📖 " + title + " · tap to open or close"), book);
    page.append(panel);

    const show = async () => {
      const items = (await run("readonly", (s) => s.getAll())).filter((x) => x.page === page.id);
      grid.querySelectorAll("[src]").forEach((m) => URL.revokeObjectURL(m.src));
      grid.replaceChildren();
      items.forEach((item) => {
        const figure = el("figure");
        const kind = item.blob.type.split("/")[0];
        const media = el(kind === "image" ? "img" : kind === "video" ? "video" : "audio");
        media.src = URL.createObjectURL(item.blob);
        if (kind === "image") media.alt = "Memory photo"; else media.controls = true;
        const remove = el("button", "mark", "Remove");
        remove.type = "button";
        remove.addEventListener("click", async () => { await run("readwrite", (s) => s.delete(item.id)); tell(""); show(); });
        figure.append(media, remove);
        grid.append(figure);
      });
    };
    const save = async (blob) => {
      try {
        await run("readwrite", (s) => s.put({ id: Date.now() + "-" + Math.random(), page: page.id, blob }));
        tell("Saved ✔"); show();
      } catch { note.textContent = "Could not save. The file may be too large."; }
    };
    picker.addEventListener("change", async () => {
      for (const file of picker.files) await save(file);
      picker.value = "";
    });
    let recorder;
    mic.addEventListener("click", async () => {
      if (recorder?.state === "recording") return recorder.stop();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          mic.textContent = "🎙️ Record voice note";
          save(new Blob(chunks, { type: "audio/webm" }));
        };
        recorder.start();
        mic.textContent = "⏹️ Stop recording";
      } catch { note.textContent = "Please allow microphone access."; }
    });
    show();
  });
})();

// ===== Calendar markings, plans, weather stickers, GATE, timer, reminder, backup =====
// (chosenDay, shownMonth, localKey, plansFor, dayPlans, saveAllPlans, drawCalendar come from app.js)
(() => {
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const read = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) || f; } catch { return f; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const press = (text, action, cls = "pill") => {
    const b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  };

  const days = document.getElementById("calendarDays");
  const after = document.querySelector("#calendarCard .calendar-today-copy");
  const weather = document.querySelector(".weather-card");
  let marks = read("daygem-date-marks", []);

  if (days && after && weather) {
    const box = el("div", "day-marks");
    const input = el("input"), kinds = el("div", "kinds"), list = el("ul");
    input.maxLength = 60;
    input.placeholder = "Birthday, plan or something special…";
    input.setAttribute("aria-label", input.placeholder);
    box.append(input, kinds, list);
    after.after(box);

    const matches = (m, d) => m.icon === "🎂" ? m.date.slice(5) === localKey(d).slice(5) : m.date === localKey(d);
    [["🎂", "Birthday"], ["⭐", "Important"], ["📝", "Exam"], ["❤️", "Special"]].forEach(([icon, label]) => {
      kinds.append(press(`${icon} ${label}`, () => {
        marks.push({ id: Date.now(), date: localKey(chosenDay), icon, text: input.value.trim() || label });
        write("daygem-date-marks", marks);
        input.value = "";
        draw(); remind();
      }));
    });
    kinds.append(press("📌 Plan", () => {
      const note = input.value.trim();
      if (!note) return input.focus();
      const key = localKey(chosenDay);
      dayPlans[key] = [...plansFor(key), { id: "plan-" + Date.now(), note, time: "" }];
      saveAllPlans();
      input.value = "";
      drawCalendar();
    }));

    // Weather stickers
    const sky = el("div", "sky"), big = el("div", "big"), choices = el("div");
    const skies = read("daygem-sky", {});
    const types = [["☀️", "Sunny"], ["☁️", "Cloudy"], ["🌬️", "Windy"], ["🌧️", "Rainy"], ["⛈️", "Thunderstorm"]];
    types.forEach(([icon, label]) => {
      const b = press(icon, () => {
        const key = localKey(chosenDay);
        if (skies[key] === label) delete skies[key]; else skies[key] = label;
        write("daygem-sky", skies);
        draw();
      }, "");
      b.title = label;
      b.setAttribute("aria-label", label);
      choices.append(b);
    });
    sky.append(el("b", "", "How was the sky?"), big, choices);
    weather.append(sky);

    function row(text, onRemove) {
      const item = el("li");
      item.append(el("span", "", text), press("🌟 Remove", onRemove));
      list.append(item);
    }
    function draw() {
      days.querySelectorAll(".calendar-day").forEach((cell, i) => {
        cell.querySelectorAll(".day-mark-icon").forEach((n) => n.remove());
        const date = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), i + 1);
        const found = marks.find((m) => matches(m, date));
        const icon = found ? found.icon : plansFor(localKey(date)).length ? "📌" : "";
        if (icon) cell.append(el("span", "day-mark-icon", icon));
        const weatherPick = types.find(([, label]) => label === skies[localKey(date)]);
        if (weatherPick) cell.append(el("span", "day-mark-icon day-sky", weatherPick[0]));
      });
      const key = localKey(chosenDay);
      list.replaceChildren();
      marks.filter((m) => matches(m, chosenDay)).forEach((m) => row(`${m.icon} ${m.text}`, () => {
        marks = marks.filter((o) => o.id !== m.id);
        write("daygem-date-marks", marks);
        draw(); remind();
      }));
      plansFor(key).forEach((plan) => row(`📌 ${plan.note}`, () => {
        const rest = plansFor(key).filter((p) => p.id !== plan.id);
        if (rest.length) dayPlans[key] = rest; else delete dayPlans[key];
        saveAllPlans();
        drawCalendar();
      }));
      const found = types.find(([, label]) => label === skies[key]);
      big.textContent = found ? found[0] : "🌈";
      [...choices.children].forEach((b) => b.classList.toggle("on", b.title === skies[key]));
    }
    new MutationObserver(draw).observe(days, { childList: true });
    draw();
  }

  // Birthday reminder on the Dashboard
  const reminder = el("p", "reminder");
  document.querySelector("#view-dashboard .dashboard-summary")?.before(reminder);
  function remind() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const next = marks.filter((m) => m.icon === "🎂").map((m) => {
      const [, month, day] = m.date.split("-").map(Number);
      const when = new Date(today.getFullYear(), month - 1, day);
      if (when < today) when.setFullYear(when.getFullYear() + 1);
      return { text: m.text, left: Math.round((when - today) / 86400000) };
    }).sort((a, b) => a.left - b.left)[0];
    reminder.textContent = !next ? "🎂 Mark a birthday in the Calendar to get reminders here."
      : next.left === 0 ? `🎉 Today: ${next.text}!` : `🎂 ${next.text} in ${next.left} day${next.left === 1 ? "" : "s"}`;
  }
  remind();
  document.querySelector('[data-view-link="dashboard"]')?.addEventListener("click", remind);

  // GATE planner page with focus timer and backup
  const nav = document.querySelector(".sidebar-nav");
  const container = document.getElementById("pageContainer");
  if (!nav || !container) return;
  const link = el("button", "side-link");
  link.type = "button";
  link.dataset.viewLink = "gate";
  link.append(el("span", "", "◎"), " GATE planner");
  nav.append(link);
  const page = el("section", "view-page");
  page.id = "view-gate";
  page.innerHTML = `<div class="view-heading"><p class="eyebrow">ONE TOPIC AT A TIME</p><h2>GATE planner</h2><p>ECE subjects, exam countdown and focus time.</p></div>`;
  container.append(page);
  viewButtons.push(link);
  viewPages.push(page);
  link.addEventListener("click", () => showDaygemView("gate"));

  // Countdown
  const count = el("div", "gate-box"), title = el("h3"), date = el("input");
  date.type = "date";
  date.setAttribute("aria-label", "GATE exam date");
  date.value = localStorage.getItem("daygem-gate-date") || "";
  const countdown = () => {
    const left = Math.round((new Date(date.value + "T00:00:00") - new Date().setHours(0, 0, 0, 0)) / 86400000);
    title.textContent = !date.value ? "◷ Pick your GATE exam date" : left > 0 ? `◷ ${left} days to GATE` : left === 0 ? "✦ Exam day. All the best!" : "◷ Pick your next exam date";
  };
  date.addEventListener("change", () => { localStorage.setItem("daygem-gate-date", date.value); countdown(); });
  count.append(title, date);
  countdown();

  // Focus timer
  const timer = el("div", "gate-box"), face = el("div", "clock-big"), total = el("p");
  total.style.textAlign = "center";
  const log = read("daygem-focus", {});
  let minutes = 25, left = 1500, end = 0, tick = 0;
  // Study bouquet: every 60 focused minutes blooms one flower
  const vase = el("div", "bouquet"), next = el("p");
  next.style.textAlign = "center";
  let drawn = -1;
  const ring = (n, shape, start = 0) => Array.from({ length: n }, (_, i) => shape(start + i * 360 / n)).join("");
  const petal = (d, fill, angle = 0, edge = "none") => `<path d="${d}" transform="rotate(${angle})" fill="url(#${fill})" stroke="${edge}" stroke-width=".6"/>`;
  const shade = (id, from, to) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="24"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></radialGradient>`;
  const paints = `<defs>${shade("fRose", "#8e0f2e", "#f0506e")}${shade("fMari", "#e8590c", "#ffc53d")}${shade("fDaisy", "#e9e4d4", "#ffffff")}${shade("fSun", "#f08c00", "#ffe04a")}${shade("fLily", "#ffc9de", "#fffafc")}${shade("fCherry", "#f783ac", "#ffe3ec")}${shade("fHib", "#a4001d", "#ff6b6b")}${shade("fBlue", "#3b5bdb", "#a5d8ff")}${shade("fViolet", "#6741d9", "#d0bfff")}${shade("fLotus", "#f06595", "#fff0f6")}</defs>`;
  const blooms = [
    // Rose
    () => ring(5, (a) => petal("M0 0C-17-3-17-19-5-19Q0-16 5-19C17-19 17-3 0 0Z", "fRose", a, "#a3123a"))
      + ring(4, (a) => petal("M0 1C-12-2-11-13 0-12C11-13 12-2 0 1Z", "fRose", a, "#ffa8b8"), 40)
      + `<path d="M-5 1C-7-7 6-9 6-1C6 5-3 5-3 0C-3-3 2-4 3-1" fill="none" stroke="#6d0a22" stroke-width="1.6" stroke-linecap="round"/>`,
    // Marigold
    () => ring(14, (a) => petal("M0-6C-7-10-8-19-3-18Q0-21 3-18C8-19 7-10 0-6Z", "fMari", a, "#e8590c"))
      + ring(10, (a) => petal("M0-3C-5-6-6-13-2-12Q0-15 2-12C6-13 5-6 0-3Z", "fMari", a, "#ffc078"), 18)
      + ring(6, (a) => petal("M0 0C-4-2-4-8 0-7C4-8 4-2 0 0Z", "fMari", a, "#e8590c")),
    // Daisy
    () => ring(16, (a) => petal("M0-4C-4-9-4-19 0-20C4-19 4-9 0-4Z", "fDaisy", a, "#b9b3a0"))
      + `<circle r="6.5" fill="#f5b301" stroke="#c98a00"/>`,
    // Sunflower
    () => ring(14, (a) => petal("M0-6Q-6-13 0-22Q6-13 0-6Z", "fSun", a, "#d97706"))
      + `<circle r="9" fill="#5c3310"/><circle r="6" fill="none" stroke="#a66a2c" stroke-width="2" stroke-dasharray="1.5 2"/>`,
    // Lily
    () => ring(6, (a) => petal("M0 0C-8-5-8-14 0-23C8-14 8-5 0 0Z", "fLily", a, "#e588ad") + `<path d="M0-4V-15" transform="rotate(${a})" stroke="#e0669a" stroke-width=".8"/>`)
      + ring(5, (a) => `<path d="M0 0V-10" transform="rotate(${a})" stroke="#7a9b3a" stroke-width=".9"/><circle cy="-10" r="1.6" fill="#b45309" transform="rotate(${a})"/>`, 30),
    // Cherry blossom
    () => ring(5, (a) => petal("M0 0C-13-4-13-18-4-18L0-14L4-18C13-18 13-4 0 0Z", "fCherry", a, "#e8709b"))
      + ring(7, (a) => `<path d="M0 0V-7" transform="rotate(${a})" stroke="#c2255c" stroke-width=".7"/><circle cy="-7" r="1.2" fill="#f59f00" transform="rotate(${a})"/>`),
    // Hibiscus
    () => ring(5, (a) => petal("M0 0C-15-6-16-20-6-19Q0-22 6-19C16-20 15-6 0 0Z", "fHib", a, "#8a0018"))
      + `<path d="M0 0Q5-6 11-14" fill="none" stroke="#ffd43b" stroke-width="2" stroke-linecap="round"/><circle cx="11" cy="-14" r="2.6" fill="#fab005"/><circle cx="8" cy="-8" r="1.3" fill="#fab005"/>`,
    // Blue bloom
    () => ring(5, (a) => petal("M0 0C-12-5-12-18 0-18C12-18 12-5 0 0Z", "fBlue", a, "#364fc7"))
      + `<circle r="5" fill="#fff"/><circle r="3" fill="#fcc419"/>`,
    // Violet aster
    () => ring(18, (a) => petal("M0-3C-3-8-3-18 0-19C3-18 3-8 0-3Z", "fViolet", a, "#7048e8"))
      + `<circle r="6" fill="#fcc419" stroke="#e8920c"/>`,
    // Lotus
    () => ring(8, (a) => petal("M0 0C-9-6-7-15 0-21C7-15 9-6 0 0Z", "fLotus", a, "#d6467f"))
      + ring(6, (a) => petal("M0 0C-6-4-5-10 0-14C5-10 6-4 0 0Z", "fLotus", a, "#d6467f"), 22)
      + `<circle r="4" fill="#ffd43b"/>`
  ];
  const flowerNames = ["Rose", "Marigold", "Daisy", "Sunflower", "Lily", "Cherry", "Hibiscus", "Blue bloom", "Aster", "Lotus"];
  const leafKinds = [
    ["Classic", `<path d="M0 0C6-7 17-8 28 0C17 8 6 7 0 0Z" fill="#679a52" stroke="#4c7a3f" stroke-width=".8"/><path d="M0 0H22" stroke="#4c7a3f" stroke-width=".9"/>`],
    ["Round", `<path d="M0 0H8" stroke="#5c8d78" stroke-width="1.5"/><circle cx="16" r="9" fill="#8fbfa8" stroke="#5c8d78"/><path d="M8 0H21" stroke="#5c8d78" stroke-width=".9"/>`],
    ["Fern", `<path d="M0 0H30" stroke="#3f6d3a" stroke-width="1.4"/>` + [6, 13, 20].map((x) => `<path d="M${x} 0q2-9 10-9q-2 8-10 9q2 9 10 9q-2-8-10-9Z" fill="#5f9455"/>`).join("")],
    ["Heart", `<path d="M0 0H6" stroke="#4c7a3f" stroke-width="1.5"/><path d="M6 0C8-11 22-12 20-3Q24-1 29 0Q24 1 20 3C22 12 8 11 6 0Z" fill="#7cb342" stroke="#558b2f" stroke-width=".8"/>`]
  ];
  const choice = read("daygem-bouquet", {});
  if (!Array.isArray(choice.flowers) || !choice.flowers.length) choice.flowers = [0, 1, 2, 3, 4, 5];
  if (!leafKinds[choice.leaf]) choice.leaf = 0;
  // Each stem is a curve from the flower down into the pot; its leaf starts on that curve
  const stemWithLeaf = ([x, y], i) => {
    const bx = 150 + (x - 150) * 0.08, by = 182, cx = 150 + (x - 150) * 0.3, cy = 138;
    const at = (t, p, q, r) => (1 - t) ** 2 * p + 2 * (1 - t) * t * q + t * t * r;
    const t = [0.5, 0.38, 0.6][i % 3];
    const lx = at(t, bx, cx, x), ly = at(t, by, cy, y);
    const up = Math.atan2(at(t + 0.05, by, cy, y) - ly, at(t + 0.05, bx, cx, x) - lx) * 180 / Math.PI;
    const side = x < 150 ? -1 : x > 150 ? 1 : i % 2 ? 1 : -1;
    return `<path d="M${bx} ${by}Q${cx} ${cy} ${x} ${y}" fill="none" stroke="#4c7a3f" stroke-width="2.6" stroke-linecap="round"/>`
      + `<g transform="translate(${lx} ${ly}) rotate(${up + side * 38})">${leafKinds[choice.leaf][1]}</g>`;
  };
  const pot = `<ellipse cx="132" cy="229" rx="11" ry="5" fill="var(--accent)"/><ellipse cx="168" cy="229" rx="11" ry="5" fill="var(--accent)"/>`
    + `<path d="M115 168C97 188 101 228 132 229H168C199 228 203 188 185 168Z" class="wrap"/>`
    + `<rect x="106" y="158" width="88" height="15" rx="7.5" class="wrap"/>`
    + `<path d="M128 197q6-7 12 0M160 197q6-7 12 0M141 206q9 10 18 0" fill="none" stroke="#4a2c2a" stroke-width="2.6" stroke-linecap="round"/>`
    + `<ellipse cx="124" cy="207" rx="7" ry="4.5" fill="#ff8fab" opacity=".75"/><ellipse cx="176" cy="207" rx="7" ry="4.5" fill="#ff8fab" opacity=".75"/>`
    + `<path d="M150 165C136 152 128 160 134 168S148 168 150 165C152 168 160 176 166 168S164 152 150 165Z" fill="var(--accent)"/><circle cx="150" cy="165" r="4" fill="#fff" stroke="var(--accent)" stroke-width="2"/>`;
  const grow = () => {
    const minutesDone = Object.values(log).reduce((a, b) => a + b, 0);
    next.textContent = `Next flower in ${60 - minutesDone % 60} minutes`;
    const flowers = Math.floor(minutesDone / 60);
    if (flowers === drawn) return;
    drawn = flowers;
    const inBouquet = flowers && ((flowers - 1) % 12) + 1;
    const spots = [[150,55],[110,70],[190,70],[130,32],[170,32],[75,95],[225,95],[150,95],[92,45],[208,45],[115,108],[185,108]];
    const shown = spots.slice(0, inBouquet);
    const parts = shown.map(stemWithLeaf).join("") + shown.map(([x, y], i) => `<g transform="translate(${x} ${y})">${blooms[choice.flowers[i % choice.flowers.length]]()}</g>`).join("");
    vase.innerHTML = `<svg viewBox="0 0 300 235" role="img" aria-label="Study bouquet with ${inBouquet} flowers">${paints}${parts}${pot}</svg><p>${flowers ? `${flowers} flower${flowers === 1 ? "" : "s"} bloomed · bouquet ${Math.ceil(flowers / 12)}` : "Study for 1 hour to bloom your first flower"}</p>`;
  };
  const show = () => {
    grow();
    face.textContent = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
    total.textContent = `Focused today: ${log[localKey(new Date())] || 0} minutes`;
  };
  const stop = () => { clearInterval(tick); tick = 0; start.textContent = "▶ Start"; };
  const start = press("▶ Start", () => {
    if (tick) return stop();
    if (!left) left = minutes * 60;
    end = Date.now() + left * 1000;
    start.textContent = "⏸ Pause";
    tick = setInterval(() => {
      left = Math.max(0, Math.round((end - Date.now()) / 1000));
      if (!left) {
        stop();
        log[localKey(new Date())] = (log[localKey(new Date())] || 0) + minutes;
        write("daygem-focus", log);
        alert("✿ Focus session done. Take a short break.");
      }
      show();
    }, 500);
  });
  const lengths = el("div", "row"), controls = el("div", "row");
  [25, 45, 60].forEach((m) => lengths.append(press(`${m} min`, () => { stop(); minutes = m; left = m * 60; show(); })));
  controls.append(start, press("↺ Reset", () => { stop(); left = minutes * 60; show(); }));
  const fresh = el("div", "row");
  fresh.style.justifyContent = "center";
  fresh.append(press("↺ Restart bouquet", () => {
    if (!confirm("Start a new bouquet? This clears all your saved focus time.")) return;
    Object.keys(log).forEach((day) => delete log[day]);
    write("daygem-focus", log);
    drawn = -1;
    show();
  }));
  const chooser = el("div"), flowerRow = el("div", "row"), leafRow = el("div", "row");
  flowerRow.style.justifyContent = leafRow.style.justifyContent = "center";
  const heading = (text) => { const h = el("p", "", text); h.style.textAlign = "center"; return h; };
  const option = (box, art, name, action) => {
    const b = press("", action);
    b.innerHTML = `<svg width="40" height="40" viewBox="${box}" aria-hidden="true">${paints}${art}</svg><br>${name}`;
    return b;
  };
  const mark = (b, on) => {
    b.setAttribute("aria-pressed", on);
    b.style.borderWidth = on ? "3px" : "1px";
    b.style.background = on ? "var(--card)" : "";
    b.style.borderRadius = "18px";
  };
  const redraw = () => {
    write("daygem-bouquet", choice);
    [...flowerRow.children].forEach((b, i) => mark(b, choice.flowers.includes(i)));
    [...leafRow.children].forEach((b, i) => mark(b, choice.leaf === i));
    drawn = -1;
    show();
  };
  blooms.forEach((bloom, i) => flowerRow.append(option("-24 -24 48 48", bloom(), flowerNames[i], () => {
    if (!choice.flowers.includes(i)) choice.flowers.push(i);
    else if (choice.flowers.length > 1) choice.flowers = choice.flowers.filter((n) => n !== i);
    redraw();
  })));
  leafKinds.forEach(([name, art], i) => leafRow.append(option("-2 -18 36 36", art, name, () => { choice.leaf = i; redraw(); })));
  chooser.append(heading("Choose your flowers (tap to add or remove)"), flowerRow, heading("Choose your leaf"), leafRow);
  timer.append(el("h3", "", "❀ Focus timer"), lengths, face, controls, total, vase, next, fresh, chooser);
  redraw();

  // Subject progress
  const subjects = el("div", "gate-box"), body = el("div");
  const done = read("daygem-gate", {});
  const names = ["Engineering Mathematics", "Networks, Signals and Systems", "Electronic Devices", "Analog Circuits", "Digital Circuits", "Control Systems", "Communications", "Electromagnetics", "General Aptitude"];
  const steps = ["Notes", "Concepts", "Practice", "Old papers", "Revision"];
  const drawSubjects = () => {
    body.replaceChildren();
    names.forEach((name) => {
      const part = el("div", "subject"), pills = el("div", "row"), meter = el("div", "meter"), fill = el("i");
      const finished = done[name] || [];
      steps.forEach((step) => pills.append(press(step, () => {
        done[name] = finished.includes(step) ? finished.filter((s) => s !== step) : [...finished, step];
        write("daygem-gate", done);
        drawSubjects();
      }, finished.includes(step) ? "pill on" : "pill")));
      fill.style.width = finished.length * 20 + "%";
      meter.append(fill);
      part.append(el("b", "", `${name} · ${finished.length * 20}%`), meter, pills);
      body.append(part);
    });
  };
  subjects.append(el("h3", "", "✦ Subjects"), body);
  drawSubjects();

  // Backup and restore (text data, photos and voice notes)
  const stores = [["daygem-voice-journal", "voiceNotes"], ["daygem-memories", "photos"], ["daygem-page-media", "items"]];
  const openDb = (name) => new Promise((ok, fail) => {
    const r = indexedDB.open(name);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
  const request = (r) => new Promise((ok, fail) => { r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error); });
  const toText = (blob) => new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(blob); });
  const backup = el("div", "gate-box"), note = el("p"), picker = el("input");
  picker.type = "file";
  picker.accept = ".json";
  picker.hidden = true;
  const save = async () => {
    try {
      const data = { local: {}, media: [] };
      Object.keys(localStorage).filter((k) => k.startsWith("daygem-")).forEach((k) => data.local[k] = localStorage.getItem(k));
      for (const [name, store] of stores) {
        const db = await openDb(name);
        const items = await request(db.transaction(store).objectStore(store).getAll());
        for (const item of items) {
          for (const key of ["blob", "photo"]) if (item[key]) item[key] = await toText(item[key]);
          data.media.push({ name, store, item });
        }
        db.close();
      }
      const a = el("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
      a.download = `daygem-backup-${localKey(new Date())}.json`;
      a.click();
      note.textContent = "Backup downloaded ✔";
    } catch { note.textContent = "Backup failed."; }
  };
  picker.addEventListener("change", async () => {
    if (!picker.files[0] || !confirm("Restore this backup? It will overwrite matching data.")) return;
    try {
      const data = JSON.parse(await picker.files[0].text());
      for (const { name, store, item } of data.media) {
        for (const key of ["blob", "photo"]) if (item[key]) item[key] = await (await fetch(item[key])).blob();
        const db = await openDb(name);
        await request(db.transaction(store, "readwrite").objectStore(store).put(item));
        db.close();
      }
      Object.entries(data.local).forEach(([k, v]) => localStorage.setItem(k, v));
      location.reload();
    } catch { note.textContent = "That file could not be restored."; }
  });
  const buttons = el("div", "row");
  buttons.append(press("↓ Download backup", save), press("↑ Restore backup", () => picker.click()));
  backup.append(el("h3", "", "✧ Keep your data safe"), buttons, picker, note);

  page.append(count, timer, subjects, backup);
})();

// Share GATE progress with Daygem Guide, only when tapped (sendCoachMessage comes from app.js)
(() => {
  const prompts = document.querySelector(".coach-prompts");
  if (!prompts) return;
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Share my GATE progress";
  button.addEventListener("click", () => {
    const done = read("daygem-gate"), focus = read("daygem-focus");
    const names = ["Engineering Mathematics", "Networks, Signals and Systems", "Electronic Devices", "Analog Circuits", "Digital Circuits", "Control Systems", "Communications", "Electromagnetics", "General Aptitude"];
    const progress = names.map((n) => `${n} ${(done[n] || []).length * 20}%`).join(", ");
    const date = localStorage.getItem("daygem-gate-date");
    const left = date ? Math.round((new Date(date + "T00:00:00") - new Date().setHours(0, 0, 0, 0)) / 86400000) : -1;
    const total = Object.values(focus).reduce((a, b) => a + b, 0);
    const today = focus[localKey(new Date())] || 0;
    sendCoachMessage(`My GATE progress: ${progress}. ${left >= 0 ? `Days to exam: ${left}.` : "Exam date not set."} Study time today: ${today} minutes, total: ${total} minutes. What should I study next?`);
  });
  prompts.append(button);
})();

const FULL_STORY = true;          // true = puri kahani ek saath
const DEFAULT_CITY = "Surat";     // weather me city na bole to yahi use hoga

// ---------- STATE ----------
let stories = null;               // stories.json ek baar load hogi
let current = null;               // { story, index } (FULL_STORY false ho tab kaam aata hai)
let lastIntent = null;            // pichhla intent, "aur" jaise follow-up ke liye

const STORAGE_KEY = "storybot_memory";

function loadMemory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { name: null, todos: [] };
  } catch {
    return { name: null, todos: [] };
  }
}
function saveMemory() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
}
let memory = loadMemory();

// ---------- HELPERS ----------
async function loadStories() {
  if (stories === null) {
    const res = await fetch("/stories.json");
    if (!res.ok) throw new Error("stories.json load nahi hui, status: " + res.status);
    const text = await res.text();
    if (text.trim() === "") throw new Error("stories.json khaali hai.");
    stories = JSON.parse(text);
  }
  return stories;
}

function normalize(text) {
  return text.toLowerCase().replace(/[?!.,]/g, " ").replace(/\s+/g, " ").trim();
}

function hasAny(t, words) {
  return words.some((w) => t.includes(w));
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function calculate(expr) {
  // sirf numbers aur + - * / ( ) . % allowed. Baaki kuch bhi aaya to reject.
  if (!/^[\d\s+\-*/().%]+$/.test(expr)) return null;
  try {
    const result = Function('"use strict"; return (' + expr + ")")();
    return Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

const JOKES = [
  "Teacher: Tum late kyun aaye? Student: Sir, signal pe board tha 'School Ahead, Go Slow'.",
  "Pappu ne WiFi password pucha. Dost bola: 'pappu123'. Pappu: 'Itna aasaan?' Dost: 'Haan, tumhare liye hi rakha tha.'",
  "Doctor: Aapko aaram chahiye. Patient: Par doctor sahab, meri wife bolti hai kaam karo. Doctor: Phir wahi sunna padega.",
  "Programmer ki biwi boli: Doodh lete aana, aur agar ande dikhe to 6 lena. Wo 6 doodh le aaya. Kyunki ande dikhe the.",
  "Chai aur code me ek cheez common hai: dono thande ho jaayein to koi pasand nahi karta.",
];

const WEATHER_STOP_WORDS = [
  "weather", "mausam", "मौसम", "in", "of", "ka", "ki", "ke", "kaisa", "hai",
  "batao", "btao", "today", "aaj", "kya", "how", "is", "the", "me",
];

// ---------- INTENTS ----------
// Har intent = { name, test(t, raw), run(t, raw) }. Order important hai: pehla match jeetega.
const intents = [
  {
    name: "next",
    test: (t) => ["aage", "आगे"].includes(t) || (t === "aur" && lastIntent === "story"),
    run: () => {
      if (!current) return "Pehle kahani shuru karo. 'kahani sunao' likho.";
      current.index += 1;
      if (current.index >= current.story.content.length) {
        current = null;
        return "Kahani khatam. Nayi kahani ke liye 'kahani sunao' likho.";
      }
      return current.story.content[current.index];
    },
  },
  {
    name: "joke-again",
    test: (t) => t === "aur" && lastIntent === "joke",
    run: () => pick(JOKES),
  },
  {
    name: "greeting",
    test: (t) =>
      t.split(" ").some((w) => ["hi", "hii", "hello", "hey", "namaste", "namaskar", "नमस्ते"].includes(w)),
    run: () =>
      memory.name
        ? `Namaste ${memory.name}! Kahani, joke, time, calculator, todo ya mausam, bolo kya chahiye?`
        : "Namaste! Main kahani, joke, time, calculator, todo aur mausam sab sambhal leta hoon. Apna naam batao: 'mera naam ___ hai'.",
  },
  {
    name: "set-name",
    test: (t) => /(mera naam|my name is)\s+\S+/.test(t),
    run: (t, raw) => {
      const m = normalize(raw).match(/(?:mera naam|my name is)\s+([a-z\u0900-\u097F]+)/);
      const name = m[1].charAt(0).toUpperCase() + m[1].slice(1);
      memory.name = name;
      saveMemory();
      return `Theek hai ${name}, ab main tumhara naam yaad rakhunga.`;
    },
  },
  {
    name: "ask-name",
    test: (t) => hasAny(t, ["mera naam kya", "who am i", "main kaun"]),
    run: () => (memory.name ? `Tumhara naam ${memory.name} hai.` : "Abhi tumne naam bataya nahi. 'mera naam ___ hai' likho."),
  },
  {
    name: "time",
    test: (t) => hasAny(t, ["time", "samay", "baj gaye", "baj raha", "kitne baje", "समय"]),
    run: () => "Abhi samay hai: " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }),
  },
  {
    name: "date",
    test: (t) => hasAny(t, ["date", "tarikh", "aaj kya din", "today's date", "तारीख"]),
    run: () =>
      "Aaj ki tarikh: " +
      new Date().toLocaleDateString("hi-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  },
  {
    name: "todo",
    test: (t) => /^(todo|task)\b/.test(t),
    run: (t) => {
      const add = t.match(/^(?:todo|task)\s+add\s+(.+)$/);
      const done = t.match(/^(?:todo|task)\s+done\s+(\d+)$/);

      if (add) {
        memory.todos.push(add[1]);
        saveMemory();
        return `Add ho gaya: "${add[1]}". Total tasks: ${memory.todos.length}`;
      }
      if (done) {
        const i = Number(done[1]) - 1;
        if (i < 0 || i >= memory.todos.length) return "Aisa number list me nahi hai.";
        const removed = memory.todos.splice(i, 1)[0];
        saveMemory();
        return `Done: "${removed}"`;
      }
      if (t.includes("clear")) {
        memory.todos = [];
        saveMemory();
        return "Saari todo list saaf kar di.";
      }
      if (memory.todos.length === 0) return "Todo list khaali hai. 'todo add doodh lana' likho.";
      return "Tumhari todo list:\n" + memory.todos.map((x, i) => `${i + 1}. ${x}`).join("\n");
    },
  },
  {
    name: "calc",
    test: (t) => /\d\s*[+\-*/x×÷%]\s*\d/.test(t),
    run: (t) => {
      const cleaned = t
        .replace(/(\d)\s*[x×]\s*(\d)/g, "$1*$2")
        .replace(/÷/g, "/");
      const m = cleaned.match(/[\d\s+\-*/().%]+/g);
      const expr = m ? m.sort((a, b) => b.length - a.length)[0].trim() : "";
      const result = calculate(expr);
      return result === null ? "Ye calculation samajh nahi aayi. Example: '12 * (3 + 4)'" : `${expr} = ${result}`;
    },
  },
  {
    name: "weather",
    test: (t) => hasAny(t, ["weather", "mausam", "मौसम"]),
    run: async (t) => {
      const city = t.split(" ").filter((w) => !WEATHER_STOP_WORDS.includes(w)).join(" ") || DEFAULT_CITY;

      const geoRes = await fetch(
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" + encodeURIComponent(city)
      );
      const { results } = await geoRes.json();   // json() object return karta hai, isliye { } destructuring
      if (!results || results.length === 0) return `"${city}" naam ka shehar nahi mila.`;

      const { latitude, longitude, name } = results[0];
      const wRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const { current_weather } = await wRes.json();
      return `${name} me abhi temperature ${current_weather.temperature}°C hai aur hawa ${current_weather.windspeed} km/h ki chal rahi hai.`;
    },
  },
  {
    name: "joke",
    test: (t) => hasAny(t, ["joke", "chutkula", "hasao", "मज़ाक", "चुटकुला"]),
    run: () => pick(JOKES),
  },
  {
    name: "categories",
    test: (t) => t === "categories",
    run: async () => {
      const all = await loadStories();
      return "Categories: " + [...new Set(all.map((s) => s.category))].join(", ");
    },
  },
  {
    name: "story",
    test: (t) => hasAny(t, ["kahani", "story", "sunao", "कहानी", "सुनाओ", "darawni", "horror"]) || false,
    run: async (t) => {
      const all = await loadStories();
      const padded = " " + t + " ";
      const matched = all.filter((s) => padded.includes(" " + s.category + " "));
      const list = matched.length > 0 ? matched : all;
      const story = pick(list);

      if (FULL_STORY) {
        current = null;
        return `${story.title}\n\n${story.content.join("\n\n")}`;
      }
      current = { story, index: 0 };
      return `${story.title}\n\n${story.content[0]}\n\n(Aage sunne ke liye 'aage' likho)`;
    },
  },
  {
    name: "help",
    test: (t) => hasAny(t, ["help", "madad", "kya kar sakte", "what can you do"]),
    run: () =>
      "Main ye kar sakta hoon:\n" +
      "• kahani sunao / haveli ki kahani\n• joke\n• time, date\n• 12*(3+4) jaisi calculation\n" +
      "• todo add <kaam>, todo list, todo done 1, todo clear\n• weather Mumbai\n• mera naam ___ hai",
  },
];

// ---------- ROUTER ----------
async function getResponseAsync(text) {
  const t = normalize(text);
  if (t === "") return "Kuch likho to sahi!";

  try {
    for (const intent of intents) {
      if (intent.test(t, text)) {
        lastIntent = intent.name.startsWith("joke") ? "joke" : intent.name;
        return await intent.run(t, text);
      }
    }
  } catch (err) {
    return "Kuch gadbad ho gayi: " + err.message;
  }

  lastIntent = null;
  return "Ye mujhe samajh nahi aaya. 'help' likho to bataunga ki main kya kya kar sakta hoon.";
}

export const StoryBot = { getResponseAsync };
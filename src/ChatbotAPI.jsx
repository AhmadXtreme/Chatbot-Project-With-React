// Improved chatbot: more responses, keyword matching, typo tolerance, simple math.
// Same API as the original: Chatbot.getResponse(), getResponseAsync(), addResponses()
 
const pick = (list) => list[Math.floor(Math.random() * list.length)];
 
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];
 
// Each entry: phrases that trigger it + reply (string, array of strings, or function).
const entries = [
  {
    phrases: ['hello', 'hi', 'hey', 'namaste', 'hii', 'hola'],
    reply: ['Hello! How can I help you?', 'Hi there! What can I do for you?', 'Hey! Ask me anything.'],
  },
  {
    phrases: ['good morning'],
    reply: 'Good morning! Hope you have a great day ahead!',
  },
  {
    phrases: ['good afternoon'],
    reply: 'Good afternoon! How can I help?',
  },
  {
    phrases: ['good evening'],
    reply: 'Good evening! What can I do for you?',
  },
  {
    phrases: ['good night'],
    reply: 'Good night! Sleep well and see you tomorrow.',
  },
  {
    phrases: ['how are you', 'how are you doing', 'whats up', 'how do you do'],
    reply: ["I'm doing great! How can I help you?", "All good here! What about you?"],
  },
  {
    phrases: ['your name', 'who are you', 'what are you'],
    reply: "I'm a simple chatbot built with React. You can ask me for jokes, dates, math and more!",
  },
  {
    phrases: ['who made you', 'who created you', 'who built you'],
    reply: 'I was built by a developer who is learning React. You are chatting with their project!',
  },
  {
    phrases: ['how old are you', 'your age'],
    reply: 'I was born the moment this code was written, so I am very young.',
  },
  {
    phrases: ['help', 'what can you do', 'commands', 'features'],
    reply:
      'I can: flip a coin, roll a dice, tell the date, time, day, year, tell a joke, a fun fact, a motivational quote, give a random number, do simple math (like 12 * 5), and explain React, JavaScript, HTML, CSS and useState.',
  },
  {
    phrases: ['flip a coin', 'toss a coin', 'coin toss', 'coin'],
    reply: () => (Math.random() < 0.5 ? 'Sure! You got heads' : 'Sure! You got tails'),
  },
  {
    phrases: ['roll a dice', 'roll dice', 'roll a die', 'dice'],
    reply: () => `Sure! You got ${Math.floor(Math.random() * 6) + 1}`,
  },
  {
    phrases: ['random number'],
    reply: () => `Your random number is ${Math.floor(Math.random() * 100) + 1} (between 1 and 100)`,
  },
  {
    phrases: ['what is the date today', 'date today', 'todays date', 'date', 'today'],
    reply: () => {
      const now = new Date();
      return `Today is ${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
    },
  },
  {
    phrases: ['what time', 'current time', 'time now', 'time'],
    reply: () => `It is ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} right now`,
  },
  {
    phrases: ['what day', 'which day', 'day today'],
    reply: () => `Today is ${DAYS[new Date().getDay()]}`,
  },
  {
    phrases: ['what year', 'current year'],
    reply: () => `The year is ${new Date().getFullYear()}`,
  },
  {
    phrases: ['joke', 'make me laugh', 'funny'],
    reply: [
      'Why do programmers prefer dark mode? Because light attracts bugs!',
      'Why did the developer go broke? Because he used up all his cache.',
      'There are 10 types of people: those who understand binary and those who do not.',
      'A SQL query walks into a bar, goes up to two tables and asks: "Can I join you?"',
      'Why was the JavaScript developer sad? Because he did not know how to null his feelings.',
    ],
  },
  {
    phrases: ['fun fact', 'fact', 'tell me something'],
    reply: [
      'Honey never spoils. Edible honey has been found in ancient Egyptian tombs.',
      'Octopuses have three hearts and blue blood.',
      'The first computer bug was an actual moth found in a computer in 1947.',
      'JavaScript was created in just 10 days in 1995.',
      'A day on Venus is longer than a year on Venus.',
    ],
  },
  {
    phrases: ['quote', 'motivate', 'motivation', 'inspire', 'inspiration'],
    reply: [
      'Small steps every day lead to big results.',
      'The best time to start was yesterday. The next best time is now.',
      'Mistakes are proof that you are trying.',
      'Do not watch the clock; do what it does. Keep going.',
      'Every expert was once a beginner.',
    ],
  },
  {
    phrases: ['weather', 'temperature', 'rain'],
    reply: 'I cannot check live weather, but your phone weather app or a weather website will tell you.',
  },
  {
    phrases: ['i love you', 'love you'],
    reply: 'That is sweet! I am just a chatbot, but I am happy to help you.',
  },
  {
    phrases: ['i am sad', 'feeling sad', 'i am bored', 'bored'],
    reply: 'Sorry to hear that. Want a joke or a fun fact to cheer you up? Just ask!',
  },
  {
    phrases: ['thank', 'thanks', 'thank you', 'thx'],
    reply: ['No problem! Let me know if you need help with anything else!', 'You are welcome!'],
  },
  {
    phrases: ['bye', 'goodbye', 'see you', 'good bye'],
    reply: ['Goodbye! Have a great day!', 'See you later!'],
  },
  // Small learning helpers
  {
    phrases: ['what is react', 'react'],
    reply: 'React is a JavaScript library for building user interfaces using components. You describe what the UI should look like for the current data, and React updates the screen for you.',
  },
  {
    phrases: ['usestate', 'what is state', 'state'],
    reply: 'useState gives a component memory. It returns [value, setValue]. When you call setValue, React saves the new value and re-renders the component.',
  },
  {
    phrases: ['what is javascript', 'javascript'],
    reply: 'JavaScript is the programming language of the web. It makes pages interactive and also runs on servers via Node.js.',
  },
  {
    phrases: ['what is html', 'html'],
    reply: 'HTML is the markup language that defines the structure of a web page: headings, paragraphs, images, buttons and more.',
  },
  {
    phrases: ['what is css', 'css'],
    reply: 'CSS styles HTML: colors, fonts, spacing, layout and animations.',
  },
  {
    phrases: ['what is props', 'props'],
    reply: 'Props are inputs you pass to a component, like function arguments. Data flows from parent to child through props.',
  },
];
 
const state = {
  extra: [], // entries added with addResponses
};
 
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
 
const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s+\-*/×÷.%]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
 
function resolveReply(reply) {
  const value = typeof reply === 'function' ? reply() : reply;
  return Array.isArray(value) ? pick(value) : value;
}
 
// Simple math like "12 * 5", "what is 100 / 4", "calculate 7 + 8"
function tryMath(text) {
  const match = text.match(
    /^(?:what is |whats |calculate |calc |solve )?\s*(-?\d+(?:\.\d+)?)\s*([+\-*/x×÷])\s*(-?\d+(?:\.\d+)?)\s*\??$/
  );
  if (!match) return null;
 
  const a = parseFloat(match[1]);
  const b = parseFloat(match[3]);
  const op = match[2];
  let result;
 
  if (op === '+') result = a + b;
  else if (op === '-') result = a - b;
  else if (op === '*' || op === 'x' || op === '×') result = a * b;
  else {
    if (b === 0) return 'I cannot divide by zero!';
    result = a / b;
  }
 
  return `The answer is ${Number.isInteger(result) ? result : Number(result.toFixed(4))}`;
}
 
// Bigram similarity (handles small typos like "flip a coim")
function compareTwoStrings(first, second) {
  first = first.replace(/\s+/g, '');
  second = second.replace(/\s+/g, '');
 
  if (first === second) return 1;
  if (first.length < 2 || second.length < 2) return 0;
 
  const bigrams = new Map();
  for (let i = 0; i < first.length - 1; i++) {
    const bigram = first.substring(i, i + 2);
    bigrams.set(bigram, (bigrams.get(bigram) || 0) + 1);
  }
 
  let intersection = 0;
  for (let i = 0; i < second.length - 1; i++) {
    const bigram = second.substring(i, i + 2);
    const count = bigrams.get(bigram) || 0;
    if (count > 0) {
      bigrams.set(bigram, count - 1);
      intersection++;
    }
  }
 
  return (2 * intersection) / (first.length + second.length - 2);
}
 
function findEntry(message) {
  const allEntries = [...entries, ...state.extra];
 
  // Step 1: exact word/phrase match. Longer phrase wins.
  let best = null;
  let bestScore = 0;
  for (const entry of allEntries) {
    for (const phrase of entry.phrases) {
      const regex = new RegExp(`\\b${escapeRegex(phrase)}\\b`);
      if (regex.test(message) && phrase.length > bestScore) {
        best = entry;
        bestScore = phrase.length;
      }
    }
  }
  if (best) return best;
 
  // Step 2: typo-tolerant fuzzy match.
  let fuzzyBest = null;
  let fuzzyScore = 0;
  for (const entry of allEntries) {
    for (const phrase of entry.phrases) {
      const score = compareTwoStrings(message, phrase);
      if (score > fuzzyScore) {
        fuzzyBest = entry;
        fuzzyScore = score;
      }
    }
  }
  return fuzzyScore > 0.55 ? fuzzyBest : null;
}
 
const Chatbot = {
  unsuccessfulResponse:
    "Sorry, I didn't quite understand that. Try: flip a coin, roll a dice, date, time, joke, fun fact, quote, math like 12 * 5, or type 'help' to see everything.",
 
  emptyMessageResponse:
    'Sorry, it looks like your message is empty. Please send a message and I will reply.',
 
  // Usage: Chatbot.addResponses({ 'your phrase': 'your reply' })
  addResponses(additionalResponses) {
    for (const [phrase, reply] of Object.entries(additionalResponses)) {
      state.extra.push({ phrases: [normalize(phrase)], reply });
    }
  },
 
  getResponse(message) {
    if (!message || !message.trim()) {
      return Chatbot.emptyMessageResponse;
    }
 
    const text = normalize(message);
 
    const mathAnswer = tryMath(text);
    if (mathAnswer) return mathAnswer;
 
    const entry = findEntry(text);
    if (!entry) return Chatbot.unsuccessfulResponse;
 
    return resolveReply(entry.reply);
  },
 
  getResponseAsync(message) {
    return new Promise((resolve) => {
      setTimeout(() => resolve(Chatbot.getResponse(message)), 1000);
    });
  },
};
 
export { Chatbot };
 
/* ════════════════════════════════════════
   ConsistencyOS — Configuration
   ════════════════════════════════════════ */

const HABITS = [
  { id: 'workout',   name: 'Morning Workout',  sub: 'Exercise & movement',        icon: '🏋️', color: '#00cfff', bg: 'rgba(0,207,255,0.1)' },
  { id: 'aptitude',  name: 'Aptitude Practice', sub: 'Quant · Logical · Verbal',   icon: '🧠', color: '#9b72f5', bg: 'rgba(155,114,245,0.1)' },
  { id: 'fullstack', name: 'Full Stack Dev',    sub: 'Build & learn daily',         icon: '💻', color: '#f5a623', bg: 'rgba(245,166,35,0.1)' },
  { id: 'coding',    name: 'Coding Practice',   sub: 'DSA & problem solving',       icon: '⌨️', color: '#1fd47a', bg: 'rgba(31,212,122,0.1)' },
  { id: 'sleep',     name: 'Sleep Schedule',    sub: '7–8 hrs, on time',            icon: '🌙', color: '#f472d0', bg: 'rgba(244,114,208,0.1)' },
];

const SAT_TASKS = [
  'Build / extend a project feature',
  'Document your progress',
  'Review the tech stack learnt this week',
  'Push code to GitHub',
  'Set project goals for next Saturday'
];

const SUN_TASKS = [
  'Revise all habits from the week',
  'Review Full Stack concepts',
  'Go through Aptitude weak areas',
  'Revise coding solutions',
  "Plan next week's goals"
];

const EMOJIS = ['📔','📚','💡','⭐','🔥','🎯','📌','🗂','💻','🧠','✏️','🌟','📊','🛠','🗒','💎'];

// Storage keys
const SK  = 'cos_v3';        // app data prefix
const AK  = 'cos_auth';      // active session
const UK  = 'cos_users';     // users list

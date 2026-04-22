# ConsistencyOS — Multi-File Project

> Habit tracker with invite-only authentication, admin panel, and AI coaching.

## 📁 Folder Structure

```
consistency-os/
├── index.html          ← Main app dashboard (requires login)
├── login.html          ← Sign-in page (no public signup)
├── admin.html          ← Admin panel (password-protected)
├── dfd.html            ← Data Flow Diagram + storage reference
├── css/
│   └── app.css         ← All styles
└── js/
    ├── config.js       ← Habits, constants, storage keys
    ├── auth.js         ← Login/logout, user helpers
    ├── app.js          ← Boot, habits, stats, calendar, insights
    ├── timer.js        ← Study timer logic
    ├── charts.js       ← All Chart.js wrappers
    ├── notes.js        ← Notebooks & notes CRUD
    └── chat.js         ← AI coach chatbot
```

---

## 🔐 Authentication (Invite-Only)

**There is NO public signup.** Only you (the admin) can create accounts.

### Default Admin Access
- **URL**: `admin.html`
- **Password**: `admin@123`  ← **Change this** in `admin.html` line ~130:
  ```js
  const ADMIN_PWD = 'admin@123'; // ← Change to your own password
  ```

### Default Admin Account (app login)
- **Email**: `admin@cos.app`
- **Password**: `admin@123`

### To add a user:
1. Open `admin.html` in your browser
2. Enter admin password
3. Fill in Name, Email, Password, Role → click "Create Account"
4. Share the email + password with that person

---

## 🗃️ Data Storage

All data is stored in the **browser's localStorage** — no server needed.

| Key | What's stored |
|-----|--------------|
| `cos_users` | All user accounts (email, name, pass, role) |
| `cos_auth` | Active login session |
| `cos_v3_{email}` | App data per user (habits, notes, timer sessions) |
| `cos_admin_log` | Admin activity log |

Data **persists across sessions** but is **per-browser/device**. If you clear browser data, it's gone.

---

## 🚀 Deployment Options

### Option 1: GitHub Pages (Free, Easiest)
1. Create a GitHub repo
2. Upload all files maintaining the folder structure
3. Go to repo Settings → Pages → Source: `main` branch → `/root`
4. Your site is live at `https://yourusername.github.io/repo-name`

### Option 2: Netlify (Free, Drag & Drop)
1. Go to [netlify.com](https://netlify.com) → Sign up free
2. Drag your `consistency-os/` folder onto the Netlify dashboard
3. Done — live URL in seconds

### Option 3: Vercel (Free)
1. Go to [vercel.com](https://vercel.com) → Sign up free
2. Import your GitHub repo or drag & drop
3. Click Deploy

### Option 4: Local / LAN (No internet needed)
- Just open `index.html` in Chrome/Edge (double-click)
- Or run: `npx serve .` inside the folder for a local server

---

## ⚙️ Customization

### Change Habits (`js/config.js`)
```js
const HABITS = [
  { id: 'workout', name: 'Morning Workout', ... },
  // Add/edit habits here
];
```

### Change Admin Password (`admin.html`)
```js
const ADMIN_PWD = 'your-new-password-here';
```

### Change App Colors (`css/app.css`)
```css
:root {
  --cyan: #00cfff;   /* primary accent */
  --purple: #9b72f5; /* secondary */
  --bg: #040608;     /* background */
}
```

---

## 📊 Data Flow Summary

See `dfd.html` for the full interactive Data Flow Diagram.

**Quick summary:**
- User data flows: `Browser UI → auth.js → localStorage`
- Habit data flows: `User toggles → app.js → saveData() → localStorage`  
- AI flows: `User message → chat.js → Claude API → response shown`
- Admin flows: `Admin panel → admin.html → cos_users in localStorage`

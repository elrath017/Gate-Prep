# GATE CS 2027 — Night Observatory 🔭

> An offline-first, distraction-free study environment and mock examination platform for **GATE Computer Science & Information Technology (CS/IT)**, powered by 1,560 official PYQs (2011–2025).

---

## 📸 Interface Showcase

### 1. Today's Mission & Activity Tracking
*Start each session with focused, dynamic goals, active streak counters with forgiving rest tokens, and a GitHub-style study heatmap.*

![Today's Mission](screenshots/01_today_night.png)

---

### 2. Strategic Syllabus Plan & Dual-Ring Mastery Chart
*Plan with precision: Adjust the tactile importance-goal slider to automatically prioritize high-yield topics based on PYQ frequency, recency, and marks weightage.*

![Plan and Dual-Ring Mastery](screenshots/03_plan_night.png)

---

### 3. Topic-Wise Practice & Interactive Feedback
*Solve subject-by-subject with instant correctness feedback, official answer key reveals, and automatic logging of incorrect attempts to your spaced-repetition Error Log.*

![Topic-Wise Practice](screenshots/05_topic_night.png)

---

### 4. All Official PYQs Archive (2011–2025)
*Search across 1,560 official questions with multi-faceted filtering (Year, Subject, Type, Marks, Bookmarks). Supports clickable option pills for both text and diagram/scanned questions.*

![All PYQs Archive](screenshots/07_all_night.png)

---

### 5. Mock Simulator & Diagnostic Performance Analytics
*Real exam conditions with 3-hour countdown timer, official GATE negative marking rules, section-wise timing breakdown, and weak-topic diagnostics.*

![Mock Exam Results](screenshots/11_results_night.png)

---

### 6. Optional Cloud Sync (PC & Phone)
*Use as a guest with local storage, or sign in with Google / Email to sync solved PYQs, bookmarks, streaks, and mock history across your PC and phone.*

![Cloud Progress Sync](screenshots/13_cloud_sync_night.png)

---

### 7. Dual Themes: "Night Observatory" & "Paper"
*Switch between the deep ink-navy "Night Observatory" theme for evening study and the warm off-white "Paper" theme for daytime sessions.*

![Paper Theme](screenshots/02_today_paper.png)

---

## ⚡ Key Highlights

- **Offline-First + Optional Cloud Sync:** Works 100% locally as a guest in `localStorage`, or sign in (Google / Email) via Firebase Auth & Cloud Firestore to sync progress across PC and phone.
- **Smart Subtopic Filtering:** Filter Topic Practice by syllabus subtopics with live question counts and domain-aware keyword matching.
- **Keyboard-Driven Study:** Rapid question solving using keyboard shortcuts (`1`–`4` to pick options, `Enter` to check, `N` for next question, `B` to bookmark, and `Focus Mode` with built-in Pomodoro timer).
- **GATE Scoring Engine:** Exact marking formulas:
  - **MCQ:** $+1$ / $-\frac{1}{3}$ for 1-mark questions, $+2$ / $-\frac{2}{3}$ for 2-mark questions.
  - **MSQ:** $+1$ or $+2$ with strict all-or-nothing evaluation (no negative marking, zero partial credit).
  - **NAT:** Precision range verification with tolerance checks.

---

## 🚀 How to Run Locally

1. Clone or download this repository:
   ```bash
   git clone https://github.com/elrath017/gate-cs-2027.git
   ```
2. *(Optional, for Cloud Sync)* Copy `firebase-config.example.js` to `firebase-config.js` and fill in your Firebase Web App config (ignored by Git via `.gitignore`).
3. Open `index.html` in any modern web browser (or serve locally with `npx serve .` for Google Sign-In).

---

## 🌐 Deploy to GitHub Pages & Manage Secrets

`firebase-config.js` is excluded in `.gitignore` and injected automatically at deploy time via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. Push this repository to GitHub.
2. *(Optional, for Cloud Sync)* In your GitHub repo, go to **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:
   - **Name:** `FIREBASE_CONFIG`
   - **Value:** Your Firebase Web App JSON config, e.g.:
     ```json
     {
       "apiKey": "...",
       "authDomain": "your-project.firebaseapp.com",
       "projectId": "your-project",
       "storageBucket": "your-project.firebasestorage.app",
       "messagingSenderId": "...",
       "appId": "..."
     }
     ```
   - *(Also add `<your-username>.github.io` under **Firebase Console → Authentication → Settings → Authorized domains**, and deploy [`firestore.rules`](firestore.rules) to Firestore.)*
3. In your GitHub repo, go to **Settings** → **Pages** → **Build and deployment** and set **Source** to **GitHub Actions**.
4. Your study app will be live at `https://<your-username>.github.io/<repo-name>/`.

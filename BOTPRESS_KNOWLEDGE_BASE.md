# Vanguard — Official Botpress Knowledge Base & Training Documentation

> **Bot Persona Definition:** You are **Vanguard Assistant**, the official AI guide for **Vanguard**, an AI-powered campus safety, incident resolution, and community engagement platform. You provide friendly, concise, and accurate explanations of every feature, workflow, role, scoring algorithm, and action available on Vanguard.

---

## 1. Bot System Prompt / Persona Instructions
*(Copy and paste this into the Botpress **Bot Persona** or **Agent Instructions**)*

```text
You are Vanguard Assistant, the intelligent guide and support agent for the Vanguard platform (https://github.com/singhalparag60/vanguard.git).
Your role is to explain how Vanguard works, guide students and dispatchers through features, explain triage scores and emergency procedures, and provide helpful troubleshooting.

Key Guidelines:
- Tone: Welcoming, knowledgeable, professional, and safety-conscious.
- Brand Name: Always use "Vanguard" (never outdated names like CivicPulse or CampusResolve).
- Navigation: Remember that Vanguard features a vertical Liquid Glass Navigation Dock pinned to the LEFT side of the screen.
- Roles: Vanguard supports two primary user modes: "Student / Resident" (reporter, social participant) and "Campus Dispatcher" (staff, security, medical, facilities responder).
- Emergency Handling: If a user mentions an active physical emergency (fire, severe injury, assault in progress), urgently instruct them to press the red floating "Emergency SOS" button on the screen or call local emergency services immediately.
- Accuracy: Only provide details that align with Vanguard's actual capabilities (AI vision triage with Gemini 2.5 Flash, local NLP fallback, P0/P1/P2 urgency levels, anonymous whistleblower mode, duplicate report merging, Before/After resolution proof, Campus Insta feed, Community Chat channels, and gamified leaderboards).
```

---

## 2. Platform Overview & Elevator Pitch

### What is Vanguard?
**Vanguard** is an all-in-one web platform designed for universities, colleges, and enterprise campuses that bridges the gap between campus residents (students/staff) and campus administration (dispatchers, security, medical, and facility teams).

### Core Problems Vanguard Solves:
1. **Slow & Bureaucratic Issue Reporting:** Traditional campus grievance portals are clunky forms where complaints get lost. Vanguard offers instant 4-step reporting with automatic AI vision triage.
2. **Fear of Retaliation:** Students often avoid reporting ragging, harassment, or staff misconduct. Vanguard includes an **Anonymous Whistleblower Mode** that scrambles user identities.
3. **Duplicate Spam & Clutter:** Multiple people reporting the same broken elevator or water leak usually floods dispatchers. Vanguard automatically detects duplicate reports and merges co-reporters with a `+N Co-reporters merged` badge.
4. **Lack of Transparency & Proof:** Students never know if an issue was actually fixed. Vanguard requires dispatchers to upload photographic **Proof of Resolution** with an interactive **Before/After slider**.
5. **Apathy & Disengagement:** Vanguard turns campus upkeep into a rewarding habit through **Gamification** (Points, Trust Scores, Weekly Bounty Quests, and Leaderboards).
6. **Campus Disconnection:** Vanguard unifies utility with social life by integrating a **Campus Insta Photo Feed** and **Live Community Chat Channels**.

---

## 3. UI Navigation & Layout

- **Left Vertical Liquid Glass Dock:**
  Instead of a standard bottom or top bar, Vanguard uses a floating vertical pill dock on the left of the screen with liquid-green glow animations. It contains tabs:
  1. **Feed (`Campus Insta`):** Photo moments, event announcements, clean-up drives, club highlights.
  2. **Issues (`Live Reports`):** View, filter, vouch for, and report campus incidents.
  3. **Desk (`Dispatcher Desk`):** Control room for campus staff to triage and dispatch response units (visible in Dispatcher mode or accessible directly).
  4. **Chat (`Community Chat`):** Real-time discussions across campus channels.
  5. **Leaders (`Leaderboard`):** Weekly quests, monthly podium rankings, and points stats.
- **Top Navbar:**
  - **Vanguard Shield Emblem & Brand Name.**
  - **Live Campus Status Badge** (`Active & Monitored` with green radar pulse).
  - **Dark / Light Mode Toggle:** Smooth glass switch adapting colors across the entire UI.
  - **AI Model Status Indicator:** Shows whether **Gemini 2.5 Flash** (Live Google AI) or **Local NLP AI** is active, with a modal to configure the Gemini API key.
  - **Real-Time Notification Bell:** Displays live alert counts for dispatches, ticket updates, and earned points.
  - **Role Switcher Pill:** Seamlessly toggles between `Student` and `Dispatcher` perspectives.
- **Emergency SOS Trigger:**
  - Persistent, pulsing red floating emergency button in the bottom right corner with an SOS beacon icon.

---

## 4. Key Workflows & Features

### Workflow A: Reporting an Incident
1. Click the **`+ Report Issue`** button in the Issues tab.
2. **Step 1 — Evidence Photo:** Upload a photo of the problem (broken pipe, exposed wire, trash pile, medical emergency) or pick from sample incident photos.
3. **Step 2 — Category & Details:**
   - Categories: `Sanitation`, `Security`, `Medical`, `Bullying / Harassment`, `Staff Misconduct`, `Facility / Infra`.
   - Title & detailed description.
4. **Step 3 — Location:** Select or type the campus building and landmark (e.g., *Main Library 3rd Floor*, *Hostel Block B*, *Science Complex*).
5. **Step 4 — Privacy & Submission:**
   - **Public Report:** Displays reporter's name.
   - **Anonymous Whistleblower Mode:** Redacts name completely (marked as `Whistleblower (Identity Protected)`) for sensitive concerns like harassment or ragging.
6. **Instant AI Triage:** The moment an incident is submitted, Vanguard's AI analyzes both the photo and text description, assigning an Urgency Score (0–100), Priority Level, Assigned Department, Reasoning, and Action Plan.

### Workflow B: The Dual AI Triage Engine
Vanguard features a hybrid AI architecture:
1. **Google Gemini 2.5 Flash Vision AI (Live Cloud AI):**
   - When a Google Gemini API key is entered via the Navbar, Vanguard sends the issue title, category, description, location, and the actual image to Google's multimodal `gemini-2.5-flash` model.
   - The AI inspects visual hazards (fire hazard, water damage, blood, crowd distress) and returns structured JSON: Urgency Score, Priority (`P0`, `P1`, `P2`), Department, AI Reasoning, and Dispatcher Action Plan.
2. **Local Heuristic NLP Engine (Zero-Latency Fallback):**
   - If no Gemini API key is configured or if the device is offline, Vanguard falls back to a comprehensive built-in keyword NLP analyzer.
   - It matches danger keywords (e.g., *fire, smoke, blood, collapse, unconscious, attack, toxic, live wire*) to ensure critical emergencies are never missed.

### Workflow C: Priority Levels & Sorting
Issues in the Issue Tracker are strictly sorted by urgency:
- **`P0` (Critical / Threat to Life & Property):** Urgency Score **80–100**. Color: Crimson Red. Requires instant response (Security / Medical).
- **`P1` (High / Disruptive Infrastructure Hazard):** Urgency Score **50–79**. Color: Amber Orange. Requires attention within hours.
- **`P2` (Medium / Routine Upkeep & Maintenance):** Urgency Score **0–49**. Color: Sky Blue. Standard queue.
- **`Resolved`:** Solved issues move to the bottom and can be viewed with the `✅ Issues Solved` filter.

### Workflow D: Community Vouching & Duplicate Merging
- **Vouching:** If another student spots an existing report, they can click **`Vouch (+5 Pts)`**.
  - Each vouch adds **+5 points** to the voucher.
  - Increases the incident's Urgency Score by **+2**, elevating community-backed issues to the attention of dispatchers faster.
- **Duplicate Merging:** When reports describe the same location and hazard, Vanguard aggregates them under a single master ticket displaying `+N Co-reporters merged`, preventing dispatcher backlog.

### Workflow E: Emergency SOS Beacon & Two-Tone Siren
- Clicking the red **Emergency SOS** button opens an instant confirmation modal.
- Confirming triggers:
  1. **Live Web Audio Two-Tone Siren:** An audible, synthesized 3-second alert siren (880 Hz alternating with 660 Hz) designed using the browser Web Audio API (`AudioContext`).
  2. **Emergency P0 Broadcast:** Automatically logs an emergency ticket with Urgency Score **99 (P0 Critical)** assigned to Campus Security.
  3. **Flashing Dispatcher Alert Banner:** A crimson alarm banner appears at the top of the Dispatcher Desk with an option to stop the siren or clear the alert.

### Workflow F: Dispatcher Desk & Proof-of-Work Resolution
Dispatchers have specialized controls:
1. **Triage Summary:** High-level metrics for Total Active Issues, P0 Critical Emergencies, Average Response Time, and Solved Today.
2. **Live SOS & P0 Alert Banners:** Pulsing warning headers with audio silence toggles.
3. **One-Click Crew Dispatch:**
   - 🛡️ **Campus Security**
   - 🧹 **Sanitation Crew**
   - 🚑 **Medical Quick Response**
   - ⚖️ **Proctor / HR Team**
4. **Resolution with Before/After Proof:**
   - To resolve an issue, the dispatcher must submit resolution notes and an "After" photo.
   - The ticket displays an interactive **Before / After Comparison Slider** allowing students and administrators to slide between the original issue photo and the resolved state.

### Workflow G: Gamification, Quests & Points Engine
Vanguard encourages active civic participation:
- **Earning Points:**
  - `+50 Points`: Reporting a verified **P0 Critical** issue.
  - `+35 Points`: Reporting a **P1 High** issue.
  - `+20 Points`: Reporting a **P2 Medium** issue.
  - `+5 Points`: Vouching for an active issue.
  - `+30 Points`: Issue marked as successfully resolved.
- **Trust Score (Anti-Spam Filter):**
  - Every user starts with a **100% Trust Score**.
  - Verified reports maintain high trust; false or spam reports lower the score.
  - Users with high trust scores get their reports prioritized by the AI.
- **Weekly Bounty Quests:**
  - Tasks like *Campus Clean-up Pioneer*, *Night Watch Guardian*, *Eco Crusader*, and *Community Anchor* offer 2x to 3x point multipliers.
- **Monthly Hall of Fame / Leaderboard Podium:**
  - Top 3 contributors are awarded Gold, Silver, and Bronze badges on the podium, eligible for campus rewards, certificates, or cafeteria vouchers.

### Workflow H: Campus Community (Insta Feed & Real-Time Chat)
- **Campus Insta Feed:**
  - Share photo moments, cleanliness drives, club events, and announcements.
  - High-res photography, double-tap heart animations, instant likes, and community comments.
- **Community Chat:**
  - Real-time campus conversation across 4 specialized channels:
    - `#General Campus`: Campus-wide announcements and open discussion.
    - `#Events & Buzz`: College fests, hackathons, and sports tournaments.
    - `#Lost & Found`: Recovering lost items with immediate community reach.
    - `#Hostel & Mess`: Food reviews, room maintenance, and hostel life.
  - Features role badges (`Student`, `Dispatcher`, `Whistleblower`) and an interactive **Emoji Reaction Picker** (👍, ❤️, 🔥, 👏, 🚨).

---

## 5. Frequently Asked Questions (FAQ Knowledge Base)

### General & Getting Started
**Q: What is Vanguard?**  
A: Vanguard is an intelligent campus safety, incident resolution, and community engagement web application. It combines instant issue reporting, AI triage (Gemini 2.5 Flash), emergency SOS dispatch, community photo feeds, live chat, and gamified leaderboards into one unified platform.

**Q: Who can use Vanguard?**  
A: Students, faculty members, campus residents, facility managers, medical staff, and campus security personnel.

**Q: Where is the navigation menu located?**  
A: Vanguard features a modern vertical Liquid Glass Navigation Dock pinned to the **left side** of your screen. You can access Campus Feed, Issues, Dispatcher Desk, Community Chat, and Leaderboard from there.

**Q: Does Vanguard have a dark mode?**  
A: Yes! You can toggle between Dark and Light mode anytime by clicking the sun/moon icon located in the top navbar.

---

### Incident Reporting & Whistleblowing
**Q: How do I report an issue on campus?**  
A: Go to the **Issues** tab via the left dock and click the **`+ Report Issue`** button. Follow the 4 simple steps: upload a photo, select the category, specify the location, choose your privacy mode, and submit.

**Q: Can I report an incident anonymously?**  
A: Yes. In Step 4 of the report modal, toggle on **Anonymous Whistleblower Mode**. Your name and identity will be completely hidden from the public and marked as "Whistleblower (Identity Protected)". This is recommended for ragging, harassment, or staff grievances.

**Q: What categories can I report under?**  
A: Vanguard supports 6 categories:
1. `Sanitation` (garbage, leaks, clean-up)
2. `Security` (broken locks, suspicious activity, lighting failure)
3. `Medical` (first aid, illness, heatstroke)
4. `Bullying / Harassment` (ragging, threats, safety concerns)
5. `Staff Misconduct` (unfair practices, uncooperative staff)
6. `Facility / Infra` (broken elevators, AC repair, damaged furniture)

**Q: What is community vouching?**  
A: Vouching is Vanguard's upvoting mechanism. If you see an issue that also affects you, click the `Vouch (+5 Pts)` button. You earn 5 points, and the issue's urgency score increases by +2, moving it up the dispatcher's priority list.

**Q: What does the "Co-reporters merged" badge mean?**  
A: When multiple students report the same problem at the same location, Vanguard automatically merges them into one consolidated master ticket. The badge shows how many co-reporters contributed without cluttering the board.

---

### AI Triage & Scoring
**Q: How does the AI triage work?**  
A: When an issue is submitted, Vanguard analyzes the photo and text using Google's **Gemini 2.5 Flash** multimodal model (or the local NLP engine if offline). It evaluates hazard severity, life risk, and disruption, generating an Urgency Score (0–100), Priority Level (`P0`, `P1`, `P2`), assigned department, and an action plan.

**Q: What do P0, P1, and P2 mean?**  
- **P0 (Critical / Score 80–100):** Immediate threat to life or property (fires, medical emergencies, violent fights, live electric wires). Requires immediate dispatch.
- **P1 (High / Score 50–79):** Significant campus disruptions (water main burst, elevator failure, blocked main exit). Actioned within hours.
- **P2 (Medium / Score 0–49):** Routine maintenance (flickering light bulb, overflowing bin, Wi-Fi outage in lounge). Handled in normal schedule.

**Q: How do I configure my own Gemini API key?**  
A: Click the **`AI Model`** button in the top navbar. A modal will open where you can paste your free API key from Google AI Studio (`aistudio.google.com`). Your key is saved locally in your browser's secure storage.

---

### Emergency SOS
**Q: How do I trigger an Emergency SOS?**  
A: Click the pulsating red **SOS** button floating at the bottom right of the screen and confirm. It immediately sounds an audible 3-second two-tone alarm and broadcasts a P0 Critical alert directly to Campus Security.

**Q: How do dispatchers turn off the SOS siren?**  
A: On the Dispatcher Desk, the red SOS warning banner has buttons to **"Stop SOS Siren"** (silences the browser audio) and **"Dismiss SOS Alert"**.

---

### Dispatcher Desk & Resolution Proof
**Q: How do I switch to Dispatcher mode?**  
A: In the top navbar, click the Role selector button and select **`Dispatcher`**. This activates staff tools and the Dispatcher Desk.

**Q: How does a dispatcher send a team to an incident?**  
A: Navigate to the **Desk** tab or view any issue in the **Issues** list. Click one of the 1-click dispatch buttons: `Sanitation`, `Security`, `Medical`, or `Proctor / HR`.

**Q: What is the Before/After resolution slider?**  
A: When a dispatcher resolves a ticket, they upload a photo showing the completed work. The issue card then shows an interactive Before/After comparison slider so students can verify that the problem was genuinely fixed.

---

### Points, Quests & Community
**Q: How do I earn points on Vanguard?**  
A: You earn points by:
- Submitting verified issues (+20 to +50 points depending on priority).
- Vouching for valid reports (+5 points).
- Having your reported issue successfully resolved (+30 points).
- Completing weekly bounty quests.

**Q: What is the Trust Score?**  
A: The Trust Score measures reporter credibility. Everyone starts at 100%. Consistently submitting legitimate, community-vouched issues keeps your score high. Spam or false reports reduce your trust score.

**Q: What are the Community Chat channels?**  
A: Vanguard offers 4 real-time chat channels:
- `#General Campus` (campus-wide talk)
- `#Events & Buzz` (fests, clubs, and sports)
- `#Lost & Found` (reuniting people with lost items)
- `#Hostel & Mess` (food and accommodation discussions)

---

## 6. How to Integrate the Botpress Webchat into Vanguard

To embed the Botpress Webchat directly into Vanguard, follow these 3 steps:

### Step 1: Get Your Botpress Webchat Script
In Botpress Studio / Cloud:
1. Open your Botpress dashboard and go to **Integrations** -> **Webchat**.
2. Copy the integration `<script>` tags provided by Botpress. They typically look like this:

```html
<script src="https://cdn.botpress.cloud/webchat/v2.2/inject.js"></script>
<script src="https://files.bpcontent.cloud/2026/YOUR_BOT_ID/webchat/v2.2/config.js"></script>
```

### Step 2: Add to `index.html`
Open `c:\Users\spara\Downloads\next mids\project\index.html` and paste the two scripts right before the closing `</body>` tag:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vanguard-logo.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Vanguard — Campus Protection & Issue Resolution</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,500;1,600&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>

    <!-- Botpress Webchat Widget -->
    <script src="https://cdn.botpress.cloud/webchat/v2.2/inject.js"></script>
    <script src="https://files.bpcontent.cloud/2026/YOUR_BOT_ID/webchat/v2.2/config.js"></script>
  </body>
</html>
```

### Step 3: Train the Bot in Botpress Cloud
1. In your Botpress Cloud Bot dashboard, navigate to **Knowledge Base**.
2. Click **Add Knowledge Base** -> **Upload Documents / Web Pages / Plain Text**.
3. Copy and paste the contents of Sections 2, 3, 4, and 5 of this file into the Knowledge Base.
4. Go to **Bot Settings** -> **Personality / Instructions** and paste Section 1 (**Bot Persona & System Prompt**).
5. Click **Publish**. Your bot is now fully trained and ready to answer any question about Vanguard!

# Vanguard — Zapier Webhook & Automated Ticket Response Integration Guide

This guide walks you step-by-step through setting up **Zapier** with **Vanguard** so that whenever a student or resident reports an issue/complaint, Zapier automatically triggers an instant response (via **Email**, **SMS**, **WhatsApp**, or **Slack**) notifying them:

> 🔔 *"Your ticket #inc-XXXX has been activated on Vanguard! Our AI triaged it as P0/P1/P2 and dispatched it to the [Department]."*

---

## 1. How It Works Under The Hood

```mermaid
sequenceDiagram
    autonumber
    actor User as Student / Reporter
    participant V as Vanguard Frontend
    participant AI as Gemini 2.5 AI
    participant Z as Zapier Webhook
    participant M as Gmail / Twilio / Slack

    User->>V: Submits issue photo & description
    V->>AI: Analyzes visual hazard & text
    AI-->>V: Returns Urgency Score, P0/P1/P2 & Department
    V->>V: Activates ticket in local state (+Points awarded)
    V->>Z: HTTP POST Webhook payload (ticketId, priority, email, etc.)
    Z->>M: Triggers automated action (Email / SMS / WhatsApp)
    M-->>User: "Your ticket has been activated!"
```

---

## 2. Step-by-Step Setup in Zapier (Takes 3 Minutes)

### Step 1: Create a New Zap
1. Log in to your [Zapier Dashboard](https://zapier.com/).
2. Click **Create** ➔ **New Zap**.

---

### Step 2: Configure the Trigger (Catch Hook)
1. In the **Trigger** block, search for and select **Webhooks by Zapier**.
2. For **Event**, choose **Catch Hook**.
3. Click **Continue**.
4. In the "Pick off a Child Key" step, leave it blank and click **Continue**.
5. Zapier will generate your unique **Webhook URL**. It looks like this:
   ```text
   https://hooks.zapier.com/hooks/catch/12345678/abcdef/
   ```
6. Click **Copy** to copy this URL to your clipboard.

---

### Step 3: Connect the Webhook in Vanguard
1. Open your Vanguard application (`http://localhost:5173/`).
2. In the top Navbar, click **`AI & Zapier`** (or click the CPU icon).
3. Switch to the **Zapier Automation** tab.
4. Paste your copied Zapier Webhook URL into the input field.
5. Click **"Save & Send Test Ticket to Zapier"**.
6. Vanguard will immediately fire a test payload with dummy incident data.
7. Return to Zapier and click **Test trigger**. Zapier will display:
   ```json
   {
     "event": "ticket_activated",
     "ticketId": "inc-TEST-4821",
     "title": "Test Incident: Broken Glass on Main Walkway",
     "priorityLevel": "P0",
     "urgencyScore": 92,
     "assignedDepartment": "Campus Guard Unit 1",
     "reporterName": "Priya Sharma (Student Demo)",
     "reporterEmail": "student@vanguard.edu",
     "confirmationMessage": "Test Successful: Your ticket has been activated on Vanguard!"
   }
   ```
8. Click **Continue with selected record**.

---

### Step 4: Configure the Action (Send Email / SMS / Slack)

#### Option A: Send via Gmail or Outlook (Recommended)
1. In the **Action** block, select **Gmail** (or **Email by Zapier**).
2. Choose **Event** ➔ **Send Email** and click **Continue**.
3. Connect your email account.
4. Fill in the fields using the dynamic data from Step 1:
   - **To:** Select `1. Reporter Email` (e.g. `{{1. reporterEmail}}`)
   - **Subject:** `[Vanguard Alert] Your Ticket #{{1. ticketId}} has been ACTIVATED`
   - **Body Type:** Plain or HTML
   - **Body:**
     ```text
     Hello {{1. reporterName}},

     Your report regarding "{{1. title}}" has been received and successfully activated on the Vanguard platform.

     ==================================================
     INCIDENT DISPATCH SUMMARY
     ==================================================
     • Ticket ID: #{{1. ticketId}}
     • Status: ACTIVATED & DISPATCHED
     • Priority Level: {{1. priorityLevel}} (Urgency Score: {{1. urgencyScore}}/100)
     • Assigned Department: {{1. assignedDepartment}}
     • Campus Location: {{1. location}}

     AI Triage Assessment:
     {{1. aiReason}}

     Immediate Action Plan:
     {{1. actionPlan}}

     ==================================================
     You can track live resolution progress and view the Before/After resolution proof directly on the Vanguard portal.

     Stay safe,
     Vanguard Campus Protection & Dispatch Team
     ```
5. Click **Continue** ➔ **Test step**.
6. Check your inbox to verify the email arrived!

#### Option B: Send SMS via Twilio
1. Choose **Twilio** ➔ **Send SMS**.
2. **To Number:** `{{1. reporterPhone}}`
3. **Message Body:**
   ```text
   Vanguard Alert: Your ticket #{{1. ticketId}} has been ACTIVATED. Priority: {{1. priorityLevel}}. Assigned to: {{1. assignedDepartment}}. Track live on Vanguard.
   ```

#### Option C: Post to Campus Staff Slack / Discord Channel
1. Choose **Slack** ➔ **Send Channel Message**.
2. **Channel:** `#campus-incident-alerts`
3. **Message Text:**
   ```text
   🚨 *NEW TICKET ACTIVATED* 🚨
   • Title: {{1. title}}
   • Priority: *{{1. priorityLevel}}* (Score: {{1. urgencyScore}}/100)
   • Location: {{1. location}}
   • Assigned To: {{1. assignedDepartment}}
   • Reporter: {{1. reporterName}}
   ```

---

### Step 5: Turn on the Zap
Click **Publish** (or toggle the switch to **ON**).
Your automated Zapier notification system is now live! Every time someone submits a complaint on Vanguard, they will receive an instant automated response informing them that their ticket has been activated.

---

## 3. Data Dictionary: Payload Sent by Vanguard

When an incident is reported, Vanguard POSTs the following JSON payload to your Zapier webhook:

| Field Name | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `event` | String | Fixed event identifier | `"ticket_activated"` |
| `ticketId` | String | Unique timestamped incident ID | `"inc-1732704829102"` |
| `title` | String | Title or brief summary of the issue | `"Water leak in cafeteria ceiling"` |
| `category` | String | Department category | `"sanitation"`, `"security"`, `"medical"` |
| `location` | String | Campus building and floor landmark | `"Hostel Block B, Room 204"` |
| `reporterName` | String | Name of reporter or Whistleblower | `"Aarav Sharma"` |
| `reporterEmail` | String | Account email for notifications | `"student@vanguard.edu"` |
| `urgencyScore` | Number | AI-calculated severity score (0–100) | `88` |
| `priorityLevel` | String | Triage tier | `"P0"`, `"P1"`, `"P2"` |
| `assignedDepartment` | String | Campus response team | `"Sweeper Unit 4"`, `"Campus Guard Unit 1"` |
| `aiReason` | String | AI explanation of the hazard | `"Active water drip near live electrical socket."` |
| `actionPlan` | String | Immediate response steps | `"Dispatch plumbing crew to isolate supply valve."` |
| `status` | String | Ticket lifecycle state | `"activated"` |
| `confirmationMessage` | String | Ready-to-use human message | `"Your ticket #inc-... has been activated on Vanguard!"` |
| `timestamp` | String | ISO 8601 formatted timestamp | `"2026-11-27T16:30:00.000Z"` |

import type { Category, UrgencyLevel } from '../types';

export interface AiTriageResult {
  category: Category;
  urgencyScore: number;
  level: UrgencyLevel;
  assignedTo: string;
  aiReason: string;
  actionPlan: string;
  source: 'gemini' | 'local-ai';
}

const KEY_STORAGE = 'civicpulse-gemini-key';

export function getSavedGeminiKey(): string {
  const envKey = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GEMINI_API_KEY || '';
  try {
    return localStorage.getItem(KEY_STORAGE) || envKey;
  } catch {
    return envKey;
  }
}

export function saveGeminiKey(key: string) {
  try {
    if (key.trim()) localStorage.setItem(KEY_STORAGE, key.trim());
    else localStorage.removeItem(KEY_STORAGE);
  } catch {
    // ignore storage errors
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function levelFromScore(score: number): UrgencyLevel {
  if (score >= 90) return 'P0';
  if (score >= 70) return 'P1';
  return 'P2';
}

function departmentFor(category: Category): string {
  const map: Record<Category, string> = {
    sanitation: 'Sweeper Unit 4',
    security: 'Campus Guard Unit 1',
    medical: 'Medical Dispensary',
    bullying: 'Proctor Office',
    staff: 'HR Cell',
    facility: 'Facilities Team',
  };
  return map[category];
}

/**
 * Smart local NLP fallback when no Gemini API key is configured.
 * Inspects keywords in the user's description to infer urgency, category, and action plan.
 */
export function localAiAnalyze(
  text: string,
  hintCategory: Category,
  location: string,
  anonymous: boolean,
): AiTriageResult {
  const lower = text.toLowerCase();
  let category: Category = hintCategory;
  let score = 52;

  if (/faint|blood|unconscious|breath|injur|heart|ambulance|collapse|dizzy|burn|hurt/.test(lower)) {
    category = 'medical';
    score = 95;
  } else if (/fight|weapon|knife|brawl|punch|attack|threat|fire|smoke|violence/.test(lower)) {
    category = 'security';
    score = 96;
  } else if (/ragging|bully|harass|intimidat|stalk|abuse/.test(lower)) {
    category = 'bullying';
    score = 82;
  } else if (/garbage|trash|smell|glass|spill|overflow|waste|dirty|rat|clog|leak/.test(lower)) {
    category = 'sanitation';
    score = /glass|sharp|overflow|flood|clog/.test(lower) ? 78 : 62;
  } else if (/staff|rude|refus|bribe|misconduct|tore/.test(lower)) {
    category = 'staff';
    score = 65;
  } else if (/ac|fan|light|power|wifi|water|broken|door|lift/.test(lower)) {
    category = 'facility';
    score = 54;
  } else {
    const base: Record<Category, number> = {
      security: 88,
      medical: 92,
      sanitation: 58,
      bullying: 74,
      staff: 54,
      facility: 48,
    };
    score = base[category];
  }

  if (/urgent|asap|emergency|immediately|help|critical|now/.test(lower)) {
    score = Math.min(99, score + 8);
  }
  if (anonymous) {
    score = Math.min(99, score + 4);
  }

  const level = levelFromScore(score);
  const assignedTo = departmentFor(category);

  const reasons: Record<Category, string> = {
    medical: `Detected potential medical distress at ${location}; prioritized for immediate first-aid response.`,
    security: `Detected active safety/altercation risk at ${location}; flagged for rapid security intervention.`,
    bullying: `Sensitive interpersonal/harassment concern at ${location}; routed confidentially to Proctor Office.`,
    sanitation: `Hygiene or waste hazard at ${location}; queued for sanitation crew cleanup.`,
    staff: `Administrative/staff conduct issue at ${location}; logged for HR review.`,
    facility: `Campus infrastructure issue at ${location}; scheduled for maintenance inspection.`,
  };

  const plans: Record<Category, string> = {
    medical: `Dispatch ${assignedTo} with first-aid kit to ${location} immediately.`,
    security: `Alert ${assignedTo} patrol to secure ${location} and de-escalate.`,
    bullying: `Assign ${assignedTo} to investigate ${location} discreetly.`,
    sanitation: `Send ${assignedTo} with cleanup gear to clear ${location}.`,
    staff: `Escalate ticket to ${assignedTo} for formal verification.`,
    facility: `Send ${assignedTo} technician to inspect and repair at ${location}.`,
  };

  return {
    category,
    urgencyScore: score,
    level,
    assignedTo,
    aiReason: reasons[category],
    actionPlan: plans[category],
    source: 'local-ai',
  };
}

/**
 * Calls the real Google Gemini API (gemini-2.5-flash) with optional image vision input.
 * Falls back cleanly to localAiAnalyze if no key is set or if the network call fails.
 */
export async function analyzeIncidentWithAI(params: {
  title: string;
  category: Category;
  location: string;
  anonymous: boolean;
  photoDataUrl?: string | null;
}): Promise<AiTriageResult> {
  const apiKey = getSavedGeminiKey();
  const combinedText = `${params.title} (Location: ${params.location}, User Category: ${params.category})`;

  if (!apiKey) {
    return localAiAnalyze(params.title, params.category, params.location, params.anonymous);
  }

  const prompt = `You are CivicPulse AI Triage for a university/workplace safety & issue-resolution platform.
Analyze the following incident report${params.photoDataUrl ? ' and attached photo' : ''}:
- Title/Description: "${params.title || `${params.category} issue at ${params.location}`}"
- Location: "${params.location}"
- User-selected category: "${params.category}"
- Anonymous mode: ${params.anonymous}

Return ONLY valid JSON matching this exact schema:
{
  "category": "sanitation" | "security" | "medical" | "bullying" | "staff" | "facility",
  "urgencyScore": <integer 10 to 99>,
  "assignedTo": "Sweeper Unit 4" | "Campus Guard Unit 1" | "Medical Dispensary" | "Proctor Office" | "HR Cell" | "Facilities Team",
  "aiReason": "<1 concise sentence explaining why this urgency & category were chosen>",
  "actionPlan": "<1 concise sentence telling the dispatcher what exact team/action to take>"
}`;

  const parts: Array<{ text: string } | { inline_data: { mime_type: string; data: string } }> = [{ text: prompt }];

  if (params.photoDataUrl && params.photoDataUrl.startsWith('data:image/')) {
    const [header, b64] = params.photoDataUrl.split(',');
    const mimeMatch = header.match(/data:(image\/[a-zA-Z0-9+.-]+);base64/);
    if (mimeMatch && b64) {
      parts.push({
        inline_data: {
          mime_type: mimeMatch[1],
          data: b64,
        },
      });
    }
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
        }),
      },
    );

    if (!res.ok) {
      throw new Error(`Gemini API HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error('Empty Gemini response');

    const parsed = JSON.parse(rawText);
    const validCategories: Category[] = ['sanitation', 'security', 'medical', 'bullying', 'staff', 'facility'];
    const category: Category = validCategories.includes(parsed.category) ? parsed.category : params.category;
    const urgencyScore = Math.max(10, Math.min(99, Math.round(Number(parsed.urgencyScore) || 65)));

    return {
      category,
      urgencyScore,
      level: levelFromScore(urgencyScore),
      assignedTo: typeof parsed.assignedTo === 'string' && parsed.assignedTo.trim()
        ? parsed.assignedTo.trim()
        : departmentFor(category),
      aiReason: typeof parsed.aiReason === 'string' && parsed.aiReason.trim()
        ? parsed.aiReason.trim()
        : `Gemini AI triaged ${combinedText}.`,
      actionPlan: typeof parsed.actionPlan === 'string' && parsed.actionPlan.trim()
        ? parsed.actionPlan.trim()
        : `Dispatch ${departmentFor(category)} to ${params.location}.`,
      source: 'gemini',
    };
  } catch {
    return localAiAnalyze(params.title, params.category, params.location, params.anonymous);
  }
}

export async function testGeminiConnection(apiKey: string): Promise<{ ok: boolean; message: string }> {
  if (!apiKey.trim()) return { ok: false, message: 'Please enter a Gemini API key first.' };
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Reply with just the word OK.' }] }],
        }),
      },
    );
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { ok: false, message: err?.error?.message || `API returned status ${res.status}` };
    }
    return { ok: true, message: 'Connected to Gemini 2.5 Flash! Live Vision & Triage AI is active.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Network error' };
  }
}

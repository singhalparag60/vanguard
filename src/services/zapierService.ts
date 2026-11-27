import type { Incident, User } from '../types';

export const ZAPIER_WEBHOOK_KEY = 'vanguard_zapier_webhook_url';

export function getSavedZapierWebhookUrl(): string {
  try {
    return localStorage.getItem(ZAPIER_WEBHOOK_KEY) || '';
  } catch {
    return '';
  }
}

export function saveZapierWebhookUrl(url: string): void {
  try {
    localStorage.setItem(ZAPIER_WEBHOOK_KEY, url.trim());
  } catch {
    // ignore
  }
}

export interface ZapierTicketPayload {
  event: 'ticket_activated';
  ticketId: string;
  title: string;
  category: string;
  location: string;
  reporterName: string;
  reporterEmail: string;
  urgencyScore: number;
  priorityLevel: string;
  assignedDepartment: string;
  aiReason?: string;
  actionPlan?: string;
  aiSource?: string;
  timestamp: string;
  status: 'activated';
  confirmationMessage: string;
}

/**
 * Sends a webhook event to Zapier when a ticket/incident is submitted and activated.
 */
export async function sendTicketToZapier(
  incident: Incident,
  user?: User | null,
  overrideWebhookUrl?: string,
): Promise<{ ok: boolean; status?: number; error?: string }> {
  const webhookUrl = (overrideWebhookUrl || getSavedZapierWebhookUrl()).trim();

  if (!webhookUrl) {
    // Webhook not configured yet, silently pass
    return { ok: false, error: 'No Zapier webhook URL configured.' };
  }

  const payload: ZapierTicketPayload = {
    event: 'ticket_activated',
    ticketId: incident.id,
    title: incident.title,
    category: incident.category,
    location: incident.location,
    reporterName: incident.anonymous ? 'Anonymous Whistleblower' : (user?.name || incident.reporter || 'Campus Resident'),
    reporterEmail: user?.email || (incident.anonymous ? 'anonymous@vanguard.edu' : 'student@vanguard.edu'),
    urgencyScore: incident.urgencyScore,
    priorityLevel: incident.level,
    assignedDepartment: incident.assignedTo,
    aiReason: incident.aiReason || 'Triaged by Vanguard AI system.',
    actionPlan: incident.actionPlan || 'Department responder notified for immediate dispatch.',
    aiSource: incident.aiSource || 'local-ai',
    timestamp: incident.timestamp || new Date().toISOString(),
    status: 'activated',
    confirmationMessage: `Your Vanguard ticket #${incident.id} has been activated! Our AI triaged it as ${incident.level} (Score: ${incident.urgencyScore}/100) and assigned it to ${incident.assignedTo}.`,
  };

  try {
    // Zapier webhooks accept standard POST requests with JSON body
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      mode: 'no-cors', // Enables browser cross-origin POST without failing on CORS restrictions
      body: JSON.stringify(payload),
    });

    return { ok: true, status: response.status };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to send webhook to Zapier';
    console.warn('[Vanguard Zapier Webhook Warning]:', errorMsg);
    return { ok: false, error: errorMsg };
  }
}

/**
 * Sends a test ping to Zapier so the user can test their Zap trigger in Zapier Studio.
 */
export async function testZapierConnection(webhookUrl: string): Promise<{ ok: boolean; message: string }> {
  const trimmed = webhookUrl.trim();
  if (!trimmed || !trimmed.startsWith('http')) {
    return { ok: false, message: 'Please enter a valid Zapier webhook URL (e.g. https://hooks.zapier.com/hooks/catch/...)' };
  }

  const dummyIncident: Incident = {
    id: `inc-TEST-${Math.floor(1000 + Math.random() * 9000)}`,
    title: 'Test Incident: Broken Glass on Main Walkway',
    description: 'Vanguard automated test payload for Zapier webhook verification.',
    category: 'security',
    location: 'Main Gate Walkway',
    timestamp: new Date().toISOString(),
    reporter: 'Demo Student',
    anonymous: false,
    urgencyScore: 92,
    level: 'P0',
    assignedTo: 'Campus Guard Unit 1',
    vouches: 3,
    mergedReports: 1,
    resolved: false,
    photoHue: 120,
    aiReason: 'Immediate hazard of puncture or cuts to students traversing quad.',
    actionPlan: 'Dispatch sanitation with broom and caution cones.',
    aiSource: 'gemini',
  };

  try {
    await fetch(trimmed, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      mode: 'no-cors',
      body: JSON.stringify({
        event: 'ticket_activated',
        isTest: true,
        ticketId: dummyIncident.id,
        title: dummyIncident.title,
        category: dummyIncident.category,
        location: dummyIncident.location,
        reporterName: 'Priya Sharma (Student Demo)',
        reporterEmail: 'student@vanguard.edu',
        urgencyScore: dummyIncident.urgencyScore,
        priorityLevel: dummyIncident.level,
        assignedDepartment: dummyIncident.assignedTo,
        aiReason: dummyIncident.aiReason,
        actionPlan: dummyIncident.actionPlan,
        status: 'activated',
        confirmationMessage: 'Test Successful: Your ticket has been activated on Vanguard!',
        timestamp: new Date().toISOString(),
      }),
    });

    return {
      ok: true,
      message: 'Test event sent to Zapier! Check your Zapier trigger test history to view the captured data.',
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Network error testing Zapier URL',
    };
  }
}

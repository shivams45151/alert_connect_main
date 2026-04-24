import type { EmergencyAlert, Severity } from "@/data/alerts";

export type AlertCreateRequest = {
  title: string;
  description: string;
  location: string;
  severity: Severity;
};

const parseResponse = async <T>(response: Response): Promise<T> => {
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body?.error ?? "API request failed");
  }
  return body as T;
};

export const fetchAlerts = async (): Promise<EmergencyAlert[]> => {
  const response = await fetch("/api/alerts");
  const data = await parseResponse<{ alerts: EmergencyAlert[] }>(response);
  return data.alerts;
};

export const createAlert = async (payload: AlertCreateRequest): Promise<EmergencyAlert> => {
  const response = await fetch("/api/alerts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await parseResponse<{ alert: EmergencyAlert }>(response);
  return data.alert;
};

export const verifyAlert = async (id: string): Promise<EmergencyAlert> => {
  const response = await fetch(`/api/alerts/${encodeURIComponent(id)}/verify`, {
    method: "PATCH",
  });
  const data = await parseResponse<{ alert: EmergencyAlert }>(response);
  return data.alert;
};

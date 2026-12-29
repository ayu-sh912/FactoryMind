const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function request(endpoint, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      signal: controller.signal,
      ...options,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`API Error ${response.status}: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

export const factoryApi = {
  getOverview: () => request("/overview"),
  getMachines: () => request("/machines"),
  getMachineById: (id) => request(`/machines/${id}`),
  getAlerts: () => request("/alerts"),
  acknowledgeAlert: (alertId) => request(`/alerts/${alertId}/ack`, { method: "POST" }),
  getProduction: () => request("/production"),
  getInventory: () => request("/inventory"),
  getAgentLogs: () => request("/agents/logs"),
  getApprovals: () => request("/approvals"),
  resolveApproval: (approvalId, decision, note = "") =>
    request(`/approvals/${approvalId}/decision`, {
      method: "POST",
      body: JSON.stringify({ decision, note }),
    }),
  getAuditTimeline: () => request("/audit"),
};

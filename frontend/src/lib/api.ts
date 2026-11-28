// Typed API Client for Idea2market

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://idea2market.onrender.com";

export class ApiError extends Error {
  code: string;
  status: number;
  constructor(message: string, code: string = "unknown_error", status: number = 500) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export const getAuthToken = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("i2m_token");
  }
  return null;
};

export const setAuthToken = (token: string, user: any) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("i2m_token", token);
    localStorage.setItem("i2m_user", JSON.stringify(user));
  }
};

export const clearAuth = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("i2m_token");
    localStorage.removeItem("i2m_user");
  }
};

export const getStoredUser = (): any | null => {
  if (typeof window !== "undefined") {
    const raw = localStorage.getItem("i2m_user");
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    }
  }
  return null;
};

async function fetchWithRetry(url: string, options: RequestInit = {}, maxRetries = 2): Promise<Response> {
  let attempt = 0;
  while (attempt <= maxRetries) {
    try {
      const res = await fetch(url, options);
      return res;
    } catch (err) {
      attempt++;
      if (attempt > maxRetries) throw err;
      // Wait 2 seconds before retrying (server waking up)
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error("Failed to connect after retries");
}

export async function apiRequest<T = any>(
  endpoint: string,
  method: string = "GET",
  body?: any,
  headers: Record<string, string> = {}
): Promise<T> {
  const token = getAuthToken();
  const reqHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...headers,
  };

  if (token) {
    reqHeaders["Authorization"] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`;

  const options: RequestInit = {
    method,
    headers: reqHeaders,
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetchWithRetry(url, options);

  if (!response.ok) {
    let errorDetail = "An unexpected error occurred.";
    let errorCode = "http_error";
    try {
      const data = await response.json();
      if (data?.error) {
        errorDetail = data.error.message || errorDetail;
        errorCode = data.error.code || errorCode;
      } else if (data?.detail) {
        errorDetail = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail);
      }
    } catch {
      errorDetail = response.statusText;
    }
    throw new ApiError(errorDetail, errorCode, response.status);
  }

  return response.json();
}

export const api = {
  // Auth
  register: (email: string, password: string, role: string = "manufacturer", company_name?: string, phone?: string) =>
    apiRequest("/auth/register", "POST", { email, password, role, company_name, phone }),
  login: (email: string, password: string) => apiRequest("/auth/login", "POST", { email, password }),
  getMe: () => apiRequest("/auth/me"),

  // Projects (Manufacturer)
  createProject: (title: string, idea_text: string, domain?: string) =>
    apiRequest("/projects", "POST", { title, idea_text, domain }),
  listProjects: () => apiRequest("/projects"),
  getProjectDetail: (id: string) => apiRequest(`/projects/${id}`),
  publishProject: (id: string) => apiRequest(`/projects/${id}/publish`, "POST"),
  unpublishProject: (id: string) => apiRequest(`/projects/${id}/unpublish`, "POST"),
  updateProjectVideo: (id: string, data: { video_url: string; video_title?: string; video_description?: string }) =>
    apiRequest(`/projects/${id}/video`, "POST", data),
  getProjectFeedbacks: (id: string) => apiRequest(`/projects/${id}/feedbacks`),
  updateFeedbackResponse: (id: string, feedbackId: string, data: { status: string; manufacturer_response?: string; video_url?: string }) =>
    apiRequest(`/projects/${id}/feedbacks/${feedbackId}`, "PATCH", data),

  // Clarifications & Generation
  getClarifications: (id: string) => apiRequest(`/projects/${id}/clarify`, "POST"),
  submitAnswers: (id: string, answers: { question_id: string; answer: string }[]) =>
    apiRequest(`/projects/${id}/answers`, "POST", { answers }),
  generatePipeline: (id: string) => apiRequest(`/projects/${id}/generate`, "POST"),
  getJobStatus: (jobId: string) => apiRequest(`/jobs/${jobId}`),

  // Edits
  updateRequirement: (projectId: string, reqId: string, data: any) =>
    apiRequest(`/projects/${projectId}/requirements/${reqId}`, "PATCH", data),
  updateBOMItem: (projectId: string, itemId: string, data: { quantity?: number; component_id?: number; role_in_design?: string }) =>
    apiRequest(`/projects/${projectId}/bom/${itemId}`, "PATCH", data),
  updateAllowances: (projectId: string, allowances: any[]) =>
    apiRequest(`/projects/${projectId}/allowances`, "PATCH", { allowances }),

  // Facilities & Admin
  getFacilities: () => apiRequest("/facilities"),
  getAdminComponents: () => apiRequest("/admin/components"),
  getAdminRules: () => apiRequest("/admin/rules"),

  // Marketplace & Showcase (Explorer / Client)
  listMarketplace: (domain?: string) =>
    apiRequest(domain ? `/marketplace?domain=${encodeURIComponent(domain)}` : "/marketplace"),
  getMarketplaceDetail: (id: string) => apiRequest(`/marketplace/${id}`),
  getMarketplaceFeedbacks: (projectId: string) => apiRequest(`/marketplace/${projectId}/feedbacks`),
  submitFeedback: (projectId: string, comment: string) =>
    apiRequest(`/marketplace/${projectId}/feedback`, "POST", { comment }),
  getClientFeedbacks: () => apiRequest("/marketplace/client/feedbacks"),
  submitBulkOrder: (projectId: string, data: {
    quantity: number;
    target_unit_price_inr?: number;
    delivery_location: string;
    contact_phone: string;
    company_name?: string;
    notes?: string;
    feedback_id?: string;
  }) => apiRequest(`/marketplace/${projectId}/orders`, "POST", data),
  getClientOrders: () => apiRequest("/marketplace/client/orders"),
  getManufacturerOrders: () => apiRequest("/marketplace/manufacturer/orders"),
  updateOrderStatus: (orderId: string, status: string) =>
    apiRequest(`/marketplace/orders/${orderId}/status`, "PATCH", { status }),

  // PDF
  getDownloadPdfUrl: (projectId: string) => `${API_BASE_URL}/projects/${projectId}/report`,
  downloadReport: async (projectId: string): Promise<Blob> => {
    const token = getAuthToken();
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    const res = await fetch(`${API_BASE_URL}/projects/${projectId}/report`, {
      method: "GET",
      headers,
    });
    if (!res.ok) {
      throw new Error(`Failed to download report (${res.status})`);
    }
    return res.blob();
  },
};

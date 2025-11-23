import { getSessionToken } from "@shopify/app-bridge/utilities";

let app: any = null;

export function initializeApp(shopifyApp: any) {
  app = shopifyApp;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  if (!app) {
    return {};
  }
  
  try {
    const sessionToken = await getSessionToken(app);
    return {
      "Authorization": `Bearer ${sessionToken}`,
      "Content-Type": "application/json",
    };
  } catch (error) {
    console.error("Failed to get session token:", error);
    return {
      "Content-Type": "application/json",
    };
  }
}

export async function apiGet<T>(endpoint: string): Promise<T> {
  const headers = await getAuthHeaders();
  
  const response = await fetch(endpoint, {
    method: "GET",
    headers,
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }
  
  return response.json();
}

export async function apiPost<T>(endpoint: string, data?: any): Promise<T> {
  const headers = await getAuthHeaders();
  
  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: data ? JSON.stringify(data) : undefined,
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }
  
  return response.json();
}

export async function apiPut<T>(endpoint: string, data: any): Promise<T> {
  const headers = await getAuthHeaders();
  
  const response = await fetch(endpoint, {
    method: "PUT",
    headers,
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }
  
  return response.json();
}

export async function apiDelete(endpoint: string): Promise<void> {
  const headers = await getAuthHeaders();
  
  const response = await fetch(endpoint, {
    method: "DELETE",
    headers,
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }
}

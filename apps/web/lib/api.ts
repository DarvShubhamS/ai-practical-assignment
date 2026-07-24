import { ApiError } from "./apiError";
import type {
  ApiErrorBody,
  Comment,
  Priority,
  Status,
  Ticket,
  TicketDetail,
  User,
} from "./types";

function getApiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) {
    throw new Error("NEXT_PUBLIC_API_URL is not set");
  }
  return url.replace(/\/$/, "");
}

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    if (
      body &&
      typeof body === "object" &&
      "error" in body &&
      body.error &&
      typeof body.error === "object"
    ) {
      throw new ApiError(response.status, body as ApiErrorBody);
    }
    throw new Error(`Request failed with status ${response.status}`);
  }

  return body as T;
}

export type ListTicketsParams = {
  q?: string;
  /** Passed through to the API; invalid values surface as 400. */
  status?: string;
};

export function listTickets(params: ListTicketsParams = {}): Promise<Ticket[]> {
  const search = new URLSearchParams();
  if (params.q?.trim()) {
    search.set("q", params.q.trim());
  }
  if (params.status) {
    search.set("status", params.status);
  }
  const query = search.toString();
  return request<Ticket[]>(`/tickets${query ? `?${query}` : ""}`);
}

export function getTicket(id: string): Promise<TicketDetail> {
  return request<TicketDetail>(`/tickets/${id}`);
}

export function listUsers(): Promise<User[]> {
  return request<User[]>("/users");
}

export type CreateTicketInput = {
  title: string;
  description: string;
  priority: Priority;
  createdBy: string;
  assignedTo?: string | null;
};

export function createTicket(input: CreateTicketInput): Promise<Ticket> {
  const body: Record<string, unknown> = {
    title: input.title,
    description: input.description,
    priority: input.priority,
    createdBy: input.createdBy,
  };
  if (input.assignedTo) {
    body.assignedTo = input.assignedTo;
  }
  return request<Ticket>("/tickets", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export type UpdateTicketInput = {
  title?: string;
  description?: string;
  priority?: Priority;
  assignedTo?: string | null;
};

export function updateTicket(
  id: string,
  input: UpdateTicketInput,
): Promise<Ticket> {
  return request<Ticket>(`/tickets/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function updateTicketStatus(
  id: string,
  status: Status,
): Promise<Ticket> {
  return request<Ticket>(`/tickets/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function addComment(
  ticketId: string,
  input: { message: string; createdBy: string },
): Promise<Comment> {
  return request<Comment>(`/tickets/${ticketId}/comments`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

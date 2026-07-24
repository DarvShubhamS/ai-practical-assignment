import type { ApiErrorBody } from "./types";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor(status: number, body: ApiErrorBody) {
    super(body.error.message);
    this.name = "ApiError";
    this.status = status;
    this.code = body.error.code;
    this.details = body.error.details;
  }
}

export function formatApiError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.details == null) {
      return error.message;
    }
    if (typeof error.details === "string") {
      return `${error.message}: ${error.details}`;
    }
    try {
      return `${error.message} (${JSON.stringify(error.details)})`;
    } catch {
      return error.message;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong";
}

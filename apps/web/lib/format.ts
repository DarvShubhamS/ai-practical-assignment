import type { EmbeddedUser } from "@/lib/types";

export function displayUserName(user: EmbeddedUser | null | undefined): string {
  if (!user) {
    return "Unassigned";
  }
  return user.name;
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString();
}

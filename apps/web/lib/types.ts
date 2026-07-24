export type Priority = "Low" | "Medium" | "High";

export type Status =
  | "Open"
  | "In Progress"
  | "Resolved"
  | "Closed"
  | "Cancelled";

export type EmbeddedUser = {
  id: string;
  name: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type Ticket = {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  assignedTo: EmbeddedUser | null;
  createdBy: EmbeddedUser;
  createdAt: string;
  updatedAt: string;
};

export type Comment = {
  id: string;
  ticketId: string;
  message: string;
  createdBy: EmbeddedUser;
  createdAt: string;
};

export type TicketDetail = Ticket & {
  comments: Comment[];
};

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    details: unknown;
  };
};

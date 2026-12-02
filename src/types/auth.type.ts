export interface SignupInput {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}
export interface User {
  id: number;
  name: string;
  email: string;
  role: "attendee" | "organizer";
  created_at: Date;
  updated_at: Date;
}
export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
}

export interface AuthUser extends User {
  password: string;
}
export interface LoginInput {
  email: string;
  password: string;
}
export type UserRole = "attendee" | "organizer";
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

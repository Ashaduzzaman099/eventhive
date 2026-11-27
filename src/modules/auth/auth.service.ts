
import bcrypt from "bcrypt";
import type { SignupInput } from "../../types/auth.type.js";
import { AppError } from "../../utils/app-error.js";
import { authRepository } from "./auth.repository.js";



const signupUser = async (input: SignupInput) => {
  const { name, email, password } = input;

  const role = input.role ?? "attendee";

  // 1. Validate role
  if (!["attendee", "organizer"].includes(role)) {
    throw new AppError(400, "Invalid user role");
  }

  // 2. Check duplicate email
  const existingUser = await authRepository.findUserByEmail(email);

  if (existingUser) {
    throw new AppError(409, "Email already exists");
  }

  // 3. Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // 4. Create user
  const user = await authRepository.createUser({
    name,
    email,
    password: hashedPassword,
    role,
  });

  return user;
};

export const authService={
    signupUser,
}

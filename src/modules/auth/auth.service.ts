
import bcrypt from "bcrypt";
import type { SignupInput } from "../../types/auth.type.js";
import { AppError } from "../../utils/app-error.js";
import { createUser, findUserByEmail } from "./auth.repository.js";



export const signupUser = async (input: SignupInput) => {
  const { name, email, password } = input;

  const role = input.role ?? "attendee";

  // 1. Validate role
  if (!["attendee", "organizer"].includes(role)) {
    throw new AppError(400, "Invalid user role");
  }

  // 2. Check duplicate email
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new AppError(409, "Email already exists");
  }

  // 3. Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // 4. Create user
  const user = await createUser({
    name,
    email,
    password: hashedPassword,
    role,
  });

  return user;
};

import bcrypt from "bcrypt";
import type { SignupInput } from "../../types/auth.type.js";
import { AppError } from "../../utils/app-error.js";
import { authRepository } from "./auth.repository.js";
import jwt, { type Secret } from "jsonwebtoken";
import { env } from "../../config/env.js";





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


interface LoginInput {
  email: string;
  password: string;
}

export const loginUser = async (input: LoginInput) => {
  const { email, password } = input;

  // 1. Find user
  const user = await authRepository.findUserForLogin(email);

  // Same error for invalid email and password
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  // 2. Compare password
  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  // 3. Check JWT secret
  const jwtSecret = env.JWT_SECRET;

  if (!jwtSecret) {
    throw new AppError(500, "JWT configuration error");
  }


  const token = jwt.sign(
  {
    id: user.id,
    role: user.role,
  },
  jwtSecret as Secret,
  {
    expiresIn: "7d",
  }
);

  // 5. Return safe user information
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};


export const authService={
    signupUser,
    loginUser,
}

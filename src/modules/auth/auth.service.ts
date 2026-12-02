import bcrypt from "bcrypt";
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { env } from "../../config/env.js";
import { EMAIL_REGEX, PASSWORD_REGEX, type SignupInput } from "../../types/auth.type.js";
import { AppError } from "../../utils/app-error.js";
import { authRepository } from "./auth.repository.js";


const signupUser = async (input: SignupInput) => {
  const { name, password } = input;
  const email = input.email?.trim().toLowerCase();

  const role = input.role ?? "attendee";

  if (!email || !EMAIL_REGEX.test(email)) {
    throw new AppError(400, "Invalid email format");
  }

  if (!password || !PASSWORD_REGEX.test(password)) {
    throw new AppError(
      400,
      "Password must be at least 8 characters long and include uppercase, lowercase, and a number"
    );
  }
  
  if (!["attendee", "organizer"].includes(role)) {
    throw new AppError(400, "Invalid user role");
  }

  
  const existingUser = await authRepository.findUserByEmail(email);

  if (existingUser) {
    throw new AppError(409, "Email already exists");
  }

  
  const hashedPassword = await bcrypt.hash(password, 10);

  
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


  const user = await authRepository.findUserForLogin(email);

  if (!user) {
    throw new AppError(401, "invalid email or password");
  }

 
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError(401, "invalid email or password");
  }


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
      expiresIn: env.JWT_EXPIRES_IN,
    } as SignOptions,
  );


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

export const authService = {
  signupUser,
  loginUser,
};

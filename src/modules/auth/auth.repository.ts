import { pool } from "../../config/db.js";
import type { AuthUser, CreateUserInput, User } from "../../types/auth.type.js";

const findUserByEmail = async (email: string): Promise<User | null> => {
  const result = await pool.query<User>(
    `SELECT *
     FROM users
     WHERE email = $1`,
    [email]
  );

  return result.rows[0] ?? null;
};

const createUser = async (userData: CreateUserInput) => {
  const { name, email, password, role } = userData;

  const result = await pool.query<User>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, password, role]
  );

  return result.rows[0];
};

const findUserForLogin = async (
  email: string
): Promise<AuthUser | null> => {
  const result = await pool.query<AuthUser>(
    `SELECT id, name, email, password, role, created_at, updated_at
     FROM users
     WHERE email = $1`,
    [email]
  );

  return result.rows[0] ?? null;
};

export const authRepository ={
    findUserByEmail,
    createUser,
    findUserForLogin,
}

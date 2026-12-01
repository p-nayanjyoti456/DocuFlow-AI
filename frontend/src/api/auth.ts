
import apiClient from "./client";

export interface User {
  id: number;
  email: string;
  is_active: boolean;
  role: "user" | "admin";
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export const login = async (
  credentials: LoginRequest
): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>(
    "/auth/login",
    credentials
  );

  return response.data;
};

export const register = async (
  credentials: RegisterRequest
): Promise<User> => {
  const response = await apiClient.post<User>(
    "/auth/register",
    credentials
  );

  return response.data;
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await apiClient.get<User>("/auth/me");

  return response.data;
};

import apiClient from "../../../services/apiClient";

export type AuthUser = {
  id: string;
  email: string;
  name?: string;
  role?: string;
};

type LoginCredentials = {
  email: string;
  password: string;
};

type AuthResponse = {
  user?: AuthUser;
  data?: AuthUser | { user?: AuthUser };
  id?: string;
  email?: string;
  name?: string;
  role?: string;
};

function readUser(payload: AuthResponse): AuthUser | undefined {
  const dataUser = payload.data && "user" in payload.data ? payload.data.user : payload.data;
  if (payload.user) return payload.user;
  if (dataUser && "id" in dataUser && "email" in dataUser) return dataUser as AuthUser;
  if (payload.id && payload.email) {
    return { id: payload.id, email: payload.email, name: payload.name, role: payload.role };
  }
  return undefined;
}

export async function login(credentials: LoginCredentials): Promise<AuthUser> {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", credentials);
  const user = readUser(data);

  if (!user) {
    throw new Error("The login response did not include a user.");
  }

  return user;
}

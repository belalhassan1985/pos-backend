export interface JwtPayload {
  tenantId: string;
  userId: string;
  role: string;
  email: string;
}

export interface AuthenticatedUser extends JwtPayload {}

export interface AuthResponse {
  accessToken: string;
  user: AuthenticatedUser;
}

export interface AuthUserSummary {
  id: string;
  email: string;
  role: string;
}

export interface AuthEmployeeSummary {
  id: string;
  employeeCode: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  department: string | null;
  position: string | null;
  branchId: string | null;
  role: string | null;
  status: string | null;
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  telegramOtpEnabled: boolean;
  user: AuthUserSummary;
  employee: AuthEmployeeSummary | null;
}

export interface CurrentUserProfile {
  id: string;
  email: string | null;
  role: string;
  lastSignInAt: string | null;
  employee: AuthEmployeeSummary | null;
}

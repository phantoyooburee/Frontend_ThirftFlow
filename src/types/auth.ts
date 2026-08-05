/**
 * Authentication DTOs mapped from C# Backend Models
 */

export interface InviteEmployeeRequest {
  email: string;
  roleId: number;
}

export interface RegisterRequest {
  invitationToken?: string | null;
  email?: string;
  username: string;
  password?: string;
  pin?: string;
  firstName?: string;
  lastName?: string;
}

export interface LoginRequest {
  username?: string;
  password?: string;
}

export interface AuthResponse {
  id: number;
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  roleName?: string;
  isFirstLogin: boolean;
  token?: string;
  branchId?: number;
}

export interface ForgotPasswordRequest {
  email?: string;
}

export interface ResetPasswordRequest {
  token?: string;
  password?: string;
  confirmPassword?: string;
}

export interface EmployeeUpdateRequest {
  firstName?: string;
  lastName?: string;
}

export interface ChangePasswordRequest {
  oldPassword?: string;
  newPassword?: string;
  confirmNewPassword?: string;
}

export interface ChagePinRequest {
  oldPin?: string;
  newPin?: string;
  confirmNewPin?: string;
}

export interface ResetPinWithPasswordRequest {
  password?: string;
  newPin?: string;
  confirmNewPin?: string;
}

export interface AdminForceResetPinRequest {
  newPin?: string;
  confirmNewPin?: string;
}

export interface ChangeRoleRequest {
  newRoleId: number;
}

// Wrapper สำหรับ Response จาก Backend
export interface ResultModel {
  code: string;
  value: string;
  description: string;
  showText: string;
}

export interface ResultListReply<T> {
  result: ResultModel;
  data: T;
  status: number | null;
}

export interface EmployeeSummaryDto {
  id: number;
  firstName: string;
  lastName: string;
  roleName: string;
  email: string;
  isActive: boolean;
}

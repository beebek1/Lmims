import { apiClient } from "../../shared/services/apiClient";
import type {
  ApiResponse,
  CreateMemberDto,
  DashboardStats,
  Member,
  MemberSummary,
  RegistrationOptions,
} from "./dashboard.types";

export const registerApi = (data: CreateMemberDto) =>
  apiClient.post<ApiResponse<string>>("/user/register", data);

export const getDashboardDetailsApi = () =>
  apiClient.get<ApiResponse<DashboardStats>>("/user/dashboard");

export const getRegistrationOptionsApi = () =>
  apiClient.get<ApiResponse<RegistrationOptions>>("/user/registration-options");

export const findUsersApi = (search: string) =>
  apiClient.get<ApiResponse<MemberSummary[]>>("/user/find-users", {
    params: { search },
  });

export const getUserApi = (memberId: string) =>
  apiClient.get<ApiResponse<Member>>("/user/user", {
    params: { memberId },
  });

export const updateUserApi = (memberId: string, data: CreateMemberDto) =>
  apiClient.patch<ApiResponse<string>>(`/user/${memberId}`, data);

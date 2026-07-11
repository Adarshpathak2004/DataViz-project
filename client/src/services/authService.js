import { apiClient } from "./apiClient";
import { AUTH } from "@/constants/endpoints";

export async function register({ name, email, password }) {
  const { data } = await apiClient.post(AUTH.register, { name, email, password });
  return data; // { success, message, user, token }
}

export async function login({ email, password }) {
  const { data } = await apiClient.post(AUTH.login, { email, password });
  return data; // { success, message, token, user }
}

export async function logout() {
  const { data } = await apiClient.post(AUTH.logout);
  return data;
}

export async function getMe() {
  const { data } = await apiClient.get(AUTH.me);
  return data.user;
}

export function googleLoginUrl() {
  return `${apiClient.defaults.baseURL}${AUTH.googleStart}`;
}

export async function updateProfile({ name }) {
  const { data } = await apiClient.put(AUTH.updateProfile, { name });
  return data.user;
}

export async function changePassword({ currentPassword, newPassword }) {
  const { data } = await apiClient.put(AUTH.changePassword, { currentPassword, newPassword });
  return data;
}

export async function uploadAvatar(file) {
  const formData = new FormData();
  formData.append("avatar", file);
  const { data } = await apiClient.post(AUTH.uploadAvatar, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.user;
}

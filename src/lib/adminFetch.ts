"use client";
import { getApi } from "./data";

/** fetch kèm token đăng nhập (cho các API chỉ dành cho quản trị viên). */
export async function adminFetch(url: string, init: RequestInit = {}) {
  const token = await getApi().accessToken().catch(() => null);
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(url, { ...init, headers });
}

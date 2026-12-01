"use client";
import type { DataApi } from "./api";
import { demoApi } from "./demo";
import { supabaseApi } from "./supabase";

let api: DataApi | null = null;

export function getApi(): DataApi {
  if (api) return api;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  api = url && key ? supabaseApi(url, key) : demoApi();
  return api;
}
export type { DataApi } from "./api";

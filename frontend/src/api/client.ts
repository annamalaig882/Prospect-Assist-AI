import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? import.meta.env.VITE_API_BASE_URL ?? "/api"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("prospect_admin_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export type Product = {
  _id: string;
  name: string;
  category: string;
  summary: string;
  features: string[];
  eligibility: string[];
  interestRate?: string;
  popular?: boolean;
};

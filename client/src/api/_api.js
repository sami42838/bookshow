import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || "";
const baseURL = rawBaseUrl.replace(/\/+$/, "");

const instance = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

export default instance;

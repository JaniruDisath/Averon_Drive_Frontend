import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:8080/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error.response?.data || { message: error.message })
);

export const getErrorMessage = (error, fallback = "Something went wrong") => {
  if (!error) {
    return fallback;
  }

  if (typeof error.details === "string") {
    return error.details;
  }

  if (error.details && typeof error.details === "object") {
    const firstFieldError = Object.values(error.details)[0];
    return firstFieldError || fallback;
  }

  return error.message || error.error || fallback;
};

export default apiClient;

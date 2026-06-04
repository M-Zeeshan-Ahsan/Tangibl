import axios from "axios";
import Cookies from "js-cookie";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    if (response.status >= 200 && response.status < 300) {
      return response.data;
    }
    return Promise.reject(response);
  },
  (error) => {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        const { status } = error.response;
        if (status === 401) {
          if (
            window.location.pathname !== "/signin" &&
            window.location.pathname !== "/otp"
          ) {
            Cookies.remove("token");
            window.location.href = "/signin";
          }
        }

        return Promise.reject(error);
      } else if (error.request) {
        return Promise.reject({
          status: 0,
          message: "No response from server",
        });
      } else {
        return Promise.reject({
          status: 0,
          message: error.message || "Request setup error",
        });
      }
    }

    return Promise.reject({
      status: 0,
      message: "Unexpected error occurred",
    });
  }
);

export default api;

import axios from "axios";
import { attachAccessToken, rejectAccessToken } from "./authInterceptor.js";

// api 요청을 생성하는 곳
const apiClient = axios.create({
  baseURL: import.meta.env?.VITE_API_BASE_URL || "/api",
  timeout: 10000,
});

// api요청 전에 가로채서 token을 달아주는 곳
apiClient.interceptors.request.use((config) => attachAccessToken(config, apiClient.getUri(config)));

apiClient.interceptors.response.use(undefined, async (error) => {
  if (error.response?.status === 401) await rejectAccessToken(error.config?.majuSessionToken);
  return Promise.reject(error);
});

export default apiClient;

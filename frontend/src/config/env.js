const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8001/api"
).trim().replace(/\/+$/, "");

const apiTimeout = Number(
  import.meta.env.VITE_API_TIMEOUT || 10000
);

if (!Number.isFinite(apiTimeout) || apiTimeout <= 0) {
  throw new Error("VITE_API_TIMEOUT không hợp lệ.");
}

export const ENV = Object.freeze({
  API_BASE_URL: apiBaseUrl,
  API_TIMEOUT: apiTimeout,
});

export default ENV;
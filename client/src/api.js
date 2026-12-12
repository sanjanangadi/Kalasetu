import axios from 'axios';
// Relative URL: the Express server serves both the site and /api, so no CORS needed.
const api = axios.create({ baseURL: '/api', withCredentials: true });
export const errMsg = (e, fallback) => e?.response?.data?.message || fallback;
export default api;

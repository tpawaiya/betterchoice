import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:3001/api' });

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

export const register = (data: object) => API.post('/auth/register', data);
export const login = (data: object) => API.post('/auth/login', data);
export const addLog = (data: object) => API.post('/logs', data);
export const getLogs = () => API.get('/logs');
export const getSummary = () => API.get('/logs/summary');
export const getMealSuggestions = (budget: number) => API.get(`/meals/suggestions?budget=${budget}`);
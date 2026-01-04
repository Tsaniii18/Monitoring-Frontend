import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Static data endpoints
export const getRouterInfo = async () => {
  const response = await api.get('/monitoring/router-info');
  return response.data;
};

export const getInterfaces = async () => {
  const response = await api.get('/monitoring/interfaces');
  return response.data;
};
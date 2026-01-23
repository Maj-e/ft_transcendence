import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000', // Cambiar al puerto de tu backend
});

export interface PingResponse {
  message: string;
}

export const testConnection = async (): Promise<PingResponse> => {
  const res = await api.get<PingResponse>('/health'); // Endpoint simple en backend
  return res.data;
};

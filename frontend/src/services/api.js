import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:5000/api",
  timeout: 10000
});

export const getSnippets = async (params = {}) => {
  const response = await api.get("/snippets", { params });
  return response.data;
};

export const getSnippet = async (id) => {
  const response = await api.get(`/snippets/${id}`);
  return response.data;
};

export const createSnippet = async (payload) => {
  const response = await api.post("/snippets", payload);
  return response.data;
};

export const updateSnippet = async (id, payload) => {
  const response = await api.put(`/snippets/${id}`, payload);
  return response.data;
};

export const deleteSnippet = async (id) => {
  const response = await api.delete(`/snippets/${id}`);
  return response.data;
};

export const analyzeSnippet = async (id) => {
  const response = await api.post(`/snippets/${id}/analyze`);
  return response.data;
};

export default api;

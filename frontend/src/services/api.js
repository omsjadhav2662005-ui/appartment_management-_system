import axios from "axios";

const API = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("admin");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => API.post("/auth/login", data),
  getProfile: () => API.get("/auth/profile"),
  updateProfile: (data) => API.put("/auth/profile", data),
};

export const dashboardAPI = {
  getStats: () => API.get("/dashboard"),
};

export const wingAPI = {
  getAll: () => API.get("/wings"),
  getOne: (id) => API.get(`/wings/${id}`),
  create: (data) => API.post("/wings", data),
  update: (id, data) => API.put(`/wings/${id}`, data),
  delete: (id) => API.delete(`/wings/${id}`),
};

export const flatAPI = {
  getAll: (params) => API.get("/flats", { params }),
  getOne: (id) => API.get(`/flats/${id}`),
  create: (data) => API.post("/flats", data),
  update: (id, data) => API.put(`/flats/${id}`, data),
  delete: (id) => API.delete(`/flats/${id}`),
};

export const residentAPI = {
  getAll: (params) => API.get("/residents", { params }),
  getOne: (id) => API.get(`/residents/${id}`),
  create: (data) => API.post("/residents", data),
  update: (id, data) => API.put(`/residents/${id}`, data),
  delete: (id) => API.delete(`/residents/${id}`),
};

export const vehicleAPI = {
  getAll: (params) => API.get("/vehicles", { params }),
  getOne: (id) => API.get(`/vehicles/${id}`),
  create: (data) => API.post("/vehicles", data),
  update: (id, data) => API.put(`/vehicles/${id}`, data),
  delete: (id) => API.delete(`/vehicles/${id}`),
};

export const maintenanceAPI = {
  getAll: (params) => API.get("/maintenance", { params }),
  getOne: (id) => API.get(`/maintenance/${id}`),
  create: (data) => API.post("/maintenance", data),
  update: (id, data) => API.put(`/maintenance/${id}`, data),
  delete: (id) => API.delete(`/maintenance/${id}`),
  getSummary: (params) => API.get("/maintenance/summary", { params }),
};

export const waterBillAPI = {
  getAll: (params) => API.get("/waterbills", { params }),
  getOne: (id) => API.get(`/waterbills/${id}`),
  create: (data) => API.post("/waterbills", data),
  update: (id, data) => API.put(`/waterbills/${id}`, data),
  delete: (id) => API.delete(`/waterbills/${id}`),
  getSummary: (params) => API.get("/waterbills/summary", { params }),
};

export default API;

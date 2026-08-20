import api from "./axios";

export async function getTasks(params = {}) {
  const response = await api.get("/task", {
    params,
  });

  return response.data;
}

export async function getAnalytics() {
  const response = await api.get("/task/analytics");

  return response.data;
}

export async function createTask(data) {
  const response = await api.post("/task", data);

  return response.data;
}

export async function updateTask(taskId, data) {
  const response = await api.patch(`/task/${taskId}`, data);

  return response.data;
}

export async function deleteTask(taskId) {
  const response = await api.delete(`/task/${taskId}`);

  return response.data;
}

export async function completeTask(taskId) {
  const response = await api.post(`/task/${taskId}/complete`);

  return response.data;
}

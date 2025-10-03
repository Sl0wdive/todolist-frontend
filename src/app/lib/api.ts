const URL = process.env.NEXT_PUBLIC_API_URL as string;

export interface Task {
  id: number;
  title: string;
  priority: number;
  done: boolean;
}

export const getToken = () => (typeof window !== 'undefined' ? localStorage.getItem('token') : null);

export const authHeader = () => ({
  Authorization: `Bearer ${getToken()}`,
  'Content-Type': 'application/json',
});

export const loginUser = async (email: string, password: string) => {
  const res = await fetch(`${URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

export const registerUser = async (username: string, email: string, password: string) => {
  const res = await fetch(`${URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

export const fetchTasks = async (): Promise<Task[]> => {
  const res = await fetch(`${URL}/tasks`, { headers: authHeader() });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

export const createTask = async (title: string, priority: number = 5): Promise<Task> => {
  const res = await fetch(`${URL}/tasks`, {
    method: 'POST',
    headers: authHeader(),
    body: JSON.stringify({ title, priority }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

export const updateTask = async (id: number, updates: Partial<Task>): Promise<Task> => {
  const res = await fetch(`${URL}/tasks/${id}`, {
    method: 'PATCH',
    headers: authHeader(),
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

export const deleteTask = async (id: number): Promise<void> => {
  const res = await fetch(`${URL}/tasks/${id}`, {
    method: 'DELETE',
    headers: authHeader(),
  });
  if (!res.ok) throw new Error(await res.text());
};
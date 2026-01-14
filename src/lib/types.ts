export type TaskCategory = "meeting" | "errand" | "work" | "personal" | "health";

export type Task = {
  id: string;
  title: string;
  time: string; // HH:mm format
  description?: string;
  isCompleted: boolean;
  category: TaskCategory;
  recurring: 'none' | 'daily' | 'weekly';
};

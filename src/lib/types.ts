export type ClassEntry = {
  id: string;
  subject: string;
  professor: string;
  room: string;
  dayOfWeek: number; // 0 for Sunday, 6 for Saturday
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
};

export type Task = {
  id: string;
  title: string;
  dueDate: string; // "YYYY-MM-DD"
  isCompleted: boolean;
  classId?: string; // Optional link to a class
};

export type StudySuggestion = {
    subject: string;
    task: string;
    startTime: string;
    endTime: string;
    day: string;
};

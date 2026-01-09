export type Batch = {
  id: string;
  name: string;
  chickCount: number;
  startDate: string; // YYYY-MM-DD
  status: 'active' | 'completed';
};

export type DailyLog = {
  id: string;
  batchId: string;
  date: string; // YYYY-MM-DD
  mortality: number;
  feedConsumption: number; // in kg
};

export type WeeklyData = {
  id: string;
  batchId: string;
  weekNumber: number;
  weight: number; // average weight in grams
};

export type Vaccination = {
  id: string;
  batchId: string;
  date: string; // YYYY-MM-DD
  name: string;
  notes?: string;
};

export type Note = {
  id: string;
  batchId: string;
  date: string; // YYYY-MM-DD
  content: string;
};

export type Transaction = {
  id: string;
  type: 'income' | 'expense';
  date: string; // YYYY-MM-DD
  description: string;
  amount: number;
};

export type FullBatch = Batch & {
  dailyLogs: DailyLog[];
  weeklyData: WeeklyData[];
  vaccinations: Vaccination[];
  notes: Note[];
};

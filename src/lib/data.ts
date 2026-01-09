import type { FullBatch, Transaction } from './types';

// In-memory store for demo purposes
export let batches: FullBatch[] = [
  {
    id: 'batch-001',
    name: 'Spring Flock 2024',
    chickCount: 500,
    startDate: new Date(new Date().setDate(new Date().getDate() - 28)).toISOString().split('T')[0],
    status: 'active',
    dailyLogs: [
      { id: 'dl-1', batchId: 'batch-001', date: new Date(new Date().setDate(new Date().getDate() - 27)).toISOString().split('T')[0], mortality: 2, feedConsumption: 10 },
      { id: 'dl-2', batchId: 'batch-001', date: new Date(new Date().setDate(new Date().getDate() - 20)).toISOString().split('T')[0], mortality: 1, feedConsumption: 25 },
      { id: 'dl-3', batchId: 'batch-001', date: new Date(new Date().setDate(new Date().getDate() - 13)).toISOString().split('T')[0], mortality: 0, feedConsumption: 40 },
      { id: 'dl-4', batchId: 'batch-001', date: new Date(new Date().setDate(new Date().getDate() - 6)).toISOString().split('T')[0], mortality: 1, feedConsumption: 60 },
    ],
    weeklyData: [
      { id: 'wd-1', batchId: 'batch-001', weekNumber: 1, weight: 180 },
      { id: 'wd-2', batchId: 'batch-001', weekNumber: 2, weight: 450 },
      { id: 'wd-3', batchId: 'batch-001', weekNumber: 3, weight: 900 },
      { id: 'wd-4', batchId: 'batch-001', weekNumber: 4, weight: 1500 },
    ],
    vaccinations: [
      { id: 'vac-1', batchId: 'batch-001', date: new Date(new Date().setDate(new Date().getDate() - 21)).toISOString().split('T')[0], name: 'Gumboro Vaccine' },
    ],
    notes: [
      { id: 'note-1', batchId: 'batch-001', date: new Date(new Date().setDate(new Date().getDate() - 15)).toISOString().split('T')[0], content: 'Increased ventilation due to warm weather.' },
    ],
  },
  {
    id: 'batch-002',
    name: 'Winter Batch 2023',
    chickCount: 1000,
    startDate: '2023-12-01',
    status: 'completed',
    dailyLogs: [],
    weeklyData: [],
    vaccinations: [],
    notes: [],
  },
];

export let transactions: Transaction[] = [
  { id: 't-1', type: 'expense', date: '2023-12-01', description: 'Purchase of 1000 chicks', amount: 1200 },
  { id: 't-2', type: 'expense', date: '2023-12-05', description: 'Feed purchase (starter)', amount: 800 },
  { id: 't-3', type: 'income', date: '2024-01-20', description: 'Sale of batch-002', amount: 7500 },
];

// API-like functions to interact with the in-memory store
export async function getBatches() {
  // In a real app, this would be a database call
  return Promise.resolve(batches);
}

export async function getBatchById(id: string) {
  return Promise.resolve(batches.find(b => b.id === id));
}

export async function getTransactions() {
  return Promise.resolve(transactions);
}

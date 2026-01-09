"use server";

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { batches, transactions } from '@/lib/data';
import type { Batch, DailyLog, WeeklyData, Vaccination, Note, Transaction } from '@/lib/types';
import { analyzeChickenGrowth as analyzeChickenGrowthFlow, type AnalyzeChickenGrowthInput } from '@/ai/flows/analyze-chicken-growth';

// --- Batch Actions ---
const addBatchSchema = z.object({
  name: z.string().min(3),
  chickCount: z.coerce.number().int().positive(),
  startDate: z.string().date(),
});

export async function addBatch(values: z.infer<typeof addBatchSchema>) {
  const validatedFields = addBatchSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid data provided." };
  }

  const { name, chickCount, startDate } = validatedFields.data;

  const newBatch: Batch = {
    id: `batch-${Date.now()}`,
    name,
    chickCount,
    startDate,
    status: 'active',
  };

  batches.unshift({ ...newBatch, dailyLogs: [], weeklyData: [], vaccinations: [], notes: [] });
  revalidatePath('/');
  return { success: true };
}

// --- Batch Detail Actions ---
const dailyLogSchema = z.object({
  batchId: z.string(),
  date: z.string().date(),
  mortality: z.coerce.number().int().min(0),
  feedConsumption: z.coerce.number().min(0),
});

export async function addDailyLog(values: z.infer<typeof dailyLogSchema>) {
  const validatedFields = dailyLogSchema.safeParse(values);
  if (!validatedFields.success) return { error: "Invalid data." };
  
  const { batchId, ...logData } = validatedFields.data;
  const batch = batches.find(b => b.id === batchId);
  if (!batch) return { error: "Batch not found." };
  
  const newLog: DailyLog = { id: `dl-${Date.now()}`, batchId, ...logData };
  batch.dailyLogs.push(newLog);
  revalidatePath(`/batch/${batchId}`);
  return { success: true };
}

const weeklyDataSchema = z.object({
  batchId: z.string(),
  weekNumber: z.coerce.number().int().positive(),
  weight: z.coerce.number().positive(),
});

export async function addWeeklyData(values: z.infer<typeof weeklyDataSchema>) {
  const validatedFields = weeklyDataSchema.safeParse(values);
  if (!validatedFields.success) return { error: "Invalid data." };

  const { batchId, ...data } = validatedFields.data;
  const batch = batches.find(b => b.id === batchId);
  if (!batch) return { error: "Batch not found." };

  const newWeeklyData: WeeklyData = { id: `wd-${Date.now()}`, batchId, ...data };
  batch.weeklyData.push(newWeeklyData);
  revalidatePath(`/batch/${batchId}`);
  return { success: true };
}

const noteSchema = z.object({
  batchId: z.string(),
  content: z.string().min(1)
});

export async function addNote(values: z.infer<typeof noteSchema>) {
    const validatedFields = noteSchema.safeParse(values);
    if (!validatedFields.success) return { error: "Invalid data." };
  
    const { batchId, content } = validatedFields.data;
    const batch = batches.find(b => b.id === batchId);
    if (!batch) return { error: "Batch not found." };
  
    const newNote: Note = { id: `note-${Date.now()}`, batchId, content, date: new Date().toISOString().split('T')[0] };
    batch.notes.push(newNote);
    revalidatePath(`/batch/${batchId}`);
    return { success: true };
}

const vaccinationSchema = z.object({
  batchId: z.string(),
  name: z.string().min(1),
  date: z.string().date(),
  notes: z.string().optional(),
});

export async function addVaccination(values: z.infer<typeof vaccinationSchema>) {
    const validatedFields = vaccinationSchema.safeParse(values);
    if (!validatedFields.success) return { error: "Invalid data." };
  
    const { batchId, ...vaccineData } = validatedFields.data;
    const batch = batches.find(b => b.id === batchId);
    if (!batch) return { error: "Batch not found." };
  
    const newVaccination: Vaccination = { id: `vac-${Date.now()}`, batchId, ...vaccineData };
    batch.vaccinations.push(newVaccination);
    revalidatePath(`/batch/${batchId}`);
    return { success: true };
}


// --- Finance Actions ---
const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  date: z.string().date(),
  description: z.string().min(1),
  amount: z.coerce.number().positive(),
});

export async function addTransaction(values: z.infer<typeof transactionSchema>) {
  const validatedFields = transactionSchema.safeParse(values);
  if (!validatedFields.success) return { error: "Invalid data." };
  
  const newTransaction: Transaction = { id: `t-${Date.now()}`, ...validatedFields.data };
  transactions.push(newTransaction);
  revalidatePath('/finance');
  return { success: true };
}

// --- AI Action ---
export async function analyzeGrowth(batchId: string) {
    const batch = batches.find(b => b.id === batchId);
    if (!batch) return { error: "Batch not found." };

    const weeklyDataForAI = batch.weeklyData.map(wd => {
        const weeklyLogs = batch.dailyLogs.filter(dl => {
            const logDate = new Date(dl.date);
            const startDate = new Date(batch.startDate);
            const weekNum = Math.floor((logDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 7)) + 1;
            return weekNum === wd.weekNumber;
        });
        const weeklyFeed = weeklyLogs.reduce((sum, log) => sum + log.feedConsumption, 0);
        const weeklyMortality = weeklyLogs.reduce((sum, log) => sum + log.mortality, 0);

        return {
            weekNumber: wd.weekNumber,
            weight: wd.weight,
            feedConsumption: weeklyFeed,
            mortality: weeklyMortality,
        }
    });

    const notes = batch.notes.map(n => `On ${n.date}: ${n.content}`).join('\n');

    const input: AnalyzeChickenGrowthInput = {
        batchDetails: {
            numberOfChicks: batch.chickCount,
            startingDate: batch.startDate,
        },
        weeklyData: weeklyDataForAI,
        notes,
    };

    try {
        const analysis = await analyzeChickenGrowthFlow(input);
        return { success: true, data: analysis };
    } catch (e) {
        console.error(e);
        return { error: "Failed to get AI analysis." };
    }
}

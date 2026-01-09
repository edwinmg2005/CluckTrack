import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { FullBatch } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-CA');
}

export function calculateAgeInWeeks(startDate: string): number {
  const start = new Date(startDate);
  const now = new Date();
  if (now < start) return 0;
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 7));
}

export function getLiveBirds(batch: FullBatch): number {
  const totalMortality = batch.dailyLogs.reduce((sum, log) => sum + log.mortality, 0);
  return batch.chickCount - totalMortality;
}

export function getBatchHealth(batch: FullBatch): { status: string; color: string } {
  const liveBirds = getLiveBirds(batch);
  const mortalityRate = (batch.chickCount - liveBirds) / batch.chickCount;

  if (mortalityRate > 0.1) {
    return { status: "Poor", color: "text-destructive" };
  }
  if (mortalityRate > 0.05) {
    return { status: "Fair", color: "text-amber-600 dark:text-amber-500" };
  }
  return { status: "Good", color: "text-green-600 dark:text-green-500" };
}

export function calculateFCR(totalWeightGainKg: number, totalFeedKg: number): number {
  if (totalWeightGainKg <= 0 || totalFeedKg <= 0) {
    return 0;
  }
  return totalFeedKg / totalWeightGainKg;
}

export function processWeeklyDataForTable(batch: FullBatch) {
  let cumulativeFeed = 0;
  let cumulativeMortality = 0;
  let cumulativeWeightGainGrams = 0;

  const weeklyLogs = batch.dailyLogs.reduce((acc, log) => {
    const logDate = new Date(log.date);
    const startDate = new Date(batch.startDate);
    const weekNumber = Math.floor((logDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 7)) + 1;
    if (!acc[weekNumber]) {
      acc[weekNumber] = { feed: 0, mortality: 0 };
    }
    acc[weekNumber].feed += log.feedConsumption;
    acc[weekNumber].mortality += log.mortality;
    return acc;
  }, {} as Record<number, { feed: number; mortality: number }>);
  
  return batch.weeklyData
    .sort((a, b) => a.weekNumber - b.weekNumber)
    .map(week => {
      const weeklyLog = weeklyLogs[week.weekNumber] || { feed: 0, mortality: 0 };
      const liveBirdsAtWeekStart = batch.chickCount - cumulativeMortality;
      
      cumulativeFeed += weeklyLog.feed;
      cumulativeMortality += weeklyLog.mortality;

      const totalWeightGrams = week.weight * liveBirdsAtWeekStart;
      const weightGainGrams = totalWeightGrams - cumulativeWeightGainGrams;
      cumulativeWeightGainGrams = totalWeightGrams;

      const fcr = calculateFCR(weightGainGrams / 1000, weeklyLog.feed);

      return {
        ...week,
        feedConsumption: weeklyLog.feed,
        mortality: weeklyLog.mortality,
        fcr: fcr.toFixed(2),
        avgFeedPerBird: liveBirdsAtWeekStart > 0 ? ((weeklyLog.feed * 1000) / liveBirdsAtWeekStart).toFixed(2) : '0.00'
      };
    });
}

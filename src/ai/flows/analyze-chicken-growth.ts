'use server';

/**
 * @fileOverview An AI agent for analyzing chicken growth performance.
 *
 * - analyzeChickenGrowth - A function that analyzes chicken growth performance and provides insights.
 * - AnalyzeChickenGrowthInput - The input type for the analyzeChickenGrowth function.
 * - AnalyzeChickenGrowthOutput - The return type for the analyzeChickenGrowth function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeChickenGrowthInputSchema = z.object({
  batchDetails: z.object({
    numberOfChicks: z.number().describe('The initial number of chicks in the batch.'),
    startingDate: z.string().describe('The starting date of the batch (YYYY-MM-DD).'),
  }).describe('Details of the chicken batch.'),
  weeklyData: z.array(
    z.object({
      weekNumber: z.number().describe('The week number of the data.'),
      weight: z.number().describe('The average weight of the chickens in grams.'),
      feedConsumption: z.number().describe('The total feed consumption in kilograms.'),
      mortality: z.number().describe('The number of mortalities in the week.'),
    })
  ).describe('Weekly data for the chicken batch.'),
  notes: z.string().optional().describe('Any additional notes about the batch.'),
});

export type AnalyzeChickenGrowthInput = z.infer<typeof AnalyzeChickenGrowthInputSchema>;

const AnalyzeChickenGrowthOutputSchema = z.object({
  yieldPrediction: z.string().describe('Predicted yield based on current growth data.'),
  futureImprovements: z.string().describe('Suggestions for improving farming practices.'),
  trendDetection: z.string().describe('Detected trends in the growth data.'),
  overallAssessment: z.string().describe('Overall assessment of the chicken growth performance.'),
});

export type AnalyzeChickenGrowthOutput = z.infer<typeof AnalyzeChickenGrowthOutputSchema>;

export async function analyzeChickenGrowth(input: AnalyzeChickenGrowthInput): Promise<AnalyzeChickenGrowthOutput> {
  return analyzeChickenGrowthFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeChickenGrowthPrompt',
  input: {schema: AnalyzeChickenGrowthInputSchema},
  output: {schema: AnalyzeChickenGrowthOutputSchema},
  prompt: `You are an expert in broiler chicken farming and data analysis. Analyze the provided chicken growth data and provide insights.

Batch Details:
Number of Chicks: {{{batchDetails.numberOfChicks}}}
Starting Date: {{{batchDetails.startingDate}}}

Weekly Data:
{{#each weeklyData}}
Week {{weekNumber}}:
  Weight: {{weight}} grams
  Feed Consumption: {{feedConsumption}} kg
  Mortality: {{mortality}}
{{/each}}

Additional Notes: {{{notes}}}

Based on this data, provide:

*  Yield Prediction: Estimate the final yield of the batch.
*  Future Improvements: Suggest improvements to optimize farming practices.
*  Trend Detection: Identify any significant trends in the growth data.
* Overall Assessment: Give overall assessment of the chicken growth performance.

Format your response in a concise and informative manner.
`,
});

const analyzeChickenGrowthFlow = ai.defineFlow(
  {
    name: 'analyzeChickenGrowthFlow',
    inputSchema: AnalyzeChickenGrowthInputSchema,
    outputSchema: AnalyzeChickenGrowthOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

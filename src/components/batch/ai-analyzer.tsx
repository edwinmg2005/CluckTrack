"use client";

import { useState, useTransition } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Sparkles, Lightbulb, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react';
import { analyzeGrowth } from '@/lib/actions';
import type { AnalyzeChickenGrowthOutput } from '@/ai/flows/analyze-chicken-growth';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

export function AIAnalyzer({ batchId }: { batchId: string }) {
  const [isPending, startTransition] = useTransition();
  const [analysis, setAnalysis] = useState<AnalyzeChickenGrowthOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = () => {
    startTransition(async () => {
      setAnalysis(null);
      setError(null);
      const result = await analyzeGrowth(batchId);
      if (result.success) {
        setAnalysis(result.data!);
      } else {
        setError(result.error!);
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center"><Sparkles className="mr-2 text-accent"/>AI Performance Evaluation</CardTitle>
        <CardDescription>
          Use Gemini to evaluate chicken growth performance, predict yield, and suggest improvements.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        {!analysis && !isPending && !error && (
            <div className="flex flex-col items-center gap-4 p-8 border-2 border-dashed rounded-lg">
                <Sparkles className="h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">Ready to analyze your batch data.</p>
                <Button onClick={handleAnalyze}>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Analyze Performance
                </Button>
            </div>
        )}

        {isPending && (
          <div className="flex flex-col items-center justify-center gap-4 p-8">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-muted-foreground">AI is analyzing your data... This may take a moment.</p>
          </div>
        )}

        {error && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Analysis Failed</AlertTitle>
                <AlertDescription>
                    {error} Please ensure you have enough weekly data logged.
                </AlertDescription>
                <Button onClick={handleAnalyze} variant="secondary" className="mt-4">
                    Try Again
                </Button>
            </Alert>
        )}

        {analysis && (
          <div className="space-y-6 text-left">
            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader><CardTitle className="flex items-center"><CheckCircle className="mr-2 text-green-500"/>Overall Assessment</CardTitle></CardHeader>
                    <CardContent><p>{analysis.overallAssessment}</p></CardContent>
                </Card>
                 <Card>
                    <CardHeader><CardTitle className="flex items-center"><TrendingUp className="mr-2 text-blue-500"/>Yield Prediction</CardTitle></CardHeader>
                    <CardContent><p>{analysis.yieldPrediction}</p></CardContent>
                </Card>
                 <Card>
                    <CardHeader><CardTitle className="flex items-center"><Lightbulb className="mr-2 text-yellow-500"/>Future Improvements</CardTitle></CardHeader>
                    <CardContent><p>{analysis.futureImprovements}</p></CardContent>
                </Card>
                 <Card>
                    <CardHeader><CardTitle className="flex items-center"><TrendingUp className="mr-2 text-purple-500"/>Trend Detection</CardTitle></CardHeader>
                    <CardContent><p>{analysis.trendDetection}</p></CardContent>
                </Card>
            </div>
            <div className="text-center">
                <Button onClick={handleAnalyze} variant="outline" disabled={isPending}>
                    {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Re-analyze
                </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

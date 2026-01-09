"use client";

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Bird,
  Calendar,
  AlertTriangle,
  Scale,
  Wheat,
  HeartPulse,
  Syringe,
  FileText,
  Sparkles,
  PlusCircle,
  Loader2,
  BarChart2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import type { FullBatch } from '@/lib/types';
import { calculateAgeInWeeks, getBatchHealth, getLiveBirds, formatDate, processWeeklyDataForTable } from '@/lib/utils';
import { addDailyLog, addNote, addVaccination, addWeeklyData } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { AIAnalyzer } from './ai-analyzer';

const dailyLogSchema = z.object({
  date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Please select a valid date." }),
  mortality: z.coerce.number().int().min(0, "Mortality can't be negative."),
  feedConsumption: z.coerce.number().min(0, "Feed consumption can't be negative."),
});
type DailyLogValues = z.infer<typeof dailyLogSchema>;

const weeklyDataSchema = z.object({
    weekNumber: z.coerce.number().int().positive("Week must be positive."),
    weight: z.coerce.number().positive("Weight must be positive."),
});
type WeeklyDataValues = z.infer<typeof weeklyDataSchema>;

const noteSchema = z.object({
    content: z.string().min(1, "Note content cannot be empty."),
});
type NoteValues = z.infer<typeof noteSchema>;

const vaccinationSchema = z.object({
    name: z.string().min(1, "Vaccine name is required."),
    date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Please select a valid date." }),
    notes: z.string().optional(),
});
type VaccinationValues = z.infer<typeof vaccinationSchema>;


export function BatchDetailsClient({ batch }: { batch: FullBatch }) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const dailyLogForm = useForm<DailyLogValues>({ resolver: zodResolver(dailyLogSchema), defaultValues: { date: new Date().toISOString().split('T')[0] } });
  const weeklyDataForm = useForm<WeeklyDataValues>({ resolver: zodResolver(weeklyDataSchema) });
  const noteForm = useForm<NoteValues>({ resolver: zodResolver(noteSchema) });
  const vaccinationForm = useForm<VaccinationValues>({ resolver: zodResolver(vaccinationSchema), defaultValues: { date: new Date().toISOString().split('T')[0] } });

  const handleFormSubmit = (action: (values: any) => Promise<any>, data: any, form: any, successMessage: string) => {
    startTransition(async () => {
      const result = await action({ ...data, batchId: batch.id });
      if (result.success) {
        toast({ title: successMessage });
        form.reset();
        // Here we'd typically close a dialog if the form was in one.
        // For simplicity, we just reset.
      } else {
        toast({ variant: 'destructive', title: 'Error', description: result.error || 'An error occurred.' });
      }
    });
  };

  const processedWeeklyData = processWeeklyDataForTable(batch);

  return (
    <div className="flex flex-col h-full">
      <header className="mb-6">
        <div className="flex items-center gap-4">
            <Bird className="w-10 h-10 text-primary hidden sm:block" />
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">{batch.name}</h1>
                <Badge variant={batch.status === 'active' ? 'default' : 'secondary'} className="mt-1">
                    {batch.status}
                </Badge>
            </div>
        </div>
      </header>
      
      <Tabs defaultValue="overview" className="flex-grow">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 mb-4">
          <TabsTrigger value="overview"><BarChart2 className="mr-2 h-4 w-4"/>Overview</TabsTrigger>
          <TabsTrigger value="daily"><HeartPulse className="mr-2 h-4 w-4"/>Daily Logs</TabsTrigger>
          <TabsTrigger value="weekly"><Scale className="mr-2 h-4 w-4"/>Weekly Stats</TabsTrigger>
          <TabsTrigger value="health"><Syringe className="mr-2 h-4 w-4"/>Health</TabsTrigger>
          <TabsTrigger value="ai"><Sparkles className="mr-2 h-4 w-4"/>AI Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
             <Card>
                <CardHeader>
                    <CardTitle>Batch Overview</CardTitle>
                    <CardDescription>Key performance indicators for {batch.name}.</CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-muted rounded-lg">
                        <div className="text-sm text-muted-foreground flex items-center mb-1"><Bird className="mr-2 h-4 w-4" /> Live Birds</div>
                        <div className="text-2xl font-bold">{getLiveBirds(batch)} / {batch.chickCount}</div>
                    </div>
                     <div className="p-4 bg-muted rounded-lg">
                        <div className="text-sm text-muted-foreground flex items-center mb-1"><Calendar className="mr-2 h-4 w-4" /> Batch Age</div>
                        <div className="text-2xl font-bold">{calculateAgeInWeeks(batch.startDate)} weeks</div>
                    </div>
                     <div className="p-4 bg-muted rounded-lg">
                        <div className="text-sm text-muted-foreground flex items-center mb-1"><AlertTriangle className="mr-2 h-4 w-4" /> Health Status</div>
                        <div className={`text-2xl font-bold ${getBatchHealth(batch).color}`}>{getBatchHealth(batch).status}</div>
                    </div>
                     <div className="p-4 bg-muted rounded-lg">
                        <div className="text-sm text-muted-foreground flex items-center mb-1"><FileText className="mr-2 h-4 w-4" /> Notes</div>
                        <div className="text-2xl font-bold">{batch.notes.length}</div>
                    </div>
                </CardContent>
             </Card>
        </TabsContent>

        <TabsContent value="daily">
            <Card>
                <CardHeader>
                    <CardTitle>Daily Logs</CardTitle>
                    <CardDescription>Daily mortality and feed consumption records.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={dailyLogForm.handleSubmit((data) => handleFormSubmit(addDailyLog, data, dailyLogForm, 'Daily log added'))} className="grid md:grid-cols-4 gap-4 mb-6 p-4 border rounded-lg">
                        <div className="space-y-1">
                            <Label htmlFor="date">Date</Label>
                            <Input id="date" type="date" {...dailyLogForm.register('date')} />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="mortality">Mortality</Label>
                            <Input id="mortality" type="number" {...dailyLogForm.register('mortality')} />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="feedConsumption">Feed (kg)</Label>
                            <Input id="feedConsumption" type="number" step="0.1" {...dailyLogForm.register('feedConsumption')} />
                        </div>
                        <Button type="submit" className="self-end" disabled={isPending}>{isPending ? <Loader2 className="animate-spin"/> : <PlusCircle className="mr-2 h-4 w-4"/>} Add Log</Button>
                    </form>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Mortality</TableHead>
                                <TableHead>Feed (kg)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {batch.dailyLogs.length > 0 ? batch.dailyLogs.map(log => (
                                <TableRow key={log.id}>
                                    <TableCell>{formatDate(log.date)}</TableCell>
                                    <TableCell>{log.mortality}</TableCell>
                                    <TableCell>{log.feedConsumption}</TableCell>
                                </TableRow>
                            )) : <TableRow><TableCell colSpan={3} className="text-center">No daily logs yet.</TableCell></TableRow>}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
        
        <TabsContent value="weekly">
            <Card>
                <CardHeader><CardTitle>Weekly Statistics</CardTitle></CardHeader>
                <CardContent>
                    <form onSubmit={weeklyDataForm.handleSubmit((data) => handleFormSubmit(addWeeklyData, data, weeklyDataForm, 'Weekly data added'))} className="grid md:grid-cols-3 gap-4 mb-6 p-4 border rounded-lg">
                        <div className="space-y-1">
                            <Label htmlFor="weekNumber">Week</Label>
                            <Input id="weekNumber" type="number" {...weeklyDataForm.register('weekNumber')} />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="weight">Avg Weight (g)</Label>
                            <Input id="weight" type="number" {...weeklyDataForm.register('weight')} />
                        </div>
                        <Button type="submit" className="self-end" disabled={isPending}>{isPending ? <Loader2 className="animate-spin"/> : <PlusCircle className="mr-2 h-4 w-4"/>} Add Data</Button>
                    </form>
                    <Table>
                        <TableHeader><TableRow><TableHead>Week</TableHead><TableHead>Avg. Weight (g)</TableHead><TableHead>Feed (kg)</TableHead><TableHead>Mortality</TableHead><TableHead>FCR</TableHead><TableHead>Avg Feed/Bird (g)</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {processedWeeklyData.length > 0 ? processedWeeklyData.map(week => (
                                <TableRow key={week.id}>
                                    <TableCell>{week.weekNumber}</TableCell>
                                    <TableCell>{week.weight}</TableCell>
                                    <TableCell>{week.feedConsumption.toFixed(2)}</TableCell>
                                    <TableCell>{week.mortality}</TableCell>
                                    <TableCell>{week.fcr}</TableCell>
                                    <TableCell>{week.avgFeedPerBird}</TableCell>
                                </TableRow>
                            )) : <TableRow><TableCell colSpan={6} className="text-center">No weekly data recorded.</TableCell></TableRow>}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
        
        <TabsContent value="health">
            <div className="grid md:grid-cols-2 gap-6">
                 <Card>
                    <CardHeader><CardTitle>Vaccinations</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={vaccinationForm.handleSubmit((data) => handleFormSubmit(addVaccination, data, vaccinationForm, 'Vaccination added'))} className="space-y-4 mb-6 p-4 border rounded-lg">
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <Label htmlFor="vac_name">Vaccine</Label>
                                    <Input id="vac_name" {...vaccinationForm.register('name')} />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="vac_date">Date</Label>
                                    <Input id="vac_date" type="date" {...vaccinationForm.register('date')} />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="vac_notes">Notes</Label>
                                <Textarea id="vac_notes" {...vaccinationForm.register('notes')} />
                            </div>
                            <Button type="submit" disabled={isPending}>{isPending ? <Loader2 className="animate-spin"/> : <PlusCircle className="mr-2 h-4 w-4"/>} Add Record</Button>
                        </form>
                        <Table><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Vaccine</TableHead><TableHead>Notes</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {batch.vaccinations.length > 0 ? batch.vaccinations.map(v => (
                                    <TableRow key={v.id}><TableCell>{formatDate(v.date)}</TableCell><TableCell>{v.name}</TableCell><TableCell>{v.notes}</TableCell></TableRow>
                                )) : <TableRow><TableCell colSpan={3} className="text-center">No vaccinations recorded.</TableCell></TableRow>}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
                    <CardContent>
                        <form onSubmit={noteForm.handleSubmit((data) => handleFormSubmit(addNote, data, noteForm, 'Note added'))} className="space-y-4 mb-6 p-4 border rounded-lg">
                             <div className="space-y-1">
                                <Label htmlFor="note_content">New Note</Label>
                                <Textarea id="note_content" {...noteForm.register('content')} />
                            </div>
                            <Button type="submit" disabled={isPending}>{isPending ? <Loader2 className="animate-spin"/> : <PlusCircle className="mr-2 h-4 w-4"/>} Add Note</Button>
                        </form>
                        <div className="space-y-4">
                            {batch.notes.length > 0 ? batch.notes.map(n => (
                                <div key={n.id} className="text-sm p-3 bg-muted rounded-md">
                                    <p className="font-semibold text-muted-foreground">{formatDate(n.date)}</p>
                                    <p>{n.content}</p>
                                </div>
                            )) : <p className="text-center text-muted-foreground">No notes added.</p>}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </TabsContent>

        <TabsContent value="ai">
            <AIAnalyzer batchId={batch.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

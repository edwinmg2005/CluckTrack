"use client";

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { addBatch } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const addBatchSchema = z.object({
  name: z.string().min(3, { message: 'Batch name must be at least 3 characters.' }),
  chickCount: z.coerce.number().int().positive({ message: 'Please enter a valid number of chicks.' }),
  startDate: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Please select a valid start date." }),
});

type AddBatchValues = z.infer<typeof addBatchSchema>;

export function AddBatchDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const form = useForm<AddBatchValues>({
    resolver: zodResolver(addBatchSchema),
    defaultValues: {
      name: '',
      chickCount: 0,
      startDate: new Date().toISOString().split('T')[0],
    },
  });

  const onSubmit = (data: AddBatchValues) => {
    startTransition(async () => {
      const result = await addBatch(data);
      if (result.success) {
        toast({
          title: 'Batch Added',
          description: `The batch "${data.name}" has been successfully created.`,
        });
        setOpen(false);
        form.reset();
      } else {
        // This is a simple error handling. A real app might show errors next to fields.
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error || 'Something went wrong.',
        });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle className="font-headline">Add New Batch</DialogTitle>
            <DialogDescription>
              Enter the details for your new chicken batch to start tracking.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Batch Name
              </Label>
              <Input id="name" {...form.register('name')} className="col-span-3" />
              {form.formState.errors.name && <p className="col-span-4 text-xs text-destructive text-right">{form.formState.errors.name.message}</p>}
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="chickCount" className="text-right">
                No. of Chicks
              </Label>
              <Input id="chickCount" type="number" {...form.register('chickCount')} className="col-span-3" />
              {form.formState.errors.chickCount && <p className="col-span-4 text-xs text-destructive text-right">{form.formState.errors.chickCount.message}</p>}
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="startDate" className="text-right">
                Start Date
              </Label>
              <Input id="startDate" type="date" {...form.register('startDate')} className="col-span-3" />
              {form.formState.errors.startDate && <p className="col-span-4 text-xs text-destructive text-right">{form.formState.errors.startDate.message}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Batch
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

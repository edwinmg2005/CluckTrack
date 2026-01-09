import Image from 'next/image';
import Link from 'next/link';
import { getBatches } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Bird, Calendar, ChevronsRight, PlusCircle, AlertTriangle } from 'lucide-react';
import { AddBatchDialog } from '@/components/dashboard/add-batch-dialog';
import { calculateAgeInWeeks, getBatchHealth, getLiveBirds } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import placeholderImages from '@/lib/placeholder-images.json';

export default async function DashboardPage() {
  const batches = await getBatches();
  const emptyStateImage = placeholderImages.placeholderImages.find(p => p.id === "empty-coop");

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">Dashboard</h1>
          <p className="text-muted-foreground">An overview of your chicken batches.</p>
        </div>
        <AddBatchDialog>
          <Button>
            <PlusCircle className="mr-2" />
            Add New Batch
          </Button>
        </AddBatchDialog>
      </header>

      {batches.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {batches.map((batch) => {
            const liveBirds = getLiveBirds(batch);
            const batchHealth = getBatchHealth(batch);
            return (
              <Card key={batch.id} className="flex flex-col transition-all hover:shadow-md hover:-translate-y-1">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="font-headline text-2xl">{batch.name}</CardTitle>
                      <CardDescription>
                        <Badge variant={batch.status === 'active' ? 'default' : 'secondary'} className="mt-1">
                          {batch.status}
                        </Badge>
                      </CardDescription>
                    </div>
                    <Bird className="w-8 h-8 text-accent" />
                  </div>
                </CardHeader>
                <CardContent className="flex-grow">
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center"><Bird className="mr-2 h-4 w-4" /> Live Birds</span>
                      <span className="font-medium">{liveBirds} / {batch.chickCount}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center"><Calendar className="mr-2 h-4 w-4" /> Batch Age</span>
                      <span className="font-medium">{calculateAgeInWeeks(batch.startDate)} weeks</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center"><AlertTriangle className="mr-2 h-4 w-4" /> Health Status</span>
                      <span className={`font-medium ${batchHealth.color}`}>
                        {batchHealth.status}
                      </span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button asChild variant="ghost" className="w-full">
                    <Link href={`/batch/${batch.id}`}>
                      View Details <ChevronsRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center flex-grow p-8 text-center bg-card-foreground/5 rounded-lg border-2 border-dashed border-border">
          {emptyStateImage && (
            <Image
              src={emptyStateImage.imageUrl}
              alt={emptyStateImage.description}
              width={300}
              height={200}
              className="mb-4 rounded-lg"
              data-ai-hint={emptyStateImage.imageHint}
            />
          )}
          <h2 className="text-2xl font-semibold font-headline">No Batches Yet</h2>
          <p className="mt-2 text-muted-foreground">Get started by adding your first chicken batch.</p>
          <AddBatchDialog>
            <Button className="mt-4">
              <PlusCircle className="mr-2" />
              Add First Batch
            </Button>
          </AddBatchDialog>
        </div>
      )}
    </div>
  );
}

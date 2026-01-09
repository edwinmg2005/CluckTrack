import { notFound } from 'next/navigation';
import { getBatchById } from '@/lib/data';
import { BatchDetailsClient } from '@/components/batch/batch-details-client';

type BatchDetailPageProps = {
  params: {
    id: string;
  };
};

export default async function BatchDetailPage({ params }: BatchDetailPageProps) {
  const batch = await getBatchById(params.id);

  if (!batch) {
    notFound();
  }

  return <BatchDetailsClient batch={batch} />;
}

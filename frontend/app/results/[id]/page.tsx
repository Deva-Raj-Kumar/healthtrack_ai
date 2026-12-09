import { ResultsView } from "@/components/ResultsView";

interface ResultDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ResultDetailPage({ params }: ResultDetailPageProps) {
  const { id } = await params;
  return <ResultsView explicitId={id} />;
}

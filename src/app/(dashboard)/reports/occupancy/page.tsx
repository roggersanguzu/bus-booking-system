export const dynamic = "force-dynamic";
import { getAnalytics } from "@/services/analytics.service";
import { ReportView } from "@/components/dashboard/ReportView";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const { days } = await searchParams;
  return (
    <ReportView
      mode="occupancy"
      data={await getAnalytics(Number(days) || 30)}
    />
  );
}

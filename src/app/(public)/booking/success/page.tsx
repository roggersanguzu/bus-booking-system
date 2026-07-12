import { redirect } from "next/navigation";
import { SuccessClient } from "@/components/booking/SuccessClient";

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ reference?: string }> }) {
  const { reference } = await searchParams;
  if (!reference) redirect("/booking");
  return <SuccessClient reference={reference}/>;
}

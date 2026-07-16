import { SettingsForm } from "@/components/dashboard/SettingsForm";
import { connectDatabase } from "@/lib/mongodb";
import { Company } from "@/models/Company";
export const dynamic = "force-dynamic";
export default async function Page() {
  await connectDatabase();
  const item = await Company.findOne({ key: "primary" }).lean();
  return (
    <SettingsForm
      mode="company"
      initial={{
        name: item?.name ?? "Bus Booking App",
        legalName: item?.legalName ?? "",
        phone: item?.phone ?? "+256",
        email: item?.email ?? "",
        website: item?.website ?? "",
        taxId: item?.taxId ?? "",
        primaryColor: item?.brand?.primaryColor ?? "#0B4F6C",
        accentColor: item?.brand?.accentColor ?? "#E8A73A",
        logoUrl: item?.brand?.logoUrl ?? "",
      }}
    />
  );
}

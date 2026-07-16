import { connectDatabase } from "@/lib/mongodb";
import { Driver } from "@/models/Driver";
import { User } from "@/models/User";

export type DriverUserOption = {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  available: boolean;
  linkedUserId?: string;
};

export async function driverUserOptions(currentUserId?: string): Promise<DriverUserOption[]> {
  await connectDatabase();
  const [drivers, accounts] = await Promise.all([
    Driver.find({ status: "active" }).sort({ lastName: 1, firstName: 1 }).lean(),
    User.find({ role: "driver" }).select("driverProfile email").lean(),
  ]);
  const linkedByProfile = new Map(
    accounts.filter((account) => account.driverProfile).map((account) => [String(account.driverProfile), String(account._id)]),
  );
  const linkedByEmail = new Map(accounts.map((account) => [account.email.toLowerCase(), String(account._id)]));

  return drivers.map((driver) => {
    const linkedUserId = linkedByProfile.get(String(driver._id)) || (driver.email ? linkedByEmail.get(driver.email.toLowerCase()) : undefined);
    return {
      id: String(driver._id), employeeId: driver.employeeId,
      name: `${driver.firstName} ${driver.lastName}`,
      email: driver.email || "", phone: driver.phone,
      available: !linkedUserId || linkedUserId === currentUserId,
      linkedUserId,
    };
  });
}

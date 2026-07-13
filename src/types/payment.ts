export type PaymentMethod = "mtn_momo" | "cash";

export type PublicPayment = {
  id: string;
  reference: string;
  providerReference: string;
  status: "pending" | "successful" | "failed";
  method: PaymentMethod;
  amount: number;
  phone: string;
  mode?: "sandbox" | "production";
};

import { randomUUID } from "crypto";
import { getEnv } from "@/config/env";

type RequestPayment = {
  amount: number;
  phone: string;
  reference: string;
  description: string;
};

export class MomoProviderError extends Error {
  constructor(
    public operation: string,
    public status: number,
    public providerMessage?: string,
  ) {
    super(`MOMO_${operation}_${status}`);
  }
}

function normalizePhone(phone: string) {
  return phone.replace(/^\+/, "");
}

async function getAccessToken() {
  const env = getEnv();
  const credentials = Buffer.from(
    `${env.MOMO_API_USER}:${env.MOMO_API_KEY}`,
  ).toString("base64");
  const response = await fetch(`${env.MOMO_BASE_URL}/collection/token/`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Ocp-Apim-Subscription-Key": env.MOMO_SUBSCRIPTION_KEY!,
    },
    cache: "no-store",
  });
  if (!response.ok)
    throw new MomoProviderError(
      "TOKEN",
      response.status,
      (await response.text()).slice(0, 300),
    );
  return ((await response.json()) as { access_token: string }).access_token;
}

export function isMomoSimulation() {
  const env = getEnv();
  return env.MOMO_ENVIRONMENT === "sandbox" && !env.MOMO_SUBSCRIPTION_KEY;
}

export async function requestMomoPayment(input: RequestPayment) {
  const env = getEnv();
  const providerReference = randomUUID();
  if (isMomoSimulation())
    return {
      providerReference,
      status: "PENDING",
      simulated: true,
      providerCurrency:
        env.MOMO_ENVIRONMENT === "sandbox" ? "EUR" : env.MOMO_CURRENCY,
    };
  const token = await getAccessToken();
  const providerCurrency =
    env.MOMO_ENVIRONMENT === "sandbox" ? "EUR" : env.MOMO_CURRENCY;
  const callback = env.MOMO_CALLBACK_URL
    ? new URL(env.MOMO_CALLBACK_URL)
    : null;
  const canReceiveCallback =
    callback?.protocol === "https:" &&
    !["localhost", "127.0.0.1"].includes(callback.hostname);
  const response = await fetch(
    `${env.MOMO_BASE_URL}/collection/v1_0/requesttopay`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Reference-Id": providerReference,
        "X-Target-Environment": env.MOMO_TARGET_ENVIRONMENT,
        "Ocp-Apim-Subscription-Key": env.MOMO_SUBSCRIPTION_KEY!,
        "Content-Type": "application/json",
        ...(canReceiveCallback
          ? { "X-Callback-Url": env.MOMO_CALLBACK_URL! }
          : {}),
      },
      body: JSON.stringify({
        amount: String(input.amount),
        currency: providerCurrency,
        externalId: input.reference,
        payer: { partyIdType: "MSISDN", partyId: normalizePhone(input.phone) },
        payerMessage: input.description,
      payeeNote: `Bus Booking ${input.reference}`,
      }),
    },
  );
  if (!response.ok)
    throw new MomoProviderError(
      "REQUEST",
      response.status,
      (await response.text()).slice(0, 300),
    );
  return {
    providerReference,
    status: "PENDING",
    simulated: false,
    providerCurrency,
  };
}

export async function getMomoPaymentStatus(providerReference: string) {
  const env = getEnv();
  if (isMomoSimulation()) return { status: "SUCCESSFUL", simulated: true };
  const token = await getAccessToken();
  const response = await fetch(
    `${env.MOMO_BASE_URL}/collection/v1_0/requesttopay/${providerReference}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Target-Environment": env.MOMO_TARGET_ENVIRONMENT,
        "Ocp-Apim-Subscription-Key": env.MOMO_SUBSCRIPTION_KEY!,
      },
      cache: "no-store",
    },
  );
  if (!response.ok)
    throw new MomoProviderError(
      "STATUS",
      response.status,
      (await response.text()).slice(0, 300),
    );
  return (await response.json()) as { status: string; reason?: string };
}

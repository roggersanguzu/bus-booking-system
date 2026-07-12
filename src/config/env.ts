import { z } from "zod";

const envSchema = z.object({
  MONGODB_URI: z.string().min(1),
  NEXTAUTH_SECRET: z.string().min(16).optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  MOMO_ENVIRONMENT: z.enum(["sandbox", "production"]).default("sandbox"),
  MOMO_BASE_URL: z.string().url().default("https://sandbox.momodeveloper.mtn.com"),
  MOMO_SUBSCRIPTION_KEY: z.string().optional(),
  MOMO_API_USER: z.string().optional(),
  MOMO_API_KEY: z.string().optional(),
  MOMO_TARGET_ENVIRONMENT: z.string().default("sandbox"),
  MOMO_CURRENCY: z.string().length(3).default("UGX"),
  MOMO_CALLBACK_URL: z.string().url().optional(),
});

export type AppEnv = z.infer<typeof envSchema>;

let cached: AppEnv | undefined;

export function getEnv(): AppEnv {
  if (!cached) cached = envSchema.parse(process.env);
  return cached;
}

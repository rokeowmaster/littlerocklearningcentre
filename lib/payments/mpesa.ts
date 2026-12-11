import { Buffer } from "node:buffer";

export type MpesaConfig = {
  environment: "sandbox" | "production";
  consumerKey: string;
  consumerSecret: string;
  shortCode: string;
  transactionType: "CustomerPayBillOnline" | "CustomerBuyGoodsOnline";
  passkey: string;
  callbackUrl: string;
  callbackToken: string;
  baseUrl: string;
};

export function getMpesaConfig(): MpesaConfig | null {
  const environment = process.env.MPESA_ENVIRONMENT;
  const consumerKey = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  const shortCode = process.env.MPESA_SHORT_CODE;
  const transactionType = process.env.MPESA_TRANSACTION_TYPE;
  const passkey = process.env.MPESA_PASSKEY;
  const callbackUrl = process.env.MPESA_CALLBACK_URL;
  const callbackToken = process.env.MPESA_CALLBACK_TOKEN;

  if (environment !== "sandbox" && environment !== "production") return null;
  if (
    !consumerKey ||
    !consumerSecret ||
    !shortCode ||
    (transactionType !== "CustomerPayBillOnline" &&
      transactionType !== "CustomerBuyGoodsOnline") ||
    !passkey ||
    !callbackUrl ||
    !callbackToken ||
    !/^\d{5,7}$/.test(shortCode) ||
    !/^[a-zA-Z0-9_-]{32,128}$/.test(callbackToken)
  ) {
    return null;
  }

  return {
    environment,
    consumerKey,
    consumerSecret,
    shortCode,
    transactionType,
    passkey,
    callbackUrl,
    callbackToken,
    baseUrl:
      environment === "production"
        ? "https://api.safaricom.co.ke"
        : "https://sandbox.safaricom.co.ke",
  };
}

export function isValidMpesaCallbackUrl(url: string, token: string) {
  try {
    const callback = new URL(url);
    return (
      callback.protocol === "https:" &&
      callback.pathname.endsWith(`/callback/${token}`)
    );
  } catch {
    return false;
  }
}

export async function getMpesaAccessToken(config: MpesaConfig) {
  const response = await fetch(
    `${config.baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
    {
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${config.consumerKey}:${config.consumerSecret}`
        ).toString("base64")}`,
      },
      signal: AbortSignal.timeout(10_000),
    }
  );
  const result: unknown = await response.json();

  if (
    !response.ok ||
    typeof result !== "object" ||
    result === null ||
    !("access_token" in result) ||
    typeof result.access_token !== "string"
  ) {
    throw new Error("Safaricom authentication failed.");
  }

  return result.access_token;
}

export function getMpesaTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const value = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${value("year")}${value("month")}${value("day")}${value("hour")}${value("minute")}${value("second")}`;
}

export function getMpesaPassword(config: MpesaConfig, timestamp: string) {
  return Buffer.from(
    `${config.shortCode}${config.passkey}${timestamp}`
  ).toString("base64");
}

export function normalizeKenyanPhone(value: string) {
  const digits = value.replace(/[\s()+-]/g, "");
  const normalized = digits.startsWith("0")
    ? `254${digits.slice(1)}`
    : digits;

  return /^254[17]\d{8}$/.test(normalized) ? normalized : null;
}

export function getSchoolFee(
  classLevel: string,
  chargeType: "tuition" | "admission"
) {
  const isPrePrimary = ["playgroup", "pp1", "pp2"].includes(classLevel);
  const isGrade = ["grade_1", "grade_2", "grade_3"].includes(classLevel);

  if (!isPrePrimary && !isGrade) return null;
  if (chargeType === "admission") return isPrePrimary ? 1000 : 1500;

  return isPrePrimary ? 3500 : 4000;
}

export function getDarajaErrorMessage(result: unknown) {
  if (
    typeof result === "object" &&
    result !== null &&
    "errorMessage" in result &&
    typeof result.errorMessage === "string"
  ) {
    return result.errorMessage;
  }

  if (
    typeof result === "object" &&
    result !== null &&
    "ResponseDescription" in result &&
    typeof result.ResponseDescription === "string"
  ) {
    return result.ResponseDescription;
  }

  return "Safaricom could not start the payment request.";
}

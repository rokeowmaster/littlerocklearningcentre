import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "../../../../lib/supabase/admin";
import {
  getSupabaseConfig,
  getSupabaseSecretKey,
} from "../../../../lib/supabase/config";
import type { StudentClass } from "../../../../lib/supabase/database.types";

const studentClasses = new Set([
  "playgroup",
  "pp1",
  "pp2",
  "grade_1",
  "grade_2",
  "grade_3",
]);

function isStudentClass(value: string): value is StudentClass {
  return studentClasses.has(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isValidName(value: string) {
  return (
    value.length >= 2 &&
    value.length <= 100 &&
    !/[\u0000-\u001f\u007f]/.test(value)
  );
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");

  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json(
      { error: "This application could not be verified. Please refresh and try again." },
      { status: 403 }
    );
  }

  if (!getSupabaseConfig() || !getSupabaseSecretKey()) {
    return NextResponse.json(
      { error: "Online registration is not available yet. Please call the school." },
      { status: 503 }
    );
  }

  let body: unknown;

  try {
    const payload = await request.text();
    if (payload.length > 8000) {
      return NextResponse.json(
        { error: "Your application is too large. Please shorten the message and try again." },
        { status: 413 }
      );
    }
    body = JSON.parse(payload);
  } catch {
    return NextResponse.json(
      { error: "Please check the application details and try again." },
      { status: 400 }
    );
  }

  if (!isRecord(body)) {
    return NextResponse.json(
      { error: "Please check the application details and try again." },
      { status: 400 }
    );
  }

  if (cleanText(body.website)) {
    return NextResponse.json({ submitted: true });
  }

  const guardianName = cleanText(body.guardianName);
  const guardianEmail = cleanText(body.guardianEmail).toLowerCase();
  const guardianPhone = cleanText(body.guardianPhone);
  const studentName = cleanText(body.studentName);
  const requestedClass = cleanText(body.requestedClass);
  const message = cleanText(body.message);
  const phoneDigits = guardianPhone.replace(/\D/g, "");

  if (
    (body.message !== undefined && typeof body.message !== "string") ||
    !isValidName(guardianName) ||
    !isValidName(studentName) ||
    guardianEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guardianEmail) ||
    guardianPhone.length > 24 ||
    !/^\+?[0-9][0-9\s().-]{6,23}$/.test(guardianPhone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15 ||
    !isStudentClass(requestedClass) ||
    message.length > 1000 ||
    !/^[\u0009\u000a\u000d\u0020-\u007e\u00a0-\uffff]*$/.test(message) ||
    body.consent !== "yes"
  ) {
    return NextResponse.json(
      { error: "Please check each field and make sure you’ve agreed to be contacted." },
      { status: 400 }
    );
  }

  try {
    const { error } = await createSupabaseAdminClient()
      .from("admissions_applications")
      .insert({
        guardian_name: guardianName,
        guardian_email: guardianEmail,
        guardian_phone: guardianPhone,
        student_name: studentName,
        requested_class: requestedClass,
        message: message || null,
        consent_at: new Date().toISOString(),
      });

    if (error) {
      console.error("Could not save an admissions application.", error.message);
      return NextResponse.json(
        { error: "We couldn’t save your application. Please try again or call the school." },
        { status: 500 }
      );
    }

    return NextResponse.json({ submitted: true }, { status: 201 });
  } catch (error) {
    console.error(
      "Could not connect to save an admissions application.",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "We couldn’t save your application. Please try again or call the school." },
      { status: 500 }
    );
  }
}

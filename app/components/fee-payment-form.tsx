"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { StudentClass } from "../../lib/supabase/database.types";

type Student = {
  id: string;
  full_name: string;
  class_level: StudentClass;
};

type PaymentStatusResponse = {
  status: "pending" | "paid" | "failed";
  receipt: string | null;
  message: string | null;
};

const tuitionByClass: Record<StudentClass, number> = {
  playgroup: 3500,
  pp1: 3500,
  pp2: 3500,
  grade_1: 4000,
  grade_2: 4000,
  grade_3: 4000,
};

const admissionByClass: Record<StudentClass, number> = {
  playgroup: 1000,
  pp1: 1000,
  pp2: 1000,
  grade_1: 1500,
  grade_2: 1500,
  grade_3: 1500,
};

function classLabel(value: StudentClass) {
  return value
    .replace("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function FeePaymentForm({ students }: { students: Student[] }) {
  const router = useRouter();
  const [studentId, setStudentId] = useState(students[0]?.id ?? "");
  const [chargeType, setChargeType] = useState<"tuition" | "admission">("tuition");
  const [term, setTerm] = useState("Term 1");
  const [academicYear, setAcademicYear] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPaid, setIsPaid] = useState(false);

  const student = students.find((item) => item.id === studentId);
  const amount = student
    ? chargeType === "tuition"
      ? tuitionByClass[student.class_level]
      : admissionByClass[student.class_level]
    : 0;

  async function waitForConfirmation(paymentRequestId: string) {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const response = await fetch(
        `/api/payments/mpesa/status/${encodeURIComponent(paymentRequestId)}`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error("Unable to check payment status. Please refresh the portal.");
      }

      const result = (await response.json()) as PaymentStatusResponse;

      if (result.status === "paid") {
        setIsPaid(true);
        setMessage(
          result.receipt
            ? `Payment confirmed. M-Pesa receipt: ${result.receipt}`
            : "Payment confirmed and added to your fee record."
        );
        router.refresh();
        return;
      }

      if (result.status === "failed") {
        setMessage(
          result.message ??
            "The payment was not completed. You can try again when ready."
        );
        return;
      }
    }

    setMessage(
      "The request is still pending. Check your M-Pesa prompt, then refresh this portal to see the receipt."
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsPaid(false);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/payments/mpesa/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          chargeType,
          periodLabel:
            chargeType === "admission"
              ? "Admission"
              : `${academicYear.trim()} ${term}`,
          phone,
        }),
      });
      const result: { error?: string; paymentRequestId?: string } =
        await response.json();

      if (!response.ok || !result.paymentRequestId) {
        setMessage(result.error ?? "We couldn’t start the M-Pesa request.");
        return;
      }

      setMessage(
        "M-Pesa prompt sent. Enter your PIN on your phone to approve the payment."
      );
      await waitForConfirmation(result.paymentRequestId);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The payment service could not be reached. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="portal-form payment-form" onSubmit={handleSubmit}>
      <label htmlFor="payment-student">Learner</label>
      <select
        id="payment-student"
        onChange={(event) => setStudentId(event.target.value)}
        required
        value={studentId}
      >
        {students.map((item) => (
          <option key={item.id} value={item.id}>
            {item.full_name} · {classLabel(item.class_level)}
          </option>
        ))}
      </select>

      <label htmlFor="payment-type">Fee</label>
      <select
        id="payment-type"
        onChange={(event) =>
          setChargeType(event.target.value as "tuition" | "admission")
        }
        value={chargeType}
      >
        <option value="tuition">Tuition fee · per term</option>
        <option value="admission">Admission fee · one time</option>
      </select>

      {chargeType === "tuition" ? (
        <div className="payment-period-fields">
          <div>
            <label htmlFor="payment-year">Academic year</label>
            <input
              id="payment-year"
              inputMode="numeric"
              maxLength={4}
              minLength={4}
              onChange={(event) => setAcademicYear(event.target.value)}
              pattern="20[0-9]{2}"
              placeholder="e.g. 2026"
              required
              value={academicYear}
            />
          </div>
          <div>
            <label htmlFor="payment-term">Term</label>
            <select
              id="payment-term"
              onChange={(event) => setTerm(event.target.value)}
              value={term}
            >
              <option>Term 1</option>
              <option>Term 2</option>
              <option>Term 3</option>
            </select>
          </div>
        </div>
      ) : (
        <p className="payment-note">
          Admission is a one-time fee and can only be paid once per learner.
        </p>
      )}

      <label htmlFor="payment-phone">M-Pesa phone number</label>
      <input
        autoComplete="tel"
        id="payment-phone"
        inputMode="tel"
        onChange={(event) => setPhone(event.target.value)}
        placeholder="07XX XXX XXX"
        required
        type="tel"
        value={phone}
      />

      <div className="payment-total">
        <span>Amount due</span>
        <strong>KSh {amount.toLocaleString("en-KE")}</strong>
      </div>

      {message && (
        <p
          aria-live="polite"
          className={`form-message${isPaid ? " form-message-success" : ""}`}
        >
          {message}
        </p>
      )}

      <button
        className="button button-primary portal-submit"
        disabled={isSubmitting || !studentId}
        type="submit"
      >
        {isSubmitting ? "Waiting for M-Pesa…" : "Pay with M-Pesa"}
      </button>
      <p className="portal-help">
        A fee receipt appears here only after Safaricom confirms the payment.
      </p>
    </form>
  );
}

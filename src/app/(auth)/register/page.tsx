"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { useAuth } from "@/providers/AuthProvider";
import { ApiError } from "@/lib/api";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (field: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrors({});
    setFormError(null);

    // Cheap client-side check for the one mistake that is obvious without a
    // round trip. The server still validates everything.
    if (form.password !== form.password_confirmation) {
      setErrors({ password_confirmation: "The two passwords do not match." });
      return;
    }

    setSubmitting(true);

    try {
      await register(form);
      router.replace("/dashboard");
    } catch (error) {
      if (error instanceof ApiError && error.isValidation) {
        setErrors(
          Object.fromEntries(
            Object.entries(error.errors).map(([field, messages]) => [field, messages[0]]),
          ),
        );
      } else if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Something went wrong. Please try again.");
      }
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardBody>
        <h2 className="text-base font-semibold text-ink">Create your account</h2>
        <p className="mt-0.5 text-sm text-ink-muted">
          Your categories are set up automatically so you can start straight away.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-negative/20 bg-negative-soft px-3 py-2 text-sm text-negative-ink"
            >
              {formError}
            </div>
          )}

          <Input
            label="Name"
            name="name"
            autoComplete="name"
            required
            value={form.name}
            onChange={update("name")}
            error={errors.name}
            placeholder="Your name"
          />

          <Input
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={update("email")}
            error={errors.email}
            placeholder="you@example.com"
          />

          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete="new-password"
            required
            value={form.password}
            onChange={update("password")}
            error={errors.password}
            hint="At least 8 characters."
            placeholder="••••••••"
          />

          <Input
            label="Confirm password"
            type="password"
            name="password_confirmation"
            autoComplete="new-password"
            required
            value={form.password_confirmation}
            onChange={update("password_confirmation")}
            error={errors.password_confirmation}
            placeholder="••••••••"
          />

          <Button type="submit" loading={submitting} className="w-full" size="lg">
            Create account
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-ink-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-brand hover:underline">
            Sign in
          </Link>
        </p>
      </CardBody>
    </Card>
  );
}

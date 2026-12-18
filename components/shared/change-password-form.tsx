"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

type PasswordKey = "currentPassword" | "newPassword" | "confirmNewPassword";
type PasswordValues = Record<PasswordKey, string>;
type FieldErrors = Partial<Record<PasswordKey, string>>;

type ChangePasswordFormProps = {
  endpoint: string;
  loginHref: string;
};

const emptyValues: PasswordValues = {
  currentPassword: "",
  newPassword: "",
  confirmNewPassword: "",
};

function PasswordInput({
  id,
  label,
  value,
  autoComplete,
  error,
  disabled,
  visible,
  onChange,
  onToggle,
}: {
  id: PasswordKey;
  label: string;
  value: string;
  autoComplete: string;
  error?: string;
  disabled: boolean;
  visible: boolean;
  onChange: (value: string) => void;
  onToggle: () => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="label text-[#421522]/75">
        {label}
      </label>
      <div className="relative mt-3">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          maxLength={128}
          required
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-14 w-full border border-[#421522]/15 px-4 pr-12 outline-none transition-colors focus:border-[#A9874F] focus:ring-2 focus:ring-[#A9874F]/30 disabled:opacity-60"
        />
        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute right-0 top-0 grid h-14 w-12 place-items-center text-[#421522]/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A9874F]"
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-[#762D39]">
          {error}
        </p>
      )}
    </div>
  );
}

export function ChangePasswordForm({
  endpoint,
  loginHref,
}: ChangePasswordFormProps) {
  const [values, setValues] = useState<PasswordValues>(emptyValues);
  const [visible, setVisible] = useState<Record<PasswordKey, boolean>>({
    currentPassword: false,
    newPassword: false,
    confirmNewPassword: false,
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);

  function setField(key: PasswordKey, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    setError("");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setError("");
    setFieldErrors({});

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = await response.json();
      if (!response.ok) {
        setFieldErrors(payload.error?.fields ?? {});
        setError(payload.error?.message ?? "Password change could not be completed.");
        return;
      }
      setValues(emptyValues);
      setSuccess(true);
    } catch {
      setError("Password change could not be completed. Check your connection and try again.");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div role="status" className="mt-8 border border-[#142D27]/20 bg-[#142D27]/5 p-6 sm:p-8">
        <h2 className="font-editorial text-3xl text-[#142D27]">Password changed.</h2>
        <p className="mt-3 leading-7 text-[#18212B]/70">
          For your security, all existing sessions have been signed out. Sign in
          again with your new password.
        </p>
        <Link
          href={loginHref}
          className="mt-6 inline-flex min-h-12 items-center justify-center bg-[#421522] px-6 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0] outline-none transition-colors hover:bg-[#762D39] focus-visible:ring-2 focus-visible:ring-[#A9874F] focus-visible:ring-offset-2"
        >
          Sign in again
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-6" noValidate>
      <PasswordInput
        id="currentPassword"
        label="Current password"
        autoComplete="current-password"
        value={values.currentPassword}
        error={fieldErrors.currentPassword}
        disabled={loading}
        visible={visible.currentPassword}
        onChange={(value) => setField("currentPassword", value)}
        onToggle={() =>
          setVisible((current) => ({
            ...current,
            currentPassword: !current.currentPassword,
          }))
        }
      />
      <div className="space-y-3">
        <PasswordInput
          id="newPassword"
          label="New password"
          autoComplete="new-password"
          value={values.newPassword}
          error={fieldErrors.newPassword}
          disabled={loading}
          visible={visible.newPassword}
          onChange={(value) => setField("newPassword", value)}
          onToggle={() =>
            setVisible((current) => ({
              ...current,
              newPassword: !current.newPassword,
            }))
          }
        />
        <p className="text-xs leading-5 text-[#18212B]/60">
          Use 12–128 characters, including at least one letter and one number.
        </p>
      </div>
      <PasswordInput
        id="confirmNewPassword"
        label="Confirm new password"
        autoComplete="new-password"
        value={values.confirmNewPassword}
        error={fieldErrors.confirmNewPassword}
        disabled={loading}
        visible={visible.confirmNewPassword}
        onChange={(value) => setField("confirmNewPassword", value)}
        onToggle={() =>
          setVisible((current) => ({
            ...current,
            confirmNewPassword: !current.confirmNewPassword,
          }))
        }
      />
      {error && (
        <p role="alert" className="border-l-2 border-[#762D39] pl-4 text-sm text-[#762D39]">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="flex min-h-14 w-full items-center justify-center bg-[#421522] px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF9F0] transition-colors hover:bg-[#762D39] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A9874F] disabled:cursor-wait disabled:opacity-60"
      >
        {loading ? "Updating password…" : "Change password"}
      </button>
    </form>
  );
}

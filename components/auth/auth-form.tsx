"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { login, register } from "@/lib/actions";
import { ApiError, unwrap } from "@/lib/errors";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { Callout } from "@/components/ui/primitives";

import { Icon, type IconName } from "@/components/ui/icons";
type Mode = "login" | "register";

const copy = {
  login: {
    eyebrow: "Welcome back",
    title: "Sign in",
    lead: "Manage your projects, keys and sync rules.",
    submit: "Sign in",
    alt: ["New to Hecate?", "Create an account", "/register"],
  },
  register: {
    eyebrow: "Get started",
    title: "Create your account",
    lead: "A personal account and your first project take about a minute.",
    submit: "Create account",
    alt: ["Already have an account?", "Sign in", "/login"],
  },
} as const;

export function AuthForm({ mode, notice }: { mode: Mode; notice?: string }) {
  const router = useRouter();
  const c = copy[mode];
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; form?: string }>({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined, form: undefined }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) next.email = "Enter a valid email address.";
    if (mode === "register" ? values.password.length < 8 : values.password.length === 0) {
      next.password = mode === "register" ? "Use at least 8 characters." : "Enter your password.";
    }
    if (Object.keys(next).length) return setErrors(next);

    setBusy(true);
    try {
      if (mode === "login") unwrap(await login(values.email.trim(), values.password));
      else unwrap(await register({ email: values.email.trim(), password: values.password, name: values.name.trim() || undefined }));
      router.push("/projects");
      router.refresh();
    } catch (err) {
      const e = err as ApiError;
      if (e.status === 409) setErrors({ email: "That email is already registered. Try signing in instead." });
      else if (e.status === 429) setErrors({ form: "Too many failed attempts. Try again in 15 minutes." });
      else if (e.status === 401) setErrors({ form: "Wrong email or password." });
      else if (e.status === 400) setErrors({ form: e.message });
      else setErrors({ form: e.message || "Something went wrong on our side. Please try again." });
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <p className="font-mono text-[11px] tracking-wide text-rust-light uppercase">{c.eyebrow}</p>
      <h1 className="mt-2 font-serif text-4xl tracking-tight">{c.title}</h1>
      <p className="mt-2 text-[15px] text-slate">{c.lead}</p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        {notice && !errors.form ? <Callout>{notice}</Callout> : null}
        {errors.form ? <Callout tone="danger">{errors.form}</Callout> : null}

        {mode === "register" ? (
          <Field label="Name" optional>
            {(p) => <Input {...p} value={values.name} onChange={set("name")} autoComplete="name" placeholder="Ada Lovelace" />}
          </Field>
        ) : null}

        <Field label="Email" error={errors.email}>
          {(p) => <Input {...p} type="email" value={values.email} onChange={set("email")} autoComplete="email" placeholder="you@company.com" autoFocus />}
        </Field>

        <Field label="Password" error={errors.password} hint={mode === "register" ? "At least 8 characters." : undefined}>
          {(p) => (
            <div className="relative">
              <Input {...p} type={show ? "text" : "password"} value={values.password} onChange={set("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} className="pr-16" />
              <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show} className="absolute inset-y-0 right-3 text-[13px] text-slate hover:text-ink">
                {show ? "Hide" : "Show"}
              </button>
            </div>
          )}
        </Field>

        <Button type="submit" loading={busy} className="w-full">
          {c.submit}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-slate">
        <span className="h-px flex-1 bg-ink/10" />
        <span>or</span>
        <span className="h-px flex-1 bg-ink/10" />
      </div>
      <ButtonLink href="/api/auth/google" variant="secondary" className="w-full">
        <Image src="/google.svg" alt="" width={16} height={16} className="mr-2 h-4 w-4" />
        Continue with Google
      </ButtonLink>

      <p className="mt-6 text-sm text-slate">
        {c.alt[0]}{" "}
        <Link href={c.alt[2]} className="font-medium text-ink underline decoration-rust underline-offset-4 hover:text-rust-light">
          {c.alt[1]}
        </Link>
      </p>
    </div>
  );
}

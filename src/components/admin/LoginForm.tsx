"use client";

import { useActionState, useState, useSyncExternalStore, type FormEvent } from "react";
import { signIn } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { safeNext } from "@/lib/safe-next";
import {
  loginFieldErrors,
  loginSchema,
  type LoginField,
  type LoginState,
} from "@/lib/validation/auth";

const initialState: LoginState = {};

// URL-ийн query-г Suspense-гүйгээр унших (маягт дахин үүсэхгүй).
const subscribeNoop = () => () => {};
const getSearch = () => window.location.search;
const getServerSearch = () => "";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, initialState);
  const search = useSyncExternalStore(subscribeNoop, getSearch, getServerSearch);
  const params = new URLSearchParams(search);
  // Server action дотор safeNext()-ээр дахин шалгана
  const next = safeNext(params.get("next"));
  const notice =
    params.get("error") === "forbidden"
      ? "Энэ хуудсыг үзэхийн тулд админ эрхээр нэвтэрнэ үү."
      : undefined;
  const [clientErrors, setClientErrors] = useState<Partial<Record<LoginField, string>>>({});

  // Client шалгалт амжилтгүй бол server руу илгээхгүй
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const parsed = loginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });
    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(loginFieldErrors(parsed.error));
      return;
    }
    setClientErrors({});
  }

  const errors = { ...state.fieldErrors, ...clientErrors };
  const message = state.message;

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="next" value={next} />

      {notice && !message ? (
        <p role="status" className="rounded-input border border-accent bg-accent-tint px-3 py-2">
          {notice}
        </p>
      ) : null}

      {message ? (
        <p role="alert" className="rounded-input border-2 border-danger bg-white px-3 py-2 font-medium text-danger">
          {message}
        </p>
      ) : null}

      <Field
        name="email"
        label="Имэйл"
        type="email"
        autoComplete="username"
        inputMode="email"
        spellCheck={false}
        autoCapitalize="none"
        required
        defaultValue={state.email}
        error={errors.email}
      />

      <Field
        name="password"
        label="Нууц үг"
        type="password"
        autoComplete="current-password"
        required
        error={errors.password}
      />

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Нэвтэрч байна…" : "Нэвтрэх"}
      </Button>
    </form>
  );
}

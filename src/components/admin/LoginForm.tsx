"use client";

import { useActionState, useState, useSyncExternalStore, type FormEvent } from "react";
import { signIn } from "@/app/admin/actions";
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
        <p role="status" className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {notice}
        </p>
      ) : null}

      {message ? (
        <p role="alert" className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
          {message}
        </p>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Имэйл
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          required
          defaultValue={state.email}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "email-error" : undefined}
          className="rounded-md border border-slate-400 px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 aria-invalid:border-red-600"
        />
        {errors.email ? (
          <p id="email-error" className="text-sm text-red-700">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          Нууц үг
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? "password-error" : undefined}
          className="rounded-md border border-slate-400 px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 aria-invalid:border-red-600"
        />
        {errors.password ? (
          <p id="password-error" className="text-sm text-red-700">
            {errors.password}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-sky-800 px-4 py-2.5 font-medium text-white hover:bg-sky-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:opacity-60"
      >
        {pending ? "Нэвтэрч байна…" : "Нэвтрэх"}
      </button>
    </form>
  );
}

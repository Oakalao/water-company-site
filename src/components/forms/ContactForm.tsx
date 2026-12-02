"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { sendContactMessage } from "@/app/(site)/kholboo-barikh/actions";
import { Honeypot } from "@/components/forms/Honeypot";
import { Button } from "@/components/ui/Button";
import { Field, TextareaField } from "@/components/ui/Field";
import {
  contactFieldErrors,
  contactSchema,
  readContactFormData,
  type ContactFieldErrors,
  type ContactFormState,
} from "@/lib/validation/contact";

export function ContactForm() {
  const [state, formAction, pending] = useActionState(sendContactMessage, {} satisfies ContactFormState);
  const [clientErrors, setClientErrors] = useState<ContactFieldErrors | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const errors = clientErrors ?? state.fieldErrors ?? {};
  const values = state.ok ? {} : (state.values ?? {});
  const hasErrors = Object.keys(errors).length > 0;

  // Сервер хариу ирэхэд төлөвийн мессеж рүү focus.
  useEffect(() => {
    if (state.attempt) statusRef.current?.focus();
  }, [state.attempt]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const parsed = contactSchema.safeParse(readContactFormData(new FormData(event.currentTarget)));
    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(contactFieldErrors(parsed.error));
      requestAnimationFrame(() => statusRef.current?.focus());
      return;
    }
    setClientErrors(null);
  }

  return (
    <form
      key={state.attempt ?? 0}
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-5"
    >
      <div ref={statusRef} tabIndex={-1} id="contact-status" className="empty:hidden">
        {state.ok && !clientErrors ? (
          <div role="status" className="rounded-card border-2 border-primary bg-white p-5">
            <p className="font-semibold">Зурвас илгээгдлээ. Баярлалаа!</p>
            <p className="mt-1">Бид ажлын цагаар удахгүй хариу өгнө.</p>
          </div>
        ) : state.message && !clientErrors ? (
          <div role="alert" className="rounded-card border-2 border-danger bg-white p-5">
            <p className="font-semibold text-danger">{state.message}</p>
          </div>
        ) : hasErrors ? (
          <div role="alert" className="rounded-card border-2 border-danger bg-white p-5">
            <p className="font-semibold text-danger">Формд алдаа байна. Тэмдэглэсэн талбаруудыг засна уу.</p>
          </div>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          name="name"
          label="Нэр"
          autoComplete="name"
          required
          maxLength={100}
          defaultValue={values.name}
          error={errors.name}
        />
        <Field
          name="phone"
          label="Утасны дугаар"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          required
          maxLength={8}
          defaultValue={values.phone}
          error={errors.phone}
        />
      </div>
      <Field
        name="email"
        label="Имэйл"
        type="email"
        autoComplete="email"
        spellCheck={false}
        autoCapitalize="none"
        maxLength={200}
        defaultValue={values.email}
        error={errors.email}
      />
      <TextareaField
        name="message"
        label="Зурвас"
        required
        rows={5}
        maxLength={2000}
        defaultValue={values.message}
        error={errors.message}
      />
      <Honeypot />
      <div>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Илгээж байна…" : "Зурвас илгээх"}
        </Button>
      </div>
    </form>
  );
}

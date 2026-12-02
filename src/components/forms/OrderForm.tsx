"use client";

import { useActionState, useState, type FormEvent } from "react";
import { createOrder } from "@/app/(site)/zakhialga/actions";
import { Honeypot } from "@/components/forms/Honeypot";
import { Button } from "@/components/ui/Button";
import { Field, TextareaField, controlClasses } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import {
  DISTRICTS,
  ORDER_TYPES,
  ORDER_TYPE_LABELS,
  TIME_SLOTS,
  TIME_SLOT_LABELS,
  type OrderType,
  type ProductCategory,
} from "@/lib/constants";
import { formatMNT } from "@/lib/format";
import {
  MAX_QUANTITY,
  ORDER_TYPE_CATEGORIES,
  QTY_PREFIX,
  orderFieldErrors,
  orderSchema,
  readOrderFormData,
  type OrderFieldErrors,
  type OrderFormState,
} from "@/lib/validation/order";

export type OrderProduct = { id: number; name: string; category: ProductCategory; priceMnt: number };

type Props = {
  products: OrderProduct[];
  initialType: OrderType;
  initialQuantities: Record<number, number>;
  minDate: string;
  maxDate: string;
};

const TYPE_HINTS: Record<OrderType, string> = {
  delivery: "Савтай ус гэр, оффист тань хүргэнэ.",
  installation: "Мастер очиж цэвэршүүлэгч суурилуулна.",
  filter_change: "Байгаа цэвэршүүлэгчийн шүүлтүүрийг сольж өгнө.",
};

const ITEMS_HINTS: Record<OrderType, string> = {
  delivery: "Дор хаяж нэг төрлийн ус сонгоно уу.",
  installation: "Төхөөрөмжөө сонгоно уу. Шийдээгүй бол хоосон үлдээвэл мастер зөвлөнө.",
  filter_change: "Солих шүүлтүүрээ сонгоно уу. Мэдэхгүй бол хоосон үлдээгээрэй, очиж шалгана.",
};

export function OrderForm({ products, initialType, initialQuantities, minDate, maxDate }: Props) {
  const [state, formAction, pending] = useActionState(createOrder, {} satisfies OrderFormState);
  const [type, setType] = useState<OrderType>(initialType);
  const [quantities, setQuantities] = useState<Record<number, number>>(initialQuantities);
  const [clientErrors, setClientErrors] = useState<OrderFieldErrors | null>(null);

  const errors = clientErrors ?? state.fieldErrors ?? {};
  const values = state.values ?? {};
  const visibleProducts = products.filter((p) => ORDER_TYPE_CATEGORIES[type].includes(p.category));
  const total = visibleProducts.reduce((sum, p) => sum + p.priceMnt * (quantities[p.id] ?? 0), 0);
  const errorCount = Object.keys(errors).length;

  function setQuantity(id: number, raw: string) {
    const value = raw === "" ? 0 : Math.max(0, Math.min(MAX_QUANTITY, Math.trunc(Number(raw)) || 0));
    setQuantities((prev) => ({ ...prev, [id]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const parsed = orderSchema.safeParse(readOrderFormData(new FormData(event.currentTarget)));
    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(orderFieldErrors(parsed.error));
      requestAnimationFrame(() => document.getElementById("order-errors")?.focus());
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
      className="flex flex-col gap-10"
    >
      {state.message || errorCount > 0 ? (
        <div
          id="order-errors"
          role="alert"
          tabIndex={-1}
          className="rounded-card border-2 border-danger bg-white p-5"
        >
          <p className="font-semibold text-danger">
            {state.message && !clientErrors ? state.message : "Формд алдаа байна. Тэмдэглэсэн талбаруудыг засна уу."}
          </p>
        </div>
      ) : null}

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-4 font-display text-h4 font-semibold">Үйлчилгээ</legend>
        <div className="grid gap-3 md:grid-cols-3">
          {ORDER_TYPES.map((value) => (
            <label
              key={value}
              className="flex cursor-pointer gap-3 rounded-card border-2 border-line bg-white p-4 has-checked:border-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                name="type"
                value={value}
                checked={type === value}
                onChange={() => setType(value)}
                className="mt-1 size-5 shrink-0 accent-primary focus-visible:outline-none"
              />
              <span>
                <span className="block font-semibold">{ORDER_TYPE_LABELS[value]}</span>
                <span className="block text-muted">{TYPE_HINTS[value]}</span>
              </span>
            </label>
          ))}
        </div>
        {errors.type ? <p className="font-medium text-danger">{errors.type}</p> : null}
      </fieldset>

      <fieldset className="flex flex-col gap-4" aria-describedby="items-hint items-error">
        <legend className="mb-1 font-display text-h4 font-semibold">
          {type === "delivery" ? "Ус" : type === "installation" ? "Төхөөрөмж" : "Шүүлтүүр"}
        </legend>
        <p id="items-hint" className="text-muted">
          {ITEMS_HINTS[type]}
        </p>
        {visibleProducts.length === 0 ? (
          <p>Одоогоор сонгох бараа алга. Утсаар захиална уу.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line rounded-card border border-line bg-white">
            {visibleProducts.map((product) => {
              const id = `${QTY_PREFIX}${product.id}`;
              return (
                <li key={product.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <label htmlFor={id} className="min-w-0 flex-1">
                    <span className="block font-medium">{product.name}</span>
                    <span className="block text-muted">{formatMNT(product.priceMnt)} / ширхэг</span>
                  </label>
                  <input
                    id={id}
                    name={id}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={MAX_QUANTITY}
                    step={1}
                    value={quantities[product.id] ? String(quantities[product.id]) : ""}
                    placeholder="0"
                    onChange={(event) => setQuantity(product.id, event.target.value)}
                    aria-invalid={errors.items ? true : undefined}
                    className={`${controlClasses} w-24! text-right`}
                  />
                </li>
              );
            })}
          </ul>
        )}
        {errors.items ? (
          <p id="items-error" className="font-medium text-danger">
            {errors.items}
          </p>
        ) : null}
        <p className="text-lead" aria-live="polite">
          Нийт дүн: <strong className="font-semibold">{formatMNT(total)}</strong>
        </p>
        <p className="text-muted">Эцсийн дүнг бид баталгаажуулах үед хэлнэ. Төлбөрийг хүргэлтийн үед бэлнээр эсвэл дансаар төлнө.</p>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="mb-4 font-display text-h4 font-semibold">Холбоо барих, хаяг</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <Field
            name="customer_name"
            label="Нэр"
            autoComplete="name"
            required
            maxLength={100}
            defaultValue={values.customer_name}
            error={errors.customer_name}
          />
          <Field
            name="phone"
            label="Утасны дугаар"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            required
            maxLength={8}
            hint="8 оронтой, жишээ нь 99112233"
            defaultValue={values.phone}
            error={errors.phone}
          />
        </div>
        <div className="md:max-w-sm">
        <Select
          name="district"
          label="Дүүрэг"
          required
          placeholder="Дүүргээ сонгоно уу"
          options={DISTRICTS.map((d) => ({ value: d, label: d }))}
          defaultValue={values.district ?? ""}
          error={errors.district}
        />
        </div>
        <TextareaField
          name="address"
          label="Хаяг"
          required
          rows={3}
          maxLength={300}
          hint="Хороо, гудамж/хотхон, байр, орц, давхар, тоот"
          autoComplete="street-address"
          defaultValue={values.address}
          error={errors.address}
        />
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="mb-4 font-display text-h4 font-semibold">Хэзээ</legend>
        <div className="grid gap-5 md:grid-cols-2">
          <Field
            name="preferred_date"
            label="Огноо"
            type="date"
            required
            min={minDate}
            max={maxDate}
            defaultValue={values.preferred_date ?? minDate}
            error={errors.preferred_date}
          />
          <Select
            name="time_slot"
            label="Цаг"
            placeholder="Аль ч цагт болно"
            options={TIME_SLOTS.map((slot) => ({ value: slot, label: TIME_SLOT_LABELS[slot] }))}
            defaultValue={values.time_slot ?? ""}
            error={errors.time_slot}
          />
        </div>
        <TextareaField
          name="note"
          label="Тэмдэглэл"
          rows={3}
          maxLength={500}
          hint="Жишээ нь: лифтгүй, 5 давхар; хаалганы код"
          defaultValue={values.note}
          error={errors.note}
        />
      </fieldset>

      <Honeypot />

      <div className="flex flex-col items-start gap-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Илгээж байна…" : "Захиалга илгээх"}
        </Button>
        <p className="text-muted">Илгээсний дараа бид ажлын цагаар 30 минутын дотор залгаж баталгаажуулна.</p>
      </div>
    </form>
  );
}

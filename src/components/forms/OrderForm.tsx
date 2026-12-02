"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { createOrder } from "@/app/(site)/zakhialga/actions";
import { Honeypot } from "@/components/forms/Honeypot";
import { Button } from "@/components/ui/Button";
import { Field, TextareaField, controlClasses } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { siteConfig } from "@/config/site";
import {
  DISTRICTS,
  ORDER_TYPES,
  ORDER_TYPE_LABELS,
  PRODUCT_CATEGORIES,
  TIME_SLOTS,
  TIME_SLOT_LABELS,
  type OrderType,
  type ProductCategory,
} from "@/lib/constants";
import { formatMNT, todayInUlaanbaatar } from "@/lib/format";
import {
  MAX_ORDER_DAYS_AHEAD,
  MAX_QUANTITY,
  ORDER_TYPE_CATEGORIES,
  QTY_PREFIX,
  addDays,
  orderFieldErrors,
  orderSchema,
  readOrderFormData,
  type OrderFieldErrors,
  type OrderFormState,
} from "@/lib/validation/order";

export type OrderProduct = { id: number; slug: string; name: string; category: ProductCategory; priceMnt: number };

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

const ITEMS_LEGEND: Record<OrderType, string> = {
  delivery: "Ус",
  installation: "Төхөөрөмж",
  filter_change: "Шүүлтүүр",
};

/** JS-гүй үед бүх бүлэг харагдана: аль үйлчилгээнд хамаарахыг бичнэ. */
const GROUP_LABELS: Record<ProductCategory, string> = {
  water: "Савтай ус (ус хүргэлтэд)",
  purifier: "Ус цэвэршүүлэгч (суурилуулалтад)",
  filter: "Шүүлтүүр (суурилуулалт, шүүлтүүр солиход)",
};

const TYPE_FOR_CATEGORY: Record<ProductCategory, OrderType> = {
  water: "delivery",
  purifier: "installation",
  filter: "filter_change",
};

const noopSubscribe = () => () => {};

/**
 * Хуудас статик (Suspense-гүй) тул JS идэвхгүй үед ч форм харагдаж, server action-аар илгээгдэнэ.
 * URL-ын ?type=, ?product= ба өнөөдрийн огноог зөвхөн client дээр уншина (progressive enhancement).
 */
export function OrderForm({ products }: { products: OrderProduct[] }) {
  const [state, formAction, pending] = useActionState(createOrder, {} satisfies OrderFormState);
  const [userType, setUserType] = useState<OrderType | null>(null);
  const [userQuantities, setUserQuantities] = useState<Record<number, number>>({});
  const [clientErrors, setClientErrors] = useState<OrderFieldErrors | null>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const search = useSyncExternalStore(noopSubscribe, () => window.location.search, () => "");
  const today = useSyncExternalStore(noopSubscribe, todayInUlaanbaatar, () => undefined);

  const values = state.values ?? {};
  const params = new URLSearchParams(search);
  const preselected = products.find((p) => p.slug === params.get("product"));
  const urlType = params.get("type");
  const returnedType = (ORDER_TYPES as readonly string[]).includes(values.type ?? "")
    ? (values.type as OrderType)
    : null;
  const type: OrderType =
    userType ??
    returnedType ??
    (preselected
      ? TYPE_FOR_CATEGORY[preselected.category]
      : (ORDER_TYPES as readonly string[]).includes(urlType ?? "")
        ? (urlType as OrderType)
        : "delivery");

  const quantityOf = (id: number) =>
    userQuantities[id] ?? (values.quantities ? (values.quantities[id] ?? 0) : preselected?.id === id ? 1 : 0);
  const allowed = ORDER_TYPE_CATEGORIES[type];
  const total = products
    .filter((p) => allowed.includes(p.category))
    .reduce((sum, p) => sum + p.priceMnt * quantityOf(p.id), 0);

  const errors = clientErrors ?? state.fieldErrors ?? {};
  const errorCount = Object.keys(errors).length;

  useEffect(() => {
    if (state.ok) successRef.current?.focus();
  }, [state.ok]);

  function setQuantity(id: number, raw: string) {
    const value = raw === "" ? 0 : Math.max(0, Math.min(MAX_QUANTITY, Math.trunc(Number(raw)) || 0));
    setUserQuantities((prev) => ({ ...prev, [id]: value }));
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

  if (state.ok) {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="rounded-card border-2 border-primary bg-white p-6 md:p-8">
        <h2 className="text-h3 font-semibold">Захиалга хүлээн авлаа</h2>
        {state.orderNo ? (
          <p className="mt-4 text-lead">
            Захиалгын дугаар: <strong className="font-display text-h4 font-semibold">№{state.orderNo}</strong>
          </p>
        ) : null}
        <p className="mt-4 max-w-prose text-lead">
          Бид ажлын цагаар 30 минутын дотор таны утсанд залгаж, хүргэлт эсвэл мастер очих цагийг баталгаажуулна.
        </p>
        <p className="mt-4">
          Асуух зүйл байвал{" "}
          <a href={`tel:${siteConfig.contact.phone}`} className="font-medium text-primary underline underline-offset-4">
            {siteConfig.contact.phoneDisplay}
          </a>{" "}
          дугаарт залгана уу.
        </p>
        <p className="mt-6">
          <Link href="/" className="font-medium text-primary underline underline-offset-4">
            Нүүр хуудас руу буцах
          </Link>
        </p>
      </div>
    );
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
        <div id="order-errors" role="alert" tabIndex={-1} className="rounded-card border-2 border-danger bg-white p-5">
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
                onChange={() => setUserType(value)}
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

      <fieldset className="flex flex-col gap-4" aria-describedby={errors.items ? "items-hint items-error" : "items-hint"}>
        <legend className="mb-1 font-display text-h4 font-semibold">{hydrated ? ITEMS_LEGEND[type] : "Бараа"}</legend>
        <p id="items-hint" className="text-muted">
          {hydrated
            ? ITEMS_HINTS[type]
            : "Сонгосон үйлчилгээндээ тохирох бараагаа тоо ширхэгээр нь оруулна уу. Ус хүргэлтэд дор хаяж нэг ус заавал сонгоно."}
        </p>
        {PRODUCT_CATEGORIES.map((category) => {
          const group = products.filter((p) => p.category === category);
          if (group.length === 0) return null;
          // JS-тэй үед зөвхөн сонгосон үйлчилгээний бүлэг; нуусан бүлгийн оролт disabled (илгээгдэхгүй).
          const inactive = hydrated && !allowed.includes(category);
          return (
            <div key={category} hidden={inactive} className="flex flex-col gap-2">
              {hydrated ? null : <p className="font-semibold">{GROUP_LABELS[category]}</p>}
              <ul className="flex flex-col divide-y divide-line rounded-card border border-line bg-white">
                {group.map((product) => {
                  const id = `${QTY_PREFIX}${product.id}`;
                  const qty = quantityOf(product.id);
                  return (
                    <li key={product.id} className="flex items-center justify-between gap-3 p-4">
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
                        value={qty ? String(qty) : ""}
                        placeholder="0"
                        autoComplete="off"
                        disabled={inactive}
                        onChange={(event) => setQuantity(product.id, event.target.value)}
                        aria-invalid={errors.items ? true : undefined}
                        className={`${controlClasses} w-24! shrink-0 text-right`}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        {products.length === 0 ? <p>Одоогоор сонгох бараа алга. Утсаар захиална уу.</p> : null}
        {errors.items ? (
          <p id="items-error" className="font-medium text-danger">
            {errors.items}
          </p>
        ) : null}
        {hydrated ? (
          <p className="text-lead" aria-live="polite">
            Нийт дүн: <strong className="font-semibold tabular-nums">{formatMNT(total)}</strong>
          </p>
        ) : null}
        <p className="text-muted">
          Эцсийн дүнг бид баталгаажуулах үед хэлнэ. Төлбөрийг хүргэлтийн үед бэлнээр эсвэл дансаар төлнө.
        </p>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="mb-4 font-display text-h4 font-semibold">Холбоо барих, хаяг</legend>
        <div className="grid items-start gap-5 md:grid-cols-2">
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
        <div className="grid items-start gap-5 md:grid-cols-2">
          <Field
            name="preferred_date"
            label="Огноо"
            type="date"
            required
            min={today}
            max={today ? addDays(today, MAX_ORDER_DAYS_AHEAD) : undefined}
            hint={`Өнөөдрөөс хойш ${MAX_ORDER_DAYS_AHEAD} хоногийн дотор`}
            defaultValue={values.preferred_date ?? today}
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

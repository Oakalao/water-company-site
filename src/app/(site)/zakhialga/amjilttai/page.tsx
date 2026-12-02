import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Захиалга хүлээн авлаа",
  robots: { index: false },
};

export default function OrderSuccessPage({ searchParams }: PageProps<"/zakhialga/amjilttai">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16 md:py-24">
      <div className="max-w-prose">
        <h1 className="text-h3 font-semibold md:text-h2">Захиалга хүлээн авлаа</h1>
        <Suspense fallback={null}>
          <OrderNumber searchParams={searchParams} />
        </Suspense>
        <p className="mt-4 text-lead">
          Бид ажлын цагаар 30 минутын дотор таны утсанд залгаж, хүргэлт эсвэл мастер очих цагийг баталгаажуулна.
        </p>
        <p className="mt-4">
          Асуух зүйл байвал{" "}
          <a href={`tel:${siteConfig.contact.phone}`} className="font-medium text-primary underline underline-offset-4">
            {siteConfig.contact.phoneDisplay}
          </a>{" "}
          дугаарт залгана уу.
        </p>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
          <li>
            <Link href="/" className="font-medium text-primary underline underline-offset-4">
              Нүүр хуудас
            </Link>
          </li>
          <li>
            <Link href="/buteegdekhuun" className="font-medium text-primary underline underline-offset-4">
              Бүтээгдэхүүн үзэх
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}

async function OrderNumber({ searchParams }: { searchParams: PageProps<"/zakhialga/amjilttai">["searchParams"] }) {
  const { no } = await searchParams;
  if (typeof no !== "string" || !/^[0-9]{1,12}$/.test(no)) return null;
  return (
    <p className="mt-6 text-lead">
      Захиалгын дугаар: <strong className="font-display text-h4 font-semibold">№{no}</strong>
    </p>
  );
}

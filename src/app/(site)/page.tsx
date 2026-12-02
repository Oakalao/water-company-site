import type { Metadata } from "next";
import { Benefits } from "@/components/home/Benefits";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { HowToOrder } from "@/components/home/HowToOrder";
import { ServicesStrip } from "@/components/home/ServicesStrip";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <ServicesStrip />
      <FeaturedProducts />
      <Benefits />
      <HowToOrder />
    </>
  );
}

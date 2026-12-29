import type { Metadata } from "next";
import { BrandData } from "@/components/brand-data";
import { Loader } from "@/components/loader/loader";
import { Prelaunch } from "@/components/prelaunch/prelaunch";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export const revalidate = 3600;

export default function HomePage() {
  return (
    <>
      <BrandData />
      <Loader />
      <Prelaunch renderedAt={Date.now()} />
    </>
  );
}

import { Suspense } from "react";
import { Catalogue } from "@/components/Catalogue";
import { PageTitle } from "@/components/ui";

export const metadata = { title: "Shop all furniture · WoodNest" };

export default function ProductsPage() {
  return (
    <>
      <PageTitle sub="Every size in centimetres. Delivered in 5 to 10 days to serviceable pincodes.">All furniture</PageTitle>
      <Suspense>
        <Catalogue />
      </Suspense>
    </>
  );
}

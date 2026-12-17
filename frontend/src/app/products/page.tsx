import { Suspense } from "react";
import { Catalogue } from "@/components/Catalogue";
import { PageTitle } from "@/components/ui";
import { CollectionChips } from "@/components/CollectionChips";

export const metadata = { title: "Shop all furniture · WoodNest" };

export default function ProductsPage() {
  return (
    <>
      <PageTitle sub="Every size in centimetres. Delivered in 5 to 10 days to serviceable pincodes.">All furniture</PageTitle>
      <div className="mb-6">
        <CollectionChips />
      </div>
      <Suspense>
        <Catalogue />
      </Suspense>
    </>
  );
}

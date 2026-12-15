import Link from "next/link";
import { EmptyState, buttonClass } from "@/components/ui";

export default function NotFound() {
  return <EmptyState title="Page not found" text="That page doesn't exist." action={<Link href="/" className={buttonClass()}>Back to WoodNest</Link>} />;
}

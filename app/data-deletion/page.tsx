import PolicyPage from "@/components/PolicyPage";
import { POLICIES } from "@/lib/policies";

export const metadata = { title: `${POLICIES["data-deletion"].title} | RoyalVeda Healthcare` };

export default function Page() {
  return <PolicyPage slug="data-deletion" />;
}

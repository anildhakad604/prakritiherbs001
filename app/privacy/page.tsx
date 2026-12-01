import PolicyPage from "@/components/PolicyPage";
import { POLICIES } from "@/lib/policies";

export const metadata = { title: `${POLICIES["privacy"].title} | RoyalVeda Healthcare` };

export default function Page() {
  return <PolicyPage slug="privacy" />;
}

import PolicyPage from "@/components/PolicyPage";
import { SITE } from "@/lib/config";
import { POLICIES } from "@/lib/policies";

export const metadata = { title: `${POLICIES["shipping"].title} | ${SITE.brandName}` };

export default function Page() {
  return <PolicyPage slug="shipping" />;
}

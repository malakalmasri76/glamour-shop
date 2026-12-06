import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";

export const metadata: Metadata = { title: "Returns & refunds" };

export default function ReturnsPage() {
  return (
    <PolicyLayout
      title="Returns & refunds"
      sections={[
        {
          heading: "Returns window",
          body: ["You can return unused products in their original packaging within 14 days of delivery."],
        },
        {
          heading: "What we can't take back",
          body: ["For hygiene reasons we can't accept returns on opened makeup, opened skincare or used tools, unless the product arrived damaged or faulty."],
        },
        {
          heading: "Damaged or wrong items",
          body: ["If your order arrives damaged or incorrect, contact us within 48 hours with your order number and a photo, and we will replace it or refund you."],
        },
        {
          heading: "Refunds",
          body: ["Because payment is made on delivery, approved refunds are arranged directly with you."],
        },
        {
          heading: "Cancelling an order",
          body: ["You can ask us to cancel an order while its status is pending. Once it has shipped, please use the returns process."],
        },
      ]}
    />
  );
}
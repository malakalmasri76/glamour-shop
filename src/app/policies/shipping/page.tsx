import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_OVER, SHIPPING_FLAT } from "@/lib/pricing";

export const metadata: Metadata = { title: "Shipping & delivery" };

export default function ShippingPage() {
  return (
    <PolicyLayout
      title="Shipping & delivery"
      sections={[
        {
          heading: "Delivery rates",
          body: [`Shipping is a flat ${formatPrice(SHIPPING_FLAT)}. Orders over ${formatPrice(FREE_SHIPPING_OVER)} ship free.`],
        },
        {
          heading: "Delivery time",
          body: ["Orders are usually delivered within 3 to 5 business days after they are confirmed."],
        },
        {
          heading: "Payment",
          body: ["We currently accept cash on delivery only. You pay the courier when your order arrives."],
        },
        {
          heading: "Tracking your order",
          body: ["After you place an order you can follow its status (pending, shipped or delivered) on your order page."],
        },
        {
          heading: "Delivery details",
          body: ["Please double-check your name, phone number and address at checkout. We will call the number you give us if there is a problem with your delivery."],
        },
      ]}
    />
  );
}
import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <PolicyLayout
      title="Privacy policy"
      sections={[
        {
          heading: "What we collect",
          body: ["When you create an account we store your name and email. When you place an order we store your delivery name, phone number, city and address, and the items you ordered."],
        },
        {
          heading: "Newsletter",
          body: ["If you subscribe to our newsletter we store your email address until you ask us to remove it. You can unsubscribe at any time by emailing us."],
        },
        {
          heading: "Your password",
          body: ["Your password is stored in hashed form, so we can't read it."],
        },
        {
          heading: "Cookies and local storage",
          body: ["We use a session cookie to keep you logged in, and your browser's local storage to remember what is in your cart."],
        },
        {
          heading: "How we use your information",
          body: ["Only to run your account, deliver your orders and contact you about them. We don't sell your data or use it for advertising."],
        },
        {
          heading: "Where your data is stored",
          body: ["This site is hosted on Vercel and its database is hosted on Neon."],
        },
        {
          heading: "Your choices",
          body: [`You can ask us to delete your account and order data at any time by emailing ${SITE.email}.`],
        },
      ]}
    />
  );
}
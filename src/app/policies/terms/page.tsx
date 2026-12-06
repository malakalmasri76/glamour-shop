import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <PolicyLayout
      title="Terms of service"
      sections={[
        {
          heading: "About this site",
          body: ["Glamour is a demonstration store built for a portfolio. No real orders are fulfilled and no real payments are taken."],
        },
        {
          heading: "Product information",
          body: ["Product names, descriptions and prices come from sample data and public demo APIs and may not be accurate. Brand names that appear belong to their owners."],
        },
        {
          heading: "Accounts",
          body: ["You are responsible for keeping your login details safe. Please don't enter personal data you aren't comfortable sharing on a demo site."],
        },
        {
          heading: "Orders",
          body: ["Placing an order on this site doesn't create a real purchase or delivery obligation."],
        },
        {
          heading: "Images",
          body: ["Photos on this site come from Pexels and Unsplash and belong to their photographers."],
        },
        {
          heading: "Changes",
          body: ["We may update these terms at any time."],
        },
      ]}
    />
  );
}
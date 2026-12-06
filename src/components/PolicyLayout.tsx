import { SITE } from "@/lib/site";

export type PolicySection = { heading: string; body: string[] };

export default function PolicyLayout({
  title,
  sections,
}: {
  title: string;
  sections: PolicySection[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
      <p className="text-sm uppercase tracking-widest">Customer care</p>
      <h1 className="mt-2 font-display text-5xl motion-safe:animate-rise">{title}</h1>
      <p className="mt-2 text-sm">Last updated: December 2026</p>

      <p className="mt-6 rounded-2xl bg-sand p-4 text-sm">
        Demo project: this is sample text for a portfolio store, not a real legal policy.
      </p>

      <div className="mt-10 space-y-10">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-display text-2xl">{s.heading}</h2>
            {s.body.map((p) => (
              <p key={p} className="mt-3 leading-relaxed">{p}</p>
            ))}
          </section>
        ))}
      </div>

      <p className="mt-12 border-t border-sand pt-6 text-sm">
        Questions? Email us at{" "}
        <a href={`mailto:${SITE.email}`} className="underline underline-offset-4">{SITE.email}</a>.
      </p>
    </div>
  );
}
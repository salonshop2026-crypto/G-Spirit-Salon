import { tiers, faqs } from "../data";
import { Link } from "react-router-dom";
import { Check, Sparkles } from "lucide-react";

export function MembershipPage() {
  return (
    <main className="container-x">
      <div className="mt-7 text-xs font-semibold uppercase tracking-[0.15em] text-brand">Membership</div>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">Five tiers. Up to 30% off, every visit.</h1>
      <p className="mt-4 max-w-xl text-lg text-muted-foreground">
        Service discounts, wallet credit and Enrich Points, valid for 12 months at every Enrich salon.
      </p>

      <h2 className="mt-10 text-[22px] font-bold">Tiers</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiers.map((t) => {
          const dark = t.popular;
          return (
            <div
              key={t.name}
              className={`rounded-2xl border p-5 transition-transform hover:-translate-y-1 duration-200 shadow-xs flex flex-col justify-between ${
                dark ? "border-maroon bg-maroon text-maroon-foreground shadow-md" : "border-border bg-card"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">{t.name}</h3>
                  {dark && (
                    <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-brand-foreground flex items-center gap-1 shadow-xs">
                      <Sparkles className="h-3 w-3" /> Most popular
                    </span>
                  )}
                </div>
                <div className="mt-2 text-3xl font-bold">
                  {t.price}
                  {t.gst && <span className="ml-1 text-sm font-normal opacity-70">+ GST</span>}
                </div>
                {t.payable && <div className="mt-1 text-xs opacity-75">{t.payable}</div>}
                <div className="mt-3 text-[13px] opacity-80">{t.tag}</div>
              </div>

              <dl className={`mt-6 space-y-2.5 border-t pt-5 text-[13px] ${dark ? "border-maroon-foreground/20" : "border-border"}`}>
                {[
                  ["Off services", t.off],
                  ["Points on products", t.points],
                  ["Wallet credit", t.wallet],
                  ["Bonus points", t.bonus],
                  ["Total value", t.total],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between items-center">
                    <dt className="opacity-75">{k}</dt>
                    <dd className="font-semibold">
                      {v}
                      {k === "Bonus points" && t.bonusNote && (
                        <span className="ml-1 text-xs font-normal opacity-70">({t.bonusNote})</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>

      <p className="mt-6 max-w-lg text-[13px] text-muted-foreground">
        Wallet credit is added instantly and is valid for 12 months. Enrich Points are credited within 2 days and are valid
        for 75 days. One point is worth ₹1 on services and ₹0.25 on products.
      </p>

      {/* Advisory Callout */}
      <section className="mt-10 rounded-2xl border border-brand/30 bg-brand-soft p-6 sm:p-8">
        <h2 className="text-[22px] font-bold text-foreground">Which tier is right for you?</h2>
        <p className="mt-2 text-sm text-muted-foreground max-w-xl">
          Verify your number and we'll show you what benefits you can take and what it costs on your account.
        </p>
        <div className="mt-5">
          <Link
            to="/account"
            className="inline-flex items-center rounded-full bg-maroon px-6 py-3 text-sm font-semibold text-maroon-foreground hover:bg-maroon/90 transition-colors shadow-xs"
          >
            Get your membership
          </Link>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          You can also buy or renew in the Enrich app, or at the front desk on your next visit.
        </p>
      </section>

      {/* FAQs */}
      <section className="mt-14 max-w-3xl">
        <h2 className="text-[22px] font-bold">Frequently Asked Questions</h2>
        <h3 className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">General Membership</h3>
        <div className="mt-3 divide-y divide-border">
          {faqs.map(([q, a]) => (
            <details key={q} className="group py-4 transition-all">
              <summary className="flex cursor-pointer list-none justify-between items-center font-medium hover:text-brand transition-colors text-base">
                <span>{q}</span>
                <span className="ml-4 text-lg font-bold transition group-open:rotate-45 shrink-0 text-muted-foreground">+</span>
              </summary>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed pl-1">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}

export default MembershipPage;

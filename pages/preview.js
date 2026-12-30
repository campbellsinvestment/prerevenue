import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
function matchStrengthLabel(strength) {
  if (strength === "strong") return "Strong match";
  if (strength === "moderate") return "Moderate match";
  return "Weak match";
}

const CATEGORIES = ["SaaS", "Technology", "Newsletter", "Content", "E-commerce", "Education", "Community"];

function money(value) {
  return `$${Math.round(value).toLocaleString()}`;
}

export default function PrerevenuePreview() {
  const [form, setForm] = useState({
    tagline: "",
    userbase: "",
    traffic: "",
    monthlyExpense: "",
    monthlyRevenue: "0",
    category: "SaaS",
  });
  const [result, setResult] = useState(null);
  const [appOrigin, setAppOrigin] = useState("https://app.littleexits.com");
  const [listingBase, setListingBase] = useState("https://app.littleexits.com/list-project");

  useEffect(() => {
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      setAppOrigin("http://localhost:3016");
      setListingBase("http://localhost:3016/preview/set-price");
    }
  }, []);

  const listingUrl = useMemo(() => {
    if (!result) return listingBase;
    const params = new URLSearchParams({
      tagline: form.tagline,
      userbase: form.userbase,
      monthlyExpense: form.monthlyExpense,
      monthlyRevenue: form.monthlyRevenue,
      category: form.category,
      suggested: String(result.suggested),
    });
    return `${listingBase}?${params.toString()}`;
  }, [form, listingBase, result]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    const response = await fetch("/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        monthlyRevenue: form.monthlyRevenue,
        monthlyExpense: form.monthlyExpense,
        userbase: form.userbase,
        category: form.category,
      }),
    });
    if (!response.ok) {
      setResult(null);
      return;
    }
    setResult(await response.json());
  }

  return (
    <>
      <Head>
        <title>What could this project sell for? | Prerevenue</title>
      </Head>
      <div className="min-h-screen bg-neutral-50 text-neutral-900">
        <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10">
          <header className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">What could this project sell for?</h1>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <form onSubmit={onSubmit} className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-6 space-y-4">
              <label className="block text-sm font-medium">
                Tagline
                <input
                  required
                  value={form.tagline}
                  onChange={(e) => update("tagline", e.target.value)}
                  className="mt-2 w-full border border-neutral-300 rounded-lg px-3 py-2.5"
                  placeholder="AI-powered task automation for small businesses"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-sm font-medium">
                  Users
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.userbase}
                    onChange={(e) => update("userbase", e.target.value)}
                    className="mt-2 w-full border border-neutral-300 rounded-lg px-3 py-2.5"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Monthly visitors
                  <input
                    type="number"
                    min="0"
                    value={form.traffic}
                    onChange={(e) => update("traffic", e.target.value)}
                    className="mt-2 w-full border border-neutral-300 rounded-lg px-3 py-2.5"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Monthly revenue
                  <input
                    type="number"
                    min="0"
                    value={form.monthlyRevenue}
                    onChange={(e) => update("monthlyRevenue", e.target.value)}
                    className="mt-2 w-full border border-neutral-300 rounded-lg px-3 py-2.5"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Monthly costs
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.monthlyExpense}
                    onChange={(e) => update("monthlyExpense", e.target.value)}
                    className="mt-2 w-full border border-neutral-300 rounded-lg px-3 py-2.5"
                  />
                </label>
              </div>
              <label className="block text-sm font-medium">
                Category
                <select
                  value={form.category}
                  onChange={(e) => update("category", e.target.value)}
                  className="mt-2 w-full border border-neutral-300 rounded-lg px-3 py-2.5"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
              <p className="text-xs text-neutral-500">
                Monthly visitors stay on the listing for buyers. The price range uses sales data for revenue, users, costs, and category.
              </p>
              <button type="submit" className="w-full bg-neutral-900 text-white rounded-lg py-3 font-medium">
                Get a sales range
              </button>
            </form>

            <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-6 min-h-[420px]">
              {!result ? (
                <div className="h-full flex items-center justify-center text-neutral-500 text-center px-6">
                  Fill in the form to see a suggested price.
                </div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <div className="text-sm text-neutral-500">Suggested asking price</div>
                    <div className="text-3xl sm:text-4xl font-semibold mt-2">{money(result.suggested)}</div>
                  </div>
                  <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 sm:p-4">
                    <div className="text-sm font-medium mb-2">Your project</div>
                    <div className="grid grid-cols-2 gap-3 md:hidden">
                      <div>
                        <div className="text-xs text-neutral-500">Category</div>
                        <div className="mt-1">{form.category || "—"}</div>
                      </div>
                      <div>
                        <div className="text-xs text-neutral-500">Users</div>
                        <div className="mt-1">{Number(form.userbase || 0).toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-xs text-neutral-500">Monthly revenue</div>
                        <div className="mt-1">
                          {Number(form.monthlyRevenue) > 0 ? `${money(Number(form.monthlyRevenue))}/mo` : "$0"}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-neutral-500">Suggested</div>
                        <div className="mt-1 font-semibold" style={{ color: "#059669" }}>{money(result.suggested)}</div>
                      </div>
                    </div>
                    <table className="hidden md:table w-full text-sm text-left table-fixed">
                      <colgroup>
                        <col className="w-[24%]" />
                        <col className="w-[18%]" />
                        <col className="w-[32%]" />
                        <col className="w-[26%]" />
                      </colgroup>
                      <thead>
                        <tr className="text-neutral-500 border-b border-neutral-200">
                          <th className="py-2 pr-3 font-medium">Category</th>
                          <th className="py-2 pr-3 font-medium">Users</th>
                          <th className="py-2 pr-3 font-medium">Monthly revenue</th>
                          <th className="py-2 font-medium text-right">Suggested</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="py-2 pr-3">{form.category || "—"}</td>
                          <td className="py-2 pr-3">{Number(form.userbase || 0).toLocaleString()}</td>
                          <td className="py-2 pr-3">
                            {Number(form.monthlyRevenue) > 0 ? `${money(Number(form.monthlyRevenue))}/mo` : "$0"}
                          </td>
                          <td className="py-2 text-right font-semibold" style={{ color: "#059669" }}>{money(result.suggested)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="rounded-lg p-3 sm:p-4" style={{ backgroundColor: "#4BC27014", border: "1px solid #B7E6C6" }}>
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-2">
                      <div className="text-sm font-medium">Similar sales</div>
                      <div className="text-sm font-medium">{matchStrengthLabel(result.matchStrength)}</div>
                    </div>
                    <div>
                      {result.similarSales.map((sale, index) => (
                        <div
                          key={`${sale.path || sale.name}-${sale.sale}-${index}`}
                          className="py-3 border-b last:border-0"
                          style={{ borderBottomColor: "#D4F0DE" }}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 break-words font-medium">
                              {sale.path ? (
                                <a
                                  href={`${appOrigin}${sale.path}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="underline text-neutral-900"
                                >
                                  {sale.name}
                                </a>
                              ) : (
                                sale.name
                              )}
                            </div>
                            <div className="shrink-0 font-semibold" style={{ color: "#059669" }}>{money(sale.sale)}</div>
                          </div>
                          <div className="mt-1 text-sm text-neutral-500">
                            {sale.category} · {sale.userbase.toLocaleString()} users · {sale.monthlyRevenue > 0 ? `${money(sale.monthlyRevenue)}/mo` : "$0"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <a
                    href={listingUrl}
                    className="block text-center text-white rounded-lg py-3 font-medium"
                    style={{ backgroundColor: "#4BC270" }}
                  >
                    List this project
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

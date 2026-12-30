import { useEffect, useMemo, useState, type FormEvent } from "react";
import Head from "next/head";
import Image from "next/image";

function matchStrengthLabel(strength: string) {
  if (strength === "strong") return "Strong match";
  if (strength === "moderate") return "Moderate match";
  return "Weak match";
}

const CATEGORIES = ["SaaS", "Technology", "Newsletter", "Content", "E-commerce", "Education", "Community"];

function money(value: number) {
  return `$${Math.round(value).toLocaleString()}`;
}

type SimilarSale = {
  sale: number;
  category: string;
  monthlyRevenue: number;
  userbase: number;
  name: string;
  path?: string;
};

type Estimate = {
  suggested: number;
  matchStrength: string;
  similarSales: SimilarSale[];
};

export default function Home() {
  const [form, setForm] = useState({
    userbase: "",
    monthlyExpense: "",
    monthlyRevenue: "0",
    category: "SaaS",
  });
  const [result, setResult] = useState<Estimate | null>(null);
  const [error, setError] = useState("");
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
      userbase: form.userbase,
      monthlyExpense: form.monthlyExpense,
      monthlyRevenue: form.monthlyRevenue,
      category: form.category,
      suggested: String(result.suggested),
    });
    return `${listingBase}?${params.toString()}`;
  }, [form, listingBase, result]);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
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
      setError("Could not get a price. Try again.");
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
            <div className="flex items-center gap-3 mb-3">
              <Image
                src="/Little Exits Icon Dark.png"
                alt="Little Exits"
                width={32}
                height={32}
                className="w-8 h-8"
              />
              <p className="text-sm font-medium text-neutral-500">Prerevenue</p>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">What could this project sell for?</h1>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <form onSubmit={onSubmit} className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-6 space-y-4">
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
              </div>
              <button type="submit" className="w-full bg-neutral-900 text-white rounded-lg py-3 font-medium">
                Get a sales range
              </button>
              {error ? <p className="text-sm text-red-600">{error}</p> : null}
            </form>

            <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-6 min-h-[420px]">
              {!result ? (
                <div className="h-full flex items-center justify-center text-neutral-500 text-center px-6">
                  Enter the project details to see a suggested price.
                </div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <div className="text-sm text-neutral-500">Suggested asking price</div>
                    <div className="text-3xl sm:text-4xl font-semibold mt-2">{money(result.suggested)}</div>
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

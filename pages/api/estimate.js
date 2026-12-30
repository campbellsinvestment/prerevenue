const rateLimitStore = new Map();
const RATE_LIMIT = { windowMs: 60_000, maxRequests: 20 };

function getClientIP(req) {
  const forwarded = req.headers["x-forwarded-for"];
  return typeof forwarded === "string" ? forwarded.split(",")[0].trim() : req.socket.remoteAddress || "unknown";
}

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  if (!entry || now > entry.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + RATE_LIMIT.windowMs });
    return false;
  }
  if (entry.count >= RATE_LIMIT.maxRequests) return true;
  entry.count += 1;
  return false;
}

function toPublicEstimate(estimate) {
  return {
    suggested: estimate.suggested,
    matchStrength: estimate.matchStrength,
    similarSales: (estimate.similarSales || []).map((sale) => ({
      sale: sale.sale,
      category: sale.category,
      monthlyRevenue: sale.monthlyRevenue,
      userbase: sale.userbase,
      name: sale.name,
      path: typeof sale.path === "string" && sale.path.startsWith("/project/") ? sale.path : undefined,
    })),
  };
}

function pricingApiUrl() {
  if (process.env.LITTLE_EXITS_APP_URL) {
    return `${process.env.LITTLE_EXITS_APP_URL.replace(/\/$/, "")}/api/pricing/public-estimate`;
  }
  return process.env.NODE_ENV === "production"
    ? "https://app.littleexits.com/api/pricing/public-estimate"
    : "http://localhost:3016/api/pricing/public-estimate";
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (isRateLimited(getClientIP(req))) {
    return res.status(429).json({ error: "Too many pricing requests" });
  }

  try {
    const response = await fetch(pricingApiUrl(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body || {}),
    });
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error || "Unable to estimate price" });
    }
    return res.status(200).json(toPublicEstimate(data));
  } catch (error) {
    return res.status(502).json({ error: "Unable to estimate price" });
  }
}

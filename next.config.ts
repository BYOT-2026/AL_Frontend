import { withSerwist } from "@serwist/turbopack";
import type { NextConfig } from "next";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(
  /\/+$/,
  ""
);

const nextConfig: NextConfig = {
  devIndicators: false,
  allowedDevOrigins: ["flavored-flyover-supernova.ngrok-free.dev"],
  async rewrites() {
    if (process.env.NODE_ENV !== "development" || !apiBaseUrl) {
      return [];
    }
    try {
      const { hostname } = new URL(apiBaseUrl);
      const isLocal =
        hostname === "localhost" ||
        hostname === "127.0.0.1" ||
        hostname === "::1";
      if (!isLocal) return [];
    } catch {
      return [];
    }
    return [
      {
        source: "/api/:path*",
        destination: `${apiBaseUrl}/api/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/dashboard",
        destination: "/overview-dashboard",
        permanent: false,
      },
      {
        source: "/budget-allocation",
        destination: "/overview-budget-allocation",
        permanent: false,
      },
      {
        source: "/budget-allocation/:path*",
        destination: "/overview-budget-allocation/:path*",
        permanent: false,
      },
      {
        source: "/overview-workflow",
        destination: "/crm-workflow",
        permanent: false,
      },
      {
        source: "/users",
        destination: "/configuration-users",
        permanent: false,
      },
      {
        source: "/roles",
        destination: "/configuration-roles",
        permanent: false,
      },
      {
        source: "/settings",
        destination: "/configuration-settings",
        permanent: false,
      },
      {
        source: "/stock/items",
        destination: "/stock-items",
        permanent: false,
      },
      {
        source: "/stock/facilities",
        destination: "/stock-facilities",
        permanent: false,
      },
      {
        source: "/crm/mocks",
        destination: "/crm-mocks",
        permanent: false,
      },
      {
        source: "/crm/leads",
        destination: "/crm-leads",
        permanent: false,
      },
      {
        source: "/selling/customers",
        destination: "/selling-customers",
        permanent: false,
      },
      {
        source: "/selling/sales-order",
        destination: "/selling-sales-orders",
        permanent: false,
      },
      {
        source: "/selling/sales-order/:path*",
        destination: "/selling-sales-orders/:path*",
        permanent: false,
      },
      {
        source: "/selling/sales-orders",
        destination: "/selling-sales-orders",
        permanent: false,
      },
      {
        source: "/selling/sales-orders/:path*",
        destination: "/selling-sales-orders/:path*",
        permanent: false,
      },
      {
        source: "/buying/suppliers",
        destination: "/buying-suppliers",
        permanent: false,
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withSerwist(nextConfig);

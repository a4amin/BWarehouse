import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard",
        "/sell",
        "/saved",
        "/notifications",
        "/sign-in",
        "/*?preview=1",
      ],
    },
  };
}

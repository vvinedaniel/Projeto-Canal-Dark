import type { MetadataRoute } from "next";

// Site demonstrativo: bloqueia todos os robôs em todas as rotas.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/" },
  };
}

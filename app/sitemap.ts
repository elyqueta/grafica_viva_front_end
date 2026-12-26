import { MetadataRoute } from "next";
import { fetchArtigos, fetchParceiros, fetchProjetos, fetchServicos } from "./lib/cms";
import { SITE_URL } from "./lib/constants";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = [
    "",
    "/servicos",
    "/sobre",
    "/portfolio",
    "/blog",
    "/contactos",
    "/orcamento",
    "/manifesto",
    "/parceiros",
  ];

  const [services, projects, posts, partners] = await Promise.all([
    fetchServicos(),
    fetchProjetos(),
    fetchArtigos(),
    fetchParceiros(),
  ]);

  const servicePaths = services.map((service) => `/servicos/${service.slug}`);
  const projectPaths = projects.map((project) => `/portfolio/${project.slug}`);
  const blogPaths = posts.map((post) => `/blog/${post.slug}`);
  const partnerPaths = partners.map((partner) => `/parceiros/${partner.slug}`);

  const urls = [
    ...staticPages.map((path) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: "monthly" as const,
    })),
    ...servicePaths.map((path) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: "weekly" as const,
    })),
    ...projectPaths.map((path) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: "weekly" as const,
    })),
    ...blogPaths.map((path) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: "weekly" as const,
    })),
    ...partnerPaths.map((path) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: "monthly" as const,
    })),
  ];

  return urls;
}

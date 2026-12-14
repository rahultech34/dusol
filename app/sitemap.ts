import type { MetadataRoute } from "next";
import {
  getAllBlogs,
  getAllNews,
  getAllPrograms,
} from "@/lib/firestore-cms";
import { getCanonicalProgramPath, getSiteUrl } from "@/lib/url-mappings";

export const dynamic = "force-dynamic";
export const revalidate = 3600; // Revalidate sitemap cache hourly

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();

  const currentDate = new Date();

  // 1. Static Core Landing Pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/ug-programs`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pg-programs`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blogs`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/news`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms-conditions`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/disclaimer`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  // 2. Fetch all published dynamic content from CMS
  const [blogs, newsList, ugPrograms, pgPrograms] = await Promise.all([
      getAllBlogs(true).catch(() => []),
      getAllNews(true).catch(() => []),
      getAllPrograms("ug", true).catch(() => []),
      getAllPrograms("pg", true).catch(() => []),
  ]);

  // 3. Dynamic Blogs & News
  const blogRoutes: MetadataRoute.Sitemap = blogs.map((blog) => ({
    url: `${baseUrl}/blogs/${blog.slug}`,
    lastModified: blog.updatedAt ? new Date(blog.updatedAt) : currentDate,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const newsRoutes: MetadataRoute.Sitemap = newsList.map((item) => ({
    url: `${baseUrl}/news/${item.slug}`,
    lastModified: item.updatedAt ? new Date(item.updatedAt) : currentDate,
    changeFrequency: "daily",
    priority: 0.75,
  }));

  // 4. Dynamic Undergraduate Programs (canonical root URLs)
  const ugRoutes: MetadataRoute.Sitemap = ugPrograms.map((prog) => ({
    url: `${baseUrl}${getCanonicalProgramPath(prog)}`,
    lastModified: prog.updatedAt ? new Date(prog.updatedAt) : currentDate,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // 5. Dynamic Postgraduate Programs (canonical root URLs)
  const pgRoutes: MetadataRoute.Sitemap = pgPrograms.map((prog) => ({
    url: `${baseUrl}${getCanonicalProgramPath(prog)}`,
    lastModified: prog.updatedAt ? new Date(prog.updatedAt) : currentDate,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    ...staticRoutes,
    ...ugRoutes,
    ...pgRoutes,
    ...blogRoutes,
    ...newsRoutes,
  ];
}


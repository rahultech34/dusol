import { Metadata } from "next";
import { getHomePageContent } from "@/lib/home-page-cms";
import { getAllNews } from "@/lib/firestore-cms";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getHomePageContent();

  return {
    title: content.seo.title,
    description: content.seo.description,
    keywords: content.seo.keywords,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title: content.seo.title,
      description: content.seo.description,
      url: "/",
      type: "website",
      locale: "en_IN",
      siteName: "Edukyu DU SOL",
    },
    twitter: {
      card: "summary_large_image",
      title: content.seo.title,
      description: content.seo.description,
    },
  };
}

export default async function HomePage() {
  const [content, latestNews] = await Promise.all([
    getHomePageContent(),
    getAllNews(true).catch(() => []),
  ]);

  return <HomeClient content={content} latestNews={latestNews.slice(0, 4)} />;
}

import { useEffect, useState } from "react";
import { newsArticles, type NewsArticle } from "@/data/newsData";
import { cachedFetch } from "@/lib/cache";
import { listNewsArticles } from "@/services/news.service";

export function useNewsArticles(): NewsArticle[] {
  const [articles, setArticles] = useState<NewsArticle[]>(newsArticles);

  useEffect(() => {
    cachedFetch("news_articles", listNewsArticles, [], 15_000).then((remote) => {
      if (remote.length > 0) {
        const mapped: NewsArticle[] = remote.map((r) => ({
          slug: r.slug,
          title: r.title,
          description: r.summary,
          date: new Date(r.published_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          category: "News",
          readTime: "3 min read",
          heroImage: r.image_url || newsArticles[0]?.heroImage || "",
          body: [
            {
              type: "paragraph",
              text: r.content.replace(/<[^>]+>/g, " ").trim() || r.summary,
            },
          ],
        }));
        setArticles(mapped);
      }
    });
  }, []);

  return articles;
}

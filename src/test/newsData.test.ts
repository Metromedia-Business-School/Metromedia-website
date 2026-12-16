import { describe, it, expect } from "vitest";
import { getArticleBySlug, getRelatedArticles, newsArticles } from "@/data/newsData";

describe("newsData", () => {
    it("has at least one article", () => {
        expect(newsArticles.length).toBeGreaterThan(0);
    });

    it("each article has required fields", () => {
        for (const article of newsArticles) {
            expect(article.slug).toBeTruthy();
            expect(article.title).toBeTruthy();
            expect(article.date).toBeTruthy();
            expect(article.heroImage).toBeTruthy();
            expect(article.body.length).toBeGreaterThan(0);
        }
    });

    it("getArticleBySlug returns correct article", () => {
        const article = getArticleBySlug("effective-written-communication");
        expect(article).toBeDefined();
        expect(article?.title).toBe("Effective Written Communication");
    });

    it("getArticleBySlug returns undefined for invalid slug", () => {
        expect(getArticleBySlug("nonexistent-slug")).toBeUndefined();
    });

    it("getRelatedArticles excludes current article", () => {
        const slug = newsArticles[0].slug;
        const related = getRelatedArticles(slug, 3);
        expect(related.every((a) => a.slug !== slug)).toBe(true);
    });

    it("getRelatedArticles respects limit", () => {
        const related = getRelatedArticles(newsArticles[0].slug, 2);
        expect(related.length).toBeLessThanOrEqual(2);
    });

    it("all slugs are unique", () => {
        const slugs = newsArticles.map((a) => a.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
    });
});

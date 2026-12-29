import test from "node:test";
import assert from "node:assert/strict";
import { getHomeReleaseNews, githubReleaseArticle, sortHomeNews, webReleaseArticle } from "./home-release-news";

test("les dates absentes restent inconnues et les versions sont triées", () => {
  const undated = webReleaseArticle({ version: "1", notes: "Web" });
  const dated = webReleaseArticle({ version: "2", notes: "Web", date: "2026-12-01" });
  assert.equal(undated.publishedAt, null);
  assert.deepEqual(sortHomeNews([undated, dated]).map((article) => article.id), ["home-web-2", "home-web-1"]);
});

test("les brouillons et les liens étrangers sont ignorés", () => {
  const release = { id: 1, tag_name: "v1", published_at: "2026-12-01", html_url: "https://github.com/fr-amongus/Home/releases/tag/v1" };
  assert.equal(githubReleaseArticle({ ...release, draft: true }), null);
  assert.equal(githubReleaseArticle({ ...release, html_url: "https://example.com/" }), null);
  assert.equal(githubReleaseArticle(release)?.source, "GitHub Releases");
});

test("les pages de publications sont réunies avec la version web", async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    const id = calls;
    return new Response(JSON.stringify([{ id, tag_name: `v${id}`, published_at: "2026-12-01", html_url: `https://github.com/fr-amongus/Home/releases/tag/v${id}` }]), {
      headers: id === 1 ? { link: '<https://api.github.com/repos/fr-amongus/Home/releases?page=2>; rel="next"' } : {},
    });
  };
  try {
    const articles = await getHomeReleaseNews({ version: "test", notes: "Version de test" });
    assert.equal(calls, 2);
    assert.ok(articles.some((article) => article.id === "home-web-test"));
    assert.ok(articles.some((article) => article.id === "home-github-2"));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

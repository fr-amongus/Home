import assert from "node:assert/strict";
import test from "node:test";
import type { ManagedTrailer } from "@shared/trailers";
import {
  extractYouTubeVideoId,
  getTrailerFeedUrl,
  mergeManagedTrailers,
  parseYouTubeTrailerFeed,
} from "./trailer-feeds";

const feed = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="http://www.youtube.com/xml/schemas/2015">
  <title>Xbox</title>
  <entry>
    <yt:videoId>AbCdEf12345</yt:videoId>
    <title>Game &amp; console trailer</title>
    <published>2026-11-29T09:00:00+00:00</published>
  </entry>
  <entry>
    <yt:videoId>bad-id</yt:videoId>
    <title>Invalid item</title>
  </entry>
</feed>`;

test("parses valid YouTube Atom entries and skips malformed videos", () => {
  const trailers = parseYouTubeTrailerFeed(feed, "Xbox");
  assert.equal(trailers.length, 1);
  assert.equal(trailers[0].youtubeId, "AbCdEf12345");
  assert.equal(trailers[0].title, "Game & console trailer");
  assert.equal(trailers[0].year, "2026");
  assert.equal(trailers[0].tag, "Xbox");
});

test("resolves the official Xbox and PlayStation feeds separately", () => {
  assert.equal(
    getTrailerFeedUrl("Xbox"),
    "https://www.youtube.com/feeds/videos.xml?channel_id=UCjBp_7RuDBUYbd1LegWEJ8g",
  );
  assert.equal(
    getTrailerFeedUrl("PlayStation"),
    "https://www.youtube.com/feeds/videos.xml?channel_id=UC-2Y8dQb0S6DtpxNgAKoJKA",
  );
});

test("only adds new video IDs and keeps existing manual metadata", () => {
  const existing: ManagedTrailer = {
    id: "manual-old",
    youtubeId: "AbCdEf12345",
    title: "Admin title",
    publisher: "Xbox",
    platform: "Xbox Series X",
    year: "2025",
    duration: "2:30",
    tag: "Xbox",
    source: "manual",
  };
  const incoming = parseYouTubeTrailerFeed(feed, "Xbox");
  const result = mergeManagedTrailers([existing], incoming);
  assert.deepEqual(result.trailers, [existing]);
  assert.equal(result.imported, 0);
  assert.equal(result.duplicates, 1);
});

test("parses YouTube video IDs from supported URL formats only", () => {
  assert.equal(extractYouTubeVideoId("AbCdEf12345"), "AbCdEf12345");
  assert.equal(extractYouTubeVideoId("https://youtu.be/AbCdEf12345?t=12"), "AbCdEf12345");
  assert.equal(extractYouTubeVideoId("https://www.youtube.com/watch?v=AbCdEf12345"), "AbCdEf12345");
  assert.equal(extractYouTubeVideoId("https://www.youtube.com/shorts/AbCdEf12345"), "AbCdEf12345");
  assert.equal(extractYouTubeVideoId("https://example.com/watch?v=AbCdEf12345"), null);
});

test("a valid empty feed leaves the current catalog untouched", () => {
  const current: ManagedTrailer = {
    id: "manual-existing",
    youtubeId: "AbCdEf12345",
    title: "Existing",
    publisher: "PlayStation",
    platform: "PlayStation 5",
    year: "2024",
    duration: "3:00",
    source: "manual",
  };
  const emptyFeed = `<feed xmlns="http://www.w3.org/2005/Atom"><title>PlayStation</title></feed>`;
  const result = mergeManagedTrailers([current], parseYouTubeTrailerFeed(emptyFeed, "PlayStation"));
  assert.deepEqual(result.trailers, [current]);
});

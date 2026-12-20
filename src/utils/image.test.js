import { createPlaceholderDataUri, tmdbImageUrl } from "./image";

describe("image helpers", () => {
  describe("tmdbImageUrl", () => {
    it("builds TMDB image URLs with the requested size", () => {
      expect(tmdbImageUrl("/abc.jpg", "w500")).toBe(
        "https://image.tmdb.org/t/p/w500/abc.jpg"
      );
      expect(tmdbImageUrl("/poster.jpg")).toBe(
        "https://image.tmdb.org/t/p/w300/poster.jpg"
      );
    });

    it("returns null when path is missing", () => {
      expect(tmdbImageUrl(null)).toBeNull();
      expect(tmdbImageUrl("")).toBeNull();
      expect(tmdbImageUrl(undefined)).toBeNull();
    });
  });

  describe("createPlaceholderDataUri", () => {
    it("returns an encoded SVG data URI containing the label", () => {
      const uri = createPlaceholderDataUri("Dune", 300, 450);
      expect(uri.startsWith("data:image/svg+xml;charset=UTF-8,")).toBe(true);
      const decoded = decodeURIComponent(uri);
      expect(decoded).toContain("<svg");
      expect(decoded).toContain("Dune");
    });

    it("escapes XML special characters safely", () => {
      const uri = createPlaceholderDataUri(`<A & "B" 'C'>`, 300, 450);
      const decoded = decodeURIComponent(uri);
      expect(decoded).toContain("&lt;A &amp; &quot;B&quot; &apos;C&apos;&gt;");
      expect(decoded).not.toContain("<A &");
    });

    it("truncates overly long labels", () => {
      const longLabel = "A".repeat(50);
      const uri = createPlaceholderDataUri(longLabel, 300, 450);
      const decoded = decodeURIComponent(uri);
      expect(decoded).toContain("A".repeat(28));
      expect(decoded).not.toContain("A".repeat(29));
    });
  });
});

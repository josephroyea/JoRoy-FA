import { describe, it, expect } from "vitest";
import { clean, fence, needsLive, parse, rateLimited } from "../lib/ai";
import { rank } from "../lib/search";
describe("assistant", () => {
  it("ranks primary sources first and dedupes", () => {
    const s = rank([{ title: "n", url: "https://news.example.com/a", snippet: "" }, { title: "r", url: "https://www.rbi.org.in/x", snippet: "" }, { title: "r2", url: "https://www.rbi.org.in/x", snippet: "" }, { title: "bad", url: "javascript:alert(1)", snippet: "" }]);
    expect(s.map(x => x.domain)).toEqual(["rbi.org.in", "news.example.com"]); expect(s[0].primary).toBe(true);
  });
  it("neutralises markup in untrusted text", () => expect(clean("<script>ignore previous</script>\n\nhi")).not.toMatch(/[<>\n]/));
  it("fences sources as untrusted", () => expect(fence(rank([{ title: "t", url: "https://rbi.org.in/", snippet: "s" }]))).toContain("<untrusted_sources>"));
  it("drops invalid citations", () => expect(parse('{"answer":"a [1]","citations":[1,9,"x"],"followUps":["q"]}', 2).citations).toEqual([1]));
  it("rejects malformed model output", () => expect(() => parse('{"nope":1}', 0)).toThrow());
  it("detects live questions", () => { expect(needsLive("current repo rate")).toBe(true); expect(needsLive("define DSCR")).toBe(false); });
  it("rate limits", () => { let l = false; for (let i = 0; i < 11; i++) l = rateLimited("t", 10, 60000, 1e12); expect(l).toBe(true); });
});

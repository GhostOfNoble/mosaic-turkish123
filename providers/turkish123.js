function unpackDeanEdwards(p, a, c, k) {
  while (c--) {
    if (k[c]) {
      const regex = new RegExp("\\b" + c.toString(a) + "\\b", "g");
      p = p.replace(regex, k[c]);
    }
  }
  return p;
}

function extractPackedScript(html) {
  const match = html.match(
    /eval\(function\(p,a,c,k,e,d\)\{[\s\S]*?\}\('([\s\S]*?)',\s*(\d+),\s*(\d+),\s*'([\s\S]*?)'\.split\('\|'\)\)\)/
  );
  if (!match) return null;

  return unpackDeanEdwards(
    match[1],
    parseInt(match[2], 10),
    parseInt(match[3], 10),
    match[4].split("|")
  );
}

function getStreams(tmdbId, mediaType, seasonNum, episodeNum) {
  const episodePageUrl = "https://turkish123.pro/mehmed-fetihler-sultani-episode-96/";
  const userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";

  console.log("[Turkish123] Fetching episode page...");

  return fetch(episodePageUrl, {
    headers: {
      "User-Agent": userAgent,
      "Referer": "https://turkish123.pro/"
    }
  })
    .then(function (pageRes) {
      if (!pageRes.ok) {
        console.log("[Turkish123] Episode page status:", pageRes.status);
        return null;
      }
      return pageRes.text();
    })
    .then(function (pageHtml) {
      if (!pageHtml) return null;

      const iframeMatch = pageHtml.match(/<iframe[^>]+src=["'](https?:\/\/engifuosi\.com\/f\/[^"']+)["']/i);
      if (!iframeMatch || !iframeMatch[1]) {
        console.log("[Turkish123] No engifuosi iframe found");
        return null;
      }

      const embedUrl = iframeMatch[1];
      console.log("[Turkish123] Found embed:", embedUrl);

      return fetch(embedUrl, {
        headers: {
          "User-Agent": userAgent,
          "Referer": "https://turkish123.pro/"
        }
      });
    })
    .then(function (embedRes) {
      if (!embedRes || !embedRes.ok) {
        if (embedRes) console.log("[Turkish123] Embed status:", embedRes.status);
        return null;
      }
      return embedRes.text();
    })
    .then(function (embedHtml) {
      if (!embedHtml) return [];

      const unpacked = extractPackedScript(embedHtml);
      const searchSpace = unpacked || embedHtml;

      const m3u8Match = searchSpace.match(/https?:\/\/[^\s"'<>]+\.m3u8[^\s"'<>]*/i);
      if (!m3u8Match) {
        console.log("[Turkish123] No m3u8 found. Unpacked?", !!unpacked);
        return [];
      }

      console.log("[Turkish123] Found stream:", m3u8Match[0]);

      return [
        {
          name: "Turkish123",
          title: "Episode 96 (HLS)",
          url: m3u8Match[0],
          quality: "Auto",
          headers: {
            "Referer": "https://engifuosi.com/",
            "Origin": "https://engifuosi.com",
            "User-Agent": userAgent
          }
        }
      ];
    })
    .catch(function (err) {
      console.log("[Turkish123] Error:", err && err.message ? err.message : String(err));
      return [];
    });
}

if (typeof module !== "undefined") {
  module.exports = { getStreams };
}

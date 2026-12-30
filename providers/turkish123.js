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

  return fetch(episodePageUrl, {
    headers: {
      "User-Agent": userAgent,
      "Referer": "https://turkish123.pro/"
    }
  })
    .then(function (pageRes) {
      if (!pageRes.ok) return null;
      return pageRes.text();
    })
    .then(function (pageHtml) {
      if (!pageHtml) return null;

      // Match either /f/ or /d/ engifuosi links and normalize to /f/
      const linkMatch = pageHtml.match(/https?:\/\/engifuosi\.com\/[fd]\/([a-zA-Z0-9]+)\.html/i);
      if (!linkMatch || !linkMatch[1]) return null;

      const embedUrl = "https://engifuosi.com/f/" + linkMatch[1] + ".html";

      return fetch(embedUrl, {
        headers: {
          "User-Agent": userAgent,
          "Referer": "https://turkish123.pro/"
        }
      });
    })
    .then(function (embedRes) {
      if (!embedRes || !embedRes.ok) return null;
      return embedRes.text();
    })
    .then(function (embedHtml) {
      if (!embedHtml) return [];

      const unpacked = extractPackedScript(embedHtml);
      const searchSpace = unpacked || embedHtml;

      const m3u8Match = searchSpace.match(/https?:\/\/[^\s"'<>]+\.m3u8[^\s"'<>]*/i);
      if (!m3u8Match) return [];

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
    .catch(function () {
      return [];
    });
}

if (typeof module !== "undefined") {
  module.exports = { getStreams };
}

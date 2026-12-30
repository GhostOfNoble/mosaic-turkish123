var TMDB_API_KEY = "27360e8e8ecc534330cfeb7cf54c73dc";

function unpackDeanEdwards(p, a, c, k) {
  while (c--) {
    if (k[c]) {
      var regex = new RegExp("\\b" + c.toString(a) + "\\b", "g");
      p = p.replace(regex, k[c]);
    }
  }
  return p;
}

function extractPackedScript(html) {
  var match = html.match(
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

function extractStreamUrl(text) {
  var directMatch = text.match(/https?:\/\/[^\s"'<>]+\.m3u8[^\s"'<>]*/i);
  if (directMatch) return directMatch[0];

  var fileMatch = text.match(/(?:file|src)\s*[:=]\s*["'](https?:\/\/[^"']+\.m3u8[^"']*)["']/i);
  if (fileMatch) return fileMatch[1];

  var anyUrlMatch = text.match(/https?:\/\/[^\s"'<>\\]+/i);
  return anyUrlMatch ? anyUrlMatch[0] : null;
}

function slugify(text) {
  return String(text || "")
    .replace(/ı/g, "i").replace(/İ/g, "i")
    .replace(/ğ/g, "g").replace(/Ğ/g, "g")
    .replace(/ü/g, "u").replace(/Ü/g, "u")
    .replace(/ş/g, "s").replace(/Ş/g, "s")
    .replace(/ö/g, "o").replace(/Ö/g, "o")
    .replace(/ç/g, "c").replace(/Ç/g, "c")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function fetchShowInfo(tmdbId, seasonNum, episodeNum) {
  var tmdbUrl = "https://api.themoviedb.org/3/tv/" + tmdbId + "?api_key=" + TMDB_API_KEY;
  return fetch(tmdbUrl)
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (data) {
      if (!data || !data.name) return null;

      var absEp = parseInt(episodeNum, 10) || 1;
      var targetSeason = parseInt(seasonNum, 10) || 1;
      if (targetSeason > 1 && Array.isArray(data.seasons)) {
        for (var i = 0; i < data.seasons.length; i++) {
          var s = data.seasons[i];
          if (s.season_number >= 1 && s.season_number < targetSeason) {
            absEp += s.episode_count || 0;
          }
        }
      }

      return {
        title: data.original_name || data.name,
        englishTitle: data.name,
        absEpisode: absEp
      };
    })
    .catch(function () { return null; });
}

function resolveStreamFromEpisodePage(episodePageUrl, label, userAgent) {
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

      var linkMatch = pageHtml.match(/https?:\/\/engifuosi\.com\/[fd]\/([a-zA-Z0-9]+)\.html/i);
      if (!linkMatch || !linkMatch[1]) return null;

      var embedUrl = "https://engifuosi.com/f/" + linkMatch[1] + ".html";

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

      var unpacked = extractPackedScript(embedHtml);
      var searchSpace = unpacked || embedHtml;
      var streamUrl = extractStreamUrl(searchSpace);
      if (!streamUrl) return [];

      return [
        {
          name: "Turkish123",
          title: "[Turkish123] " + label + " (HLS)",
          url: streamUrl,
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

function getStreams(tmdbId, mediaType, seasonNum, episodeNum) {
  if (mediaType && mediaType !== "tv" && mediaType !== "series") {
    return Promise.resolve([]);
  }

  var userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";

  return fetchShowInfo(tmdbId, seasonNum, episodeNum)
    .then(function (info) {
      if (!info || !info.title) return [];

      var slug = slugify(info.title);
      var ep = info.absEpisode;
      var directUrl = "https://turkish123.pro/" + slug + "-episode-" + ep + "/";
      var label = info.title + " - Ep " + ep;

      return resolveStreamFromEpisodePage(directUrl, label, userAgent);
    })
    .catch(function () {
      return [];
    });
}

if (typeof module !== "undefined") {
  module.exports = { getStreams };
}

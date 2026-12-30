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
    /eval\(function\(p,a,c,k,e,d\)\{[\s\S]*?\}\('([\s\S]*?)',\s*(\d+),\s*(\d+),\s*'([\s\S]*?)'\.split\('\Vert{}'\)\)\)/
  );
  if (!match) return null;

  return unpackDeanEdwards(
    match[1],
    parseInt(match[2], 10),
    parseInt(match[3], 10),
    match[4].split("|")
  );
}

// Converts "Mehmed: Fetihler Sultanı" -> "mehmed-fetihler-sultani"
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

      // Calculate absolute episode number across seasons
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

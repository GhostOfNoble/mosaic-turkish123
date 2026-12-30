function getStreams(tmdbId, mediaType, seasonNum, episodeNum) {
  return Promise.resolve([
    {
      name: "TEST",
      title: "If you see this, Nuvio loaded the file",
      url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
      quality: "Auto"
    }
  ]);
}

if (typeof module !== "undefined") {
  module.exports = { getStreams };
}

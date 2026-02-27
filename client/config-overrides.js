module.exports = function override(config) {
  config.resolve.fallback = {
    ...config.resolve.fallback,
    "http": false,
    "https": false,
    "stream": false,
    "url": false,
    "assert": false,
    "zlib": false
  };
  return config;
};

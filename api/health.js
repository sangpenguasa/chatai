module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const configured = Boolean(process.env.DEEPFLASH_API_KEY);
  res.statusCode = configured ? 200 : 503;
  res.end(JSON.stringify({
    success: configured,
    app: "NEXUS AI Terminal",
    provider: "DeepFlash API",
    model: "deepseek-flash2-v4",
    api_key_configured: configured,
  }));
};

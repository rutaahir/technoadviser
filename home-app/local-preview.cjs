const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const PORT = 8080;
const API_PORT = 5000;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

function sendFile(req, res, filePath) {
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || "application/octet-stream";
  const stat = fs.statSync(filePath);
  const total = stat.size;
  const range = req.headers.range;

  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;
      if (start <= end && start < total) {
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${total}`,
          "Accept-Ranges": "bytes",
          "Content-Length": end - start + 1,
          "Content-Type": contentType,
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }
    }
  }

  res.writeHead(200, {
    "Accept-Ranges": "bytes",
    "Content-Length": total,
    "Content-Type": contentType,
    ...(ext === ".html" ? { "Cache-Control": "no-store, no-cache, must-revalidate" } : {}),
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);

  if (urlPath === "/favicon.ico") {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    return sendFile(req, res, path.join(ROOT, "favicon.jpg"));
  }

  // Proxy /api requests to Django backend on port 5000
  if (urlPath.startsWith("/api")) {
    const proxyReq = http.request(
      {
        hostname: "127.0.0.1",
        port: API_PORT,
        path: req.url,
        method: req.method,
        headers: { ...req.headers, host: `127.0.0.1:${API_PORT}` },
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );
    proxyReq.setTimeout(120000, () => {
      proxyReq.destroy(new Error("API proxy timeout"));
    });
    proxyReq.on("error", (err) => {
      if (!res.headersSent) {
        res.writeHead(502, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "API proxy error", error: err.message }));
      }
    });
    req.pipe(proxyReq);
    return;
  }

  // Exact and detail routes handled by home/index.html
  if (
    urlPath === "/" ||
    urlPath === "/home" ||
    urlPath === "/home/" ||
    urlPath === "/about-us" ||
    urlPath === "/about-us/" ||
    urlPath === "/company" ||
    urlPath === "/company/" ||
    urlPath === "/our-clients" ||
    urlPath === "/our-clients/" ||
    urlPath === "/work" ||
    urlPath === "/work/" ||
    /^\/(?:work|portfolio-items|mobile-apps)\/[^/]+\/?$/i.test(urlPath) ||
    urlPath === "/team-gallery" ||
    urlPath === "/team-gallery/" ||
    urlPath === "/download-company-profile" ||
    urlPath === "/download-company-profile/" ||
    urlPath === "/client-reviews" ||
    urlPath === "/client-reviews/" ||
    urlPath === "/service" ||
    urlPath === "/service/" ||
    urlPath === "/services" ||
    urlPath === "/services/" ||
    urlPath === "/preview/service/flutter" ||
    urlPath === "/preview/service/flutter/" ||
    /^\/service\/(web-scraping|app-scraping|data-mapping|data-analytics)\/?$/i.test(urlPath) ||
    /^\/service\/(react-js-development|node-js-development)\/?$/i.test(urlPath) ||
    /^\/service\/(digital-marketing|seo-service|seo-packages|social-media-marketing|smm-packages|google-ads|web-optimization|product-promotional|seo-digital-marketing|web-development|wordpress-development|laravel-development|core-php|aiml-development|ai-ml-development|codeigniter-development|python-development|woocommerce-devlopment|woocommerce-development|magneto-development|magento-development|shopify-development|mobile-application-development|mobile-applications-android|android-development|mobile-applications-flutter-devlopment|flutter-development|mobile-applications-ios|ios-development|mobile-applications-react-native-development|react-native-development|business-consulting|hr-consulting|annual-maintenance|custom-web-solution|dedicated-development-team|creative-logo-design|ui-ux-design)\/?$/i.test(urlPath) ||
    urlPath === "/solutions" ||
    urlPath === "/solutions/" ||
    /^\/solutions\/[^/]+\/?$/i.test(urlPath) ||
    urlPath === "/contact-us" ||
    urlPath === "/contact-us/" ||
    urlPath === "/products" ||
    urlPath === "/products/" ||
    /^\/products\/[^/]+\/?$/i.test(urlPath) ||
    urlPath === "/career" ||
    urlPath === "/career/" ||
    /^\/career\/apply\/[^/]+\/?$/i.test(urlPath) ||
    urlPath === "/blog" ||
    urlPath === "/blog/" ||
    /^\/blog\/[^/]+\/?$/i.test(urlPath) ||
    /^\/(privacy-policy|terms|cookies)\/?$/i.test(urlPath)
  ) {
    return sendFile(req, res, path.join(ROOT, "home", "index.html"));
  }

  // Static file lookup
  const safeRel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  const candidate = path.join(ROOT, safeRel);
  if (candidate.startsWith(ROOT) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return sendFile(req, res, candidate);
  }

  // Admin and login routes use legacy root index.html; unknown public routes use home-app (404 with shared navbar/footer)
  if (/^\/(admin|login)(\/|$)/i.test(urlPath)) {
    return sendFile(req, res, path.join(ROOT, "index.html"));
  }
  return sendFile(req, res, path.join(ROOT, "home", "index.html"));
});

server.listen(PORT, () => {
  console.log(`Preview server running at http://localhost:${PORT}`);
});

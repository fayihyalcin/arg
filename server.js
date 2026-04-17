const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
const {
  adminOverview,
  authenticateUser,
  createUserSession,
  deleteSession,
  getSessionByToken,
  portalProfile,
  registerUser,
  updateTeacherStatus,
} = require("./lib/enfa-db");

const rootDir = __dirname;
const host = "127.0.0.1";
const port = Number(process.env.PORT || 3000);

const SUPER_ADMIN_USERNAME = process.env.ENFA_SUPER_ADMIN_USERNAME || "superadmin";
const SUPER_ADMIN_PASSWORD = process.env.ENFA_SUPER_ADMIN_PASSWORD || "EnfaAdmin2026!";
const SESSION_COOKIE = "enfa_session";

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
};

function parseCookies(req) {
  return String(req.headers.cookie || "")
    .split(";")
    .map(function (item) {
      return item.trim();
    })
    .filter(Boolean)
    .reduce(function (result, pair) {
      const index = pair.indexOf("=");
      const key = index === -1 ? pair : pair.slice(0, index);
      const value = index === -1 ? "" : pair.slice(index + 1);
      result[key] = decodeURIComponent(value);
      return result;
    }, {});
}

function currentSession(req) {
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE];
  return token ? getSessionByToken(token) : null;
}

function respondJson(res, statusCode, payload, headers) {
  res.writeHead(
    statusCode,
    Object.assign(
      {
        "Content-Type": "application/json; charset=utf-8",
      },
      headers || {},
    ),
  );
  res.end(JSON.stringify(payload));
}

function respondRedirect(res, location, cookieHeader) {
  const headers = {
    Location: location,
  };
  if (cookieHeader) {
    headers["Set-Cookie"] = cookieHeader;
  }
  res.writeHead(302, headers);
  res.end();
}

function readBody(req) {
  return new Promise(function (resolve, reject) {
    const chunks = [];
    req.on("data", function (chunk) {
      chunks.push(chunk);
    });
    req.on("end", function () {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function sessionCookie(token) {
  return SESSION_COOKIE + "=" + encodeURIComponent(token) + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800";
}

function clearSessionCookie() {
  return SESSION_COOKIE + "=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0";
}

function sendFile(filePath, res) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[ext] || "application/octet-stream";

  fs.readFile(filePath, function (error, data) {
    if (error) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Server error.");
      return;
    }

    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });
}

function safePathname(pathname) {
  return path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
}

function protectedRoute(pathname, session, res) {
  if (pathname.startsWith("/admin")) {
    if (!session || session.actorType !== "super_admin") {
      respondRedirect(res, "/login/");
      return true;
    }
  }

  if (pathname.startsWith("/portal")) {
    if (!session || session.actorType === "super_admin") {
      respondRedirect(res, "/login/");
      return true;
    }
  }

  if ((pathname === "/login/" || pathname === "/login" || pathname === "/register/" || pathname === "/register") && session) {
    respondRedirect(res, session.actorType === "super_admin" ? "/admin/" : "/portal/");
    return true;
  }

  return false;
}

async function handleApi(req, res, pathname, session) {
  if (req.method === "GET" && pathname === "/api/session") {
    if (!session) {
      respondJson(res, 200, { authenticated: false });
      return true;
    }

    respondJson(res, 200, {
      authenticated: true,
      actorType: session.actorType,
      displayName: session.displayName,
      userId: session.userId,
      redirectTo: session.actorType === "super_admin" ? "/admin/" : "/portal/",
    });
    return true;
  }

  if (req.method === "POST" && pathname === "/api/register") {
    const payload = await readBody(req);
    const result = registerUser(payload);
    respondJson(res, result.statusCode, result.ok ? result : { ok: false, message: result.message });
    return true;
  }

  if (req.method === "POST" && pathname === "/api/login") {
    const payload = await readBody(req);
    const identifier = String(payload.identifier || "").trim();
    const password = String(payload.password || "");

    if (!identifier || !password) {
      respondJson(res, 400, { ok: false, message: "Kullanıcı adı/e-posta ve şifre gerekli." });
      return true;
    }

    if (identifier === SUPER_ADMIN_USERNAME && password === SUPER_ADMIN_PASSWORD) {
      const token = createUserSession("super_admin", null, "Super Admin");
      respondJson(
        res,
        200,
        {
          ok: true,
          redirectTo: "/admin/",
          actorType: "super_admin",
        },
        { "Set-Cookie": sessionCookie(token) },
      );
      return true;
    }

    const user = authenticateUser(identifier, password);
    if (!user) {
      respondJson(res, 401, { ok: false, message: "Giriş bilgileri hatalı." });
      return true;
    }

    if (user.role === "teacher" && user.status === "pending") {
      respondJson(res, 403, {
        ok: false,
        code: "PENDING_APPROVAL",
        message: "Öğretmen hesabı henüz Super Admin tarafından onaylanmadı.",
        approvalCode: user.approvalCode,
      });
      return true;
    }

    if (user.role === "teacher" && user.status === "rejected") {
      respondJson(res, 403, {
        ok: false,
        code: "REJECTED",
        message: "Öğretmen başvurusu reddedildi. Yeni bir kayıt açman gerekiyor.",
        approvalCode: user.approvalCode,
      });
      return true;
    }

    const token = createUserSession(user.role, user.id, user.name);
    respondJson(
      res,
      200,
      {
        ok: true,
        redirectTo: "/portal/",
        actorType: user.role,
      },
      { "Set-Cookie": sessionCookie(token) },
    );
    return true;
  }

  if (req.method === "POST" && pathname === "/api/logout") {
    if (session) {
      deleteSession(session.token);
    }
    respondJson(res, 200, { ok: true, redirectTo: "/login/" }, { "Set-Cookie": clearSessionCookie() });
    return true;
  }

  if (req.method === "GET" && pathname === "/api/portal/me") {
    if (!session || session.actorType === "super_admin") {
      respondJson(res, 401, { ok: false, message: "Oturum bulunamadı." });
      return true;
    }
    respondJson(res, 200, { ok: true, profile: portalProfile(session.userId) });
    return true;
  }

  if (req.method === "GET" && pathname === "/api/admin/overview") {
    if (!session || session.actorType !== "super_admin") {
      respondJson(res, 401, { ok: false, message: "Bu alan için Super Admin oturumu gerekli." });
      return true;
    }
    respondJson(res, 200, { ok: true, overview: adminOverview() });
    return true;
  }

  const approveMatch = pathname.match(/^\/api\/admin\/teachers\/(\d+)\/approve$/);
  if (req.method === "POST" && approveMatch) {
    if (!session || session.actorType !== "super_admin") {
      respondJson(res, 401, { ok: false, message: "Bu işlem için Super Admin oturumu gerekli." });
      return true;
    }
    const result = updateTeacherStatus(Number(approveMatch[1]), "approved");
    respondJson(res, result.statusCode, result.ok ? result : { ok: false, message: result.message });
    return true;
  }

  const rejectMatch = pathname.match(/^\/api\/admin\/teachers\/(\d+)\/reject$/);
  if (req.method === "POST" && rejectMatch) {
    if (!session || session.actorType !== "super_admin") {
      respondJson(res, 401, { ok: false, message: "Bu işlem için Super Admin oturumu gerekli." });
      return true;
    }
    const result = updateTeacherStatus(Number(rejectMatch[1]), "rejected");
    respondJson(res, result.statusCode, result.ok ? result : { ok: false, message: result.message });
    return true;
  }

  return false;
}

const server = http.createServer(async function (req, res) {
  const requestUrl = new URL(req.url || "/", "http://" + (req.headers.host || host + ":" + port));
  const pathname = decodeURIComponent(requestUrl.pathname);
  const session = currentSession(req);

  try {
    if (pathname.startsWith("/api/")) {
      const handled = await handleApi(req, res, pathname, session);
      if (!handled) {
        respondJson(res, 404, { ok: false, message: "API endpoint bulunamadı." });
      }
      return;
    }

    if (protectedRoute(pathname, session, res)) {
      return;
    }

    const relativePath = pathname === "/" ? "/index.html" : pathname;
    const normalizedPath = safePathname(relativePath);
    const filePath = path.join(rootDir, normalizedPath);

    fs.stat(filePath, function (error, stats) {
      if (!error && stats.isFile()) {
        sendFile(filePath, res);
        return;
      }

      if (!error && stats.isDirectory()) {
        const directoryIndex = path.join(filePath, "index.html");
        fs.stat(directoryIndex, function (directoryError, directoryStats) {
          if (!directoryError && directoryStats.isFile()) {
            sendFile(directoryIndex, res);
            return;
          }

          sendFile(path.join(rootDir, "index.html"), res);
        });
        return;
      }

      const isAssetRequest = path.extname(normalizedPath) !== "";
      if (isAssetRequest) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not found.");
        return;
      }

      sendFile(path.join(rootDir, "index.html"), res);
    });
  } catch (error) {
    respondJson(res, 500, { ok: false, message: "Sunucu hatası oluştu.", detail: error.message });
  }
});

server.listen(port, host, function () {
  console.log("ENFA site running at http://" + host + ":" + port);
  console.log("Super Admin username: " + SUPER_ADMIN_USERNAME);
});

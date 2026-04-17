const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { DatabaseSync } = require("node:sqlite");

const dataDir = path.join(__dirname, "..", "data");
const databasePath = path.join(dataDir, "enfa.sqlite");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new DatabaseSync(databasePath);

function nowIso() {
  return new Date().toISOString();
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function cleanText(value) {
  return String(value || "").trim();
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return salt + ":" + derivedKey;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash || "").split(":");
  if (parts.length !== 2) return false;
  const salt = parts[0];
  const expected = parts[1];
  const actual = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(actual, "hex"), Buffer.from(expected, "hex"));
}

function createSessionToken() {
  return crypto.randomBytes(32).toString("hex");
}

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    approvalCode: row.approval_code,
    phone: row.phone || "",
    institutionNumber: row.institution_number || "",
    department: row.department || "",
    gradeLevel: row.grade_level || "",
    branch: row.branch || "",
    responsibilityArea: row.responsibility_area || "",
    bio: row.bio || "",
    createdAt: row.created_at,
    approvedAt: row.approved_at,
    updatedAt: row.updated_at,
  };
}

function mapSession(row) {
  if (!row) return null;
  return {
    id: row.id,
    token: row.token,
    actorType: row.actor_type,
    userId: row.user_id,
    displayName: row.display_name,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
  };
}

function seedContentIfNeeded() {
  const needCount = db.prepare("SELECT COUNT(*) AS count FROM needs").get().count;
  const postCount = db.prepare("SELECT COUNT(*) AS count FROM posts").get().count;

  if (needCount === 0) {
    const insertNeed = db.prepare(`
      INSERT INTO needs (title, description, urgency, status, owner, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertNeed.run(
      "Robotik takımı için lehim istasyonu",
      "Arduino ve sensör lehimlemeleri için ortak kullanıma uygun ekipman aranıyor.",
      "Yüksek",
      "Bekliyor",
      "Ahmet Kaya",
      nowIso(),
    );
    insertNeed.run(
      "Matematik kampı soru bankası",
      "12. sınıf TYT-AYT denemeleri için güncel kaynak desteği gerekiyor.",
      "Orta",
      "Bekliyor",
      "Zeynep Demir",
      nowIso(),
    );
  }

  if (postCount === 0) {
    const insertPost = db.prepare(`
      INSERT INTO posts (author, content, likes, comments, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    insertPost.run(
      "Bilim Kulübü",
      "Güneş enerjili sulama sistemi için elektronik kart desteği arıyoruz. Projeye katılmak isteyenler bizimle iletişime geçebilir.",
      34,
      6,
      nowIso(),
    );
    insertPost.run(
      "Girişimcilik Topluluğu",
      "Yeni dönem fikir maratonu için sosyal medya yönetimi ve sunum tasarımı alanında destek verebilecek ekip arkadaşları aranıyor.",
      28,
      4,
      nowIso(),
    );
  }
}

function createActivity(type, title, description) {
  db.prepare(`
    INSERT INTO activities (type, title, description, created_at)
    VALUES (?, ?, ?, ?)
  `).run(type, title, description, nowIso());
}

function teacherApprovalCode() {
  const now = new Date();
  const dateStamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const prefix = "TCH-" + dateStamp + "-";
  const count = db
    .prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'teacher' AND approval_code LIKE ?")
    .get(prefix + "%").count;
  return prefix + String(count + 1).padStart(3, "0");
}

function ensureUserColumns() {
  const columns = new Set(
    db
      .prepare("PRAGMA table_info(users)")
      .all()
      .map(function (column) {
        return column.name;
      }),
  );

  const additions = [
    ["phone", "TEXT"],
    ["institution_number", "TEXT"],
    ["department", "TEXT"],
    ["grade_level", "TEXT"],
    ["branch", "TEXT"],
    ["responsibility_area", "TEXT"],
    ["bio", "TEXT"],
  ];

  additions.forEach(function (item) {
    if (!columns.has(item[0])) {
      db.exec("ALTER TABLE users ADD COLUMN " + item[0] + " " + item[1]);
    }
  });
}

function initialize() {
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'teacher')),
      status TEXT NOT NULL CHECK(status IN ('active', 'pending', 'approved', 'rejected')),
      approval_code TEXT,
      created_at TEXT NOT NULL,
      approved_at TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT NOT NULL UNIQUE,
      actor_type TEXT NOT NULL CHECK(actor_type IN ('super_admin', 'student', 'teacher')),
      user_id INTEGER,
      display_name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS needs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      urgency TEXT NOT NULL,
      status TEXT NOT NULL,
      owner TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author TEXT NOT NULL,
      content TEXT NOT NULL,
      likes INTEGER NOT NULL DEFAULT 0,
      comments INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);

  ensureUserColumns();
  seedContentIfNeeded();
}

function createUserSession(actorType, userId, displayName) {
  const token = createSessionToken();
  const createdAt = nowIso();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (token, actor_type, user_id, display_name, created_at, expires_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(token, actorType, userId || null, displayName, createdAt, expiresAt);

  return token;
}

function getSessionByToken(token) {
  if (!token) return null;
  const row = db.prepare("SELECT * FROM sessions WHERE token = ?").get(token);
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }
  return mapSession(row);
}

function deleteSession(token) {
  if (!token) return;
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

function findUserByEmail(email) {
  const row = db.prepare("SELECT * FROM users WHERE email = ?").get(normalizeEmail(email));
  return row
    ? {
        ...mapUser(row),
        passwordHash: row.password_hash,
      }
    : null;
}

function findUserById(id) {
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
  return mapUser(row);
}

function validateRegistrationFields(payload, role) {
  const phoneDigits = payload.phone.replace(/\D/g, "");

  if (!payload.name || !payload.email || !payload.password || !payload.phone || !payload.institutionNumber) {
    return "Zorunlu alanları doldurman gerekiyor.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    return "Geçerli bir e-posta adresi girmen gerekiyor.";
  }

  if (phoneDigits.length < 10) {
    return "Telefon numarası en az 10 haneli olmalı.";
  }

  if (payload.password.length < 6) {
    return "Şifre en az 6 karakter olmalı.";
  }

  if (payload.bio.length > 280) {
    return "Kısa tanıtım en fazla 280 karakter olabilir.";
  }

  if (role === "student" && (!payload.department || !payload.gradeLevel)) {
    return "Öğrenci kaydı için okul numarası, sınıf seviyesi ve alan bilgileri gerekli.";
  }

  if (role === "teacher" && (!payload.branch || !payload.responsibilityArea)) {
    return "Öğretmen kaydı için personel numarası, branş ve sorumluluk alanı gerekli.";
  }

  return null;
}

function registerUser(input) {
  const role = input.role === "teacher" ? "teacher" : "student";
  const payload = {
    name: cleanText(input.name),
    email: normalizeEmail(input.email),
    password: String(input.password || ""),
    phone: cleanText(input.phone),
    institutionNumber: cleanText(input.institutionNumber),
    department: cleanText(input.department),
    gradeLevel: cleanText(input.gradeLevel),
    branch: cleanText(input.branch),
    responsibilityArea: cleanText(input.responsibilityArea),
    bio: cleanText(input.bio),
  };

  const validationError = validateRegistrationFields(payload, role);
  if (validationError) {
    return { ok: false, statusCode: 400, message: validationError };
  }

  if (findUserByEmail(payload.email)) {
    return { ok: false, statusCode: 409, message: "Bu e-posta ile kayıtlı bir hesap zaten var." };
  }

  const createdAt = nowIso();
  const approvalCode = role === "teacher" ? teacherApprovalCode() : null;
  const status = role === "teacher" ? "pending" : "active";

  const result = db.prepare(`
    INSERT INTO users (
      name,
      email,
      password_hash,
      role,
      status,
      approval_code,
      phone,
      institution_number,
      department,
      grade_level,
      branch,
      responsibility_area,
      bio,
      created_at,
      approved_at,
      updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    payload.name,
    payload.email,
    hashPassword(payload.password),
    role,
    status,
    approvalCode,
    payload.phone,
    payload.institutionNumber,
    role === "student" ? payload.department : "",
    role === "student" ? payload.gradeLevel : "",
    role === "teacher" ? payload.branch : "",
    role === "teacher" ? payload.responsibilityArea : "",
    payload.bio,
    createdAt,
    role === "student" ? createdAt : null,
    createdAt,
  );

  if (role === "teacher") {
    createActivity(
      "teacher_pending",
      "Yeni öğretmen kaydı bekliyor",
      payload.name + " için " + approvalCode + " kodlu " + payload.branch + " branş başvurusu onay kuyruğuna düştü.",
    );
  } else {
    createActivity(
      "student_registered",
      "Yeni öğrenci aktif edildi",
      payload.name + " kaydoldu ve " + payload.gradeLevel + ". sınıf " + payload.department + " öğrencisi olarak hesabı açıldı.",
    );
  }

  return {
    ok: true,
    statusCode: 201,
    user: findUserById(result.lastInsertRowid),
    approvalCode: approvalCode,
  };
}

function authenticateUser(email, password) {
  const user = findUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return null;
  }
  return user;
}

function adminOverview() {
  const users = db.prepare("SELECT * FROM users ORDER BY datetime(created_at) DESC LIMIT 12").all().map(mapUser);

  const pendingTeachers = db
    .prepare("SELECT * FROM users WHERE role = 'teacher' AND status = 'pending' ORDER BY datetime(created_at) DESC")
    .all()
    .map(mapUser);

  const approvedTeachers = db
    .prepare("SELECT * FROM users WHERE role = 'teacher' AND status = 'approved' ORDER BY datetime(created_at) DESC LIMIT 8")
    .all()
    .map(mapUser);

  const needs = db.prepare("SELECT * FROM needs ORDER BY datetime(created_at) DESC LIMIT 10").all();
  const posts = db.prepare("SELECT * FROM posts ORDER BY datetime(created_at) DESC LIMIT 10").all();
  const activity = db.prepare("SELECT * FROM activities ORDER BY datetime(created_at) DESC LIMIT 12").all();

  const totalUsers = db.prepare("SELECT COUNT(*) AS count FROM users").get().count;
  const totalStudents = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'student'").get().count;
  const totalTeachers = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'teacher'").get().count;

  return {
    counts: {
      totalUsers: totalUsers,
      totalStudents: totalStudents,
      totalTeachers: totalTeachers,
      pendingTeachers: pendingTeachers.length,
      totalNeeds: db.prepare("SELECT COUNT(*) AS count FROM needs").get().count,
      totalPosts: db.prepare("SELECT COUNT(*) AS count FROM posts").get().count,
    },
    users: users,
    pendingTeachers: pendingTeachers,
    approvedTeachers: approvedTeachers,
    needs: needs,
    posts: posts,
    activity: activity,
  };
}

function updateTeacherStatus(userId, nextStatus) {
  const teacher = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'teacher'").get(userId);
  if (!teacher) {
    return { ok: false, statusCode: 404, message: "Öğretmen kaydı bulunamadı." };
  }

  const updatedAt = nowIso();
  db.prepare(`
    UPDATE users
    SET status = ?, approved_at = ?, updated_at = ?
    WHERE id = ?
  `).run(nextStatus, nextStatus === "approved" ? updatedAt : null, updatedAt, userId);

  createActivity(
    nextStatus === "approved" ? "teacher_approved" : "teacher_rejected",
    nextStatus === "approved" ? "Öğretmen kaydı onaylandı" : "Öğretmen kaydı reddedildi",
    teacher.name + " için " + teacher.approval_code + " kodlu " + (teacher.branch || "öğretmen") + " başvurusu " + (nextStatus === "approved" ? "onaylandı." : "reddedildi."),
  );

  return { ok: true, statusCode: 200, user: findUserById(userId) };
}

function portalProfile(userId) {
  const user = findUserById(userId);
  if (!user) return null;
  return {
    user: user,
    counts: {
      totalNeeds: db.prepare("SELECT COUNT(*) AS count FROM needs").get().count,
      totalPosts: db.prepare("SELECT COUNT(*) AS count FROM posts").get().count,
      totalUsers: db.prepare("SELECT COUNT(*) AS count FROM users").get().count,
    },
    recentActivity: db.prepare("SELECT * FROM activities ORDER BY datetime(created_at) DESC LIMIT 6").all(),
  };
}

initialize();

module.exports = {
  adminOverview,
  authenticateUser,
  createUserSession,
  databasePath,
  deleteSession,
  findUserById,
  getSessionByToken,
  portalProfile,
  registerUser,
  updateTeacherStatus,
};

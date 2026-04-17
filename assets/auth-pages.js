(function () {
  const page = document.body.dataset.page;

  function request(url, options) {
    return fetch(
      url,
      Object.assign(
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
        options || {},
      ),
    ).then(function (response) {
      return response.json().then(function (data) {
        return { ok: response.ok, status: response.status, data: data };
      });
    });
  }

  function showMessage(target, tone, title, body) {
    if (!target) return;
    target.className = "auth-message is-visible " + tone;
    target.innerHTML = "<strong>" + title + "</strong><p>" + body + "</p>";
  }

  function setSubmitting(form, isSubmitting, label) {
    if (!form) return;

    const button = form.querySelector("[data-auth-submit]");
    if (!button) return;

    button.disabled = isSubmitting;
    button.classList.toggle("is-loading", isSubmitting);

    const text = button.querySelector("span");
    if (!text) return;

    if (!button.dataset.defaultLabel) {
      button.dataset.defaultLabel = text.textContent;
    }

    text.textContent = isSubmitting ? label : button.dataset.defaultLabel;
  }

  function statusBadge(status) {
    if (status === "approved" || status === "active") {
      return '<span class="portal-badge success">Aktif</span>';
    }
    return '<span class="portal-badge warn">Onay Bekliyor</span>';
  }

  function bindLogout() {
    const button = document.getElementById("logout-btn");
    if (!button) return;

    button.addEventListener("click", function () {
      request("/api/logout", { method: "POST" }).then(function () {
        window.location.href = "/login/";
      });
    });
  }

  function initLoginPage() {
    const form = document.getElementById("login-form");
    const message = document.getElementById("auth-message");
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const formData = new FormData(form);

      setSubmitting(form, true, "Giriş yapılıyor...");

      request("/api/login", {
        method: "POST",
        body: JSON.stringify({
          identifier: formData.get("identifier"),
          password: formData.get("password"),
        }),
      })
        .then(function (result) {
          if (result.ok && result.data.redirectTo) {
            window.location.href = result.data.redirectTo;
            return;
          }

          if (result.data && result.data.code === "PENDING_APPROVAL") {
            showMessage(
              message,
              "warn",
              "Öğretmen hesabı onay bekliyor",
              "Kodun: " + result.data.approvalCode + ". Super Admin bu kodu onayladıktan sonra giriş yapabilirsin.",
            );
            return;
          }

          showMessage(message, "error", "Giriş başarısız", result.data.message || "Giriş yapılamadı.");
        })
        .catch(function () {
          showMessage(message, "error", "Bağlantı hatası", "İstek gönderilirken bir sorun oluştu.");
        })
        .finally(function () {
          setSubmitting(form, false);
        });
    });
  }

  function updateRolePanels(role) {
    document.querySelectorAll("[data-role]").forEach(function (item) {
      item.classList.toggle("is-active", item.getAttribute("data-role") === role);
    });

    document.querySelectorAll("[data-role-panel]").forEach(function (item) {
      item.classList.toggle("is-active", item.getAttribute("data-role-panel") === role);
    });

    document.querySelectorAll("[data-role-fields]").forEach(function (item) {
      const isActive = item.getAttribute("data-role-fields") === role;
      item.classList.toggle("is-hidden", !isActive);
      item.querySelectorAll("input, select, textarea").forEach(function (field) {
        field.disabled = !isActive;
      });
    });
  }

  function registerPayload(formData, role) {
    return {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      password: formData.get("password"),
      role: role,
      institutionNumber: role === "teacher" ? formData.get("teacherStaffNumber") : formData.get("studentSchoolNumber"),
      department: role === "student" ? formData.get("studentDepartment") : "",
      gradeLevel: role === "student" ? formData.get("studentGradeLevel") : "",
      branch: role === "teacher" ? formData.get("teacherBranch") : "",
      responsibilityArea: role === "teacher" ? formData.get("teacherResponsibilityArea") : "",
      bio: formData.get("bio"),
    };
  }

  function initRegisterPage() {
    const form = document.getElementById("register-form");
    const message = document.getElementById("auth-message");
    let role = "student";

    updateRolePanels(role);

    document.querySelectorAll("[data-role]").forEach(function (button) {
      button.addEventListener("click", function () {
        role = button.getAttribute("data-role");
        updateRolePanels(role);
      });
    });

    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const formData = new FormData(form);

      setSubmitting(form, true, "Hesap oluşturuluyor...");

      request("/api/register", {
        method: "POST",
        body: JSON.stringify(registerPayload(formData, role)),
      })
        .then(function (result) {
          if (!result.ok) {
            showMessage(message, "error", "Kayıt tamamlanamadı", result.data.message || "Kayıt işlemi başarısız.");
            return;
          }

          if (role === "teacher") {
            showMessage(
              message,
              "warn",
              "Öğretmen başvurusu oluşturuldu",
              "Kodun: " + result.data.approvalCode + ". Aynı kod Super Admin paneline düştü. Onay gelmeden giriş yapılamaz.",
            );
          } else {
            showMessage(message, "success", "Öğrenci hesabı açıldı", "Artık giriş yaparak sistemi kullanabilirsin.");
          }

          form.reset();
          role = "student";
          updateRolePanels(role);
        })
        .catch(function () {
          showMessage(message, "error", "Bağlantı hatası", "İstek gönderilirken bir sorun oluştu.");
        })
        .finally(function () {
          setSubmitting(form, false);
        });
    });
  }

  function profileMeta(profile) {
    const meta = [];

    if (profile.user.phone) {
      meta.push(profile.user.phone);
    }

    if (profile.user.institutionNumber) {
      meta.push((profile.user.role === "teacher" ? "Personel No" : "Okul No") + ": " + profile.user.institutionNumber);
    }

    if (profile.user.role === "teacher") {
      if (profile.user.branch) meta.push(profile.user.branch);
      if (profile.user.responsibilityArea) meta.push(profile.user.responsibilityArea);
    } else {
      if (profile.user.gradeLevel) meta.push(profile.user.gradeLevel + ". Sınıf");
      if (profile.user.department) meta.push(profile.user.department);
    }

    return meta.join(" · ");
  }

  function initPortalPage() {
    const root = document.getElementById("portal-root");
    if (!root) return;

    request("/api/portal/me", { method: "GET" }).then(function (result) {
      if (!result.ok || !result.data.profile) {
        window.location.href = "/login/";
        return;
      }

      const profile = result.data.profile;
      root.innerHTML =
        '<div class="auth-grid">' +
        '<div class="auth-card">' +
        '<span class="auth-eyebrow">Kullanıcı Paneli</span>' +
        '<h1 class="auth-title">' +
        profile.user.name +
        "</h1>" +
        '<div class="auth-actions mb-4">' +
        statusBadge(profile.user.status) +
        '<span class="portal-badge">' +
        (profile.user.role === "teacher" ? "Öğretmen" : "Öğrenci") +
        "</span>" +
        "</div>" +
        '<div class="auth-info-box">' +
        "<strong>Profil Özeti</strong>" +
        "<p>" +
        profileMeta(profile) +
        "</p>" +
        "</div>" +
        '<div class="auth-info-box mt-4">' +
        "<strong>Hesap Durumu</strong>" +
        "<p>" +
        (profile.user.role === "teacher"
          ? "Öğretmen hesabın onaylandı. Kayıt kodun: " + (profile.user.approvalCode || "-") + "."
          : "Öğrenci hesabın aktif ve platforma erişimin açık.") +
        "</p>" +
        "</div>" +
        '<div class="portal-grid">' +
        '<div class="portal-card"><strong>' +
        profile.counts.totalUsers +
        '</strong><span>Toplam kullanıcı</span></div>' +
        '<div class="portal-card"><strong>' +
        profile.counts.totalNeeds +
        '</strong><span>Toplam ihtiyaç</span></div>' +
        '<div class="portal-card"><strong>' +
        profile.counts.totalPosts +
        '</strong><span>Toplam paylaşım</span></div>' +
        "</div>" +
        "</div>" +
        '<div class="auth-card">' +
        '<span class="auth-eyebrow">Son Sistem Hareketleri</span>' +
        '<ul class="portal-list">' +
        profile.recentActivity
          .map(function (item) {
            return "<li><strong>" + item.title + "</strong><p>" + item.description + "</p></li>";
          })
          .join("") +
        "</ul>" +
        '<div class="auth-actions mt-4">' +
        '<a class="cmn--btn" href="/"><span>Ana sayfaya dön</span></a>' +
        '<button class="enfa-inline-btn" id="logout-btn" type="button">Çıkış yap</button>' +
        "</div>" +
        "</div>" +
        "</div>";

      bindLogout();
    });
  }

  if (page === "login") {
    initLoginPage();
  }

  if (page === "register") {
    initRegisterPage();
  }

  if (page === "portal") {
    initPortalPage();
  }
})();

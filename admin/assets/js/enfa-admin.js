(function () {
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

  function formatDate(value) {
    return new Date(value).toLocaleString("tr-TR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function iconForActivity(type) {
    const map = {
      teacher_pending: "pending_actions",
      teacher_approved: "verified",
      teacher_rejected: "gpp_bad",
      student_registered: "school",
      need_shared: "campaign",
      need_status: "assignment_turned_in",
      post_shared: "forum",
    };
    return map[type] || "notifications";
  }

  function statusChip(status) {
    const map = {
      active: { label: "Aktif", className: "approved" },
      approved: { label: "Onaylandı", className: "approved" },
      pending: { label: "Bekliyor", className: "pending" },
      rejected: { label: "Reddedildi", className: "rejected" },
    };
    return map[status] || { label: status, className: "pending" };
  }

  function roleChip(role) {
    return role === "teacher"
      ? '<span class="admin-chip teacher">Öğretmen</span>'
      : '<span class="admin-chip student">Öğrenci</span>';
  }

  function userDetailLine(user) {
    const parts = [];

    if (user.phone) {
      parts.push(user.phone);
    }

    if (user.institutionNumber) {
      parts.push((user.role === "teacher" ? "Personel No" : "Okul No") + ": " + user.institutionNumber);
    }

    if (user.role === "teacher") {
      if (user.branch) parts.push(user.branch);
      if (user.responsibilityArea) parts.push(user.responsibilityArea);
    } else {
      if (user.gradeLevel) parts.push(user.gradeLevel + ". Sınıf");
      if (user.department) parts.push(user.department);
    }

    return parts.join(" · ");
  }

  function approvalItem(user, compact) {
    return (
      '<div class="admin-approval-item">' +
      '<div class="d-flex justify-content-between align-items-start gap-3 flex-wrap">' +
      '<div>' +
      '<div class="admin-approval-meta mb-2">' +
      roleChip(user.role) +
      '<span class="admin-chip ' +
      statusChip(user.status).className +
      '">' +
      statusChip(user.status).label +
      "</span>" +
      "</div>" +
      '<h6 class="mb-1 fw-bold">' +
      user.name +
      "</h6>" +
      '<p class="mb-1">' +
      user.email +
      "</p>" +
      '<p class="mb-0 text-muted">Kayıt Kodu: ' +
      (user.approvalCode || "-") +
      " · " +
      formatDate(user.createdAt) +
      "</p>" +
      "</div>" +
      '<div class="admin-approval-actions">' +
      (user.status === "pending"
        ? '<button class="btn btn-success" data-approve="' +
          user.id +
          '">' +
          (compact ? "Onayla" : "Onay Ver") +
          "</button>" +
          '<button class="btn btn-outline-danger" data-reject="' +
          user.id +
          '">Reddet</button>'
        : "") +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function contentStream(overview) {
    return overview.needs
      .map(function (item) {
        return {
          title: item.title,
          subtitle: item.owner + " tarafından ihtiyaç paylaşıldı",
          meta: item.urgency + " · " + item.status,
          createdAt: item.created_at,
          kind: "İhtiyaç",
        };
      })
      .concat(
        overview.posts.map(function (item) {
          return {
            title: item.author,
            subtitle: item.content,
            meta: item.likes + " beğeni · " + item.comments + " yorum",
            createdAt: item.created_at,
            kind: "Feed",
          };
        }),
      )
      .sort(function (a, b) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      })
      .slice(0, 8);
  }

  function renderSummary(overview) {
    const counts = overview.counts;
    const cards = [
      {
        value: counts.pendingTeachers,
        label: "Bekleyen öğretmen onayı",
        note: "Kodu üretilmiş ve Super Admin onayı bekleyen kayıtlar",
        icon: "verified_user",
        tone: "warning",
      },
      {
        value: counts.totalStudents,
        label: "Aktif öğrenci hesabı",
        note: "Kayıt olup doğrudan girişe açılan öğrenciler",
        icon: "school",
        tone: "success",
      },
      {
        value: counts.totalUsers,
        label: "Toplam kullanıcı",
        note: "Veritabanındaki tüm öğrenci ve öğretmen kayıtları",
        icon: "groups",
        tone: "primary",
      },
      {
        value: counts.totalNeeds + counts.totalPosts,
        label: "İçerik hareketi",
        note: "İhtiyaç ve paylaşım kayıtlarının toplamı",
        icon: "dynamic_feed",
        tone: "info",
      },
    ];

    document.getElementById("summaryCards").innerHTML = cards
      .map(function (item) {
        return (
          '<div class="col-12 col-md-6 col-xl-3 d-flex">' +
          '<div class="card rounded-4 w-100 admin-summary-card">' +
          '<div class="card-body">' +
          '<div class="d-flex align-items-start justify-content-between">' +
          '<div><div class="admin-soft-label mb-2">' +
          item.label +
          '</div><div class="admin-summary-value">' +
          item.value +
          '</div><p class="mb-0 mt-2">' +
          item.note +
          "</p></div>" +
          '<div class="admin-summary-icon ' +
          item.tone +
          '"><span class="material-icons-outlined">' +
          item.icon +
          "</span></div>" +
          "</div></div></div></div>"
        );
      })
      .join("");

    document.getElementById("heroPendingSummary").innerHTML =
      "<strong>" +
      counts.pendingTeachers +
      "</strong><span>Bekleyen öğretmen kaydı şu anda onay sırasında. Her öğretmen için verilen kod burada birebir görünür.</span>";

    document.getElementById("headerPendingBadge").textContent = String(counts.pendingTeachers);
  }

  function renderApprovals(overview) {
    document.getElementById("approvalQueue").innerHTML = overview.pendingTeachers.length
      ? overview.pendingTeachers.map(function (user) { return approvalItem(user, false); }).join("")
      : '<div class="admin-empty-state"><span class="material-icons-outlined d-block mb-2">task_alt</span>Bekleyen öğretmen kaydı bulunmuyor.</div>';

    document.getElementById("offcanvasApprovalList").innerHTML = overview.pendingTeachers.length
      ? overview.pendingTeachers.map(function (user) { return approvalItem(user, true); }).join("")
      : '<div class="admin-empty-state">Şu anda onay bekleyen öğretmen talebi yok.</div>';
  }

  function renderActivity(overview) {
    document.getElementById("activityFeed").innerHTML = overview.activity.length
      ? overview.activity
          .map(function (item) {
            return (
              '<div class="admin-activity-item">' +
              '<div class="admin-activity-icon"><span class="material-icons-outlined">' +
              iconForActivity(item.type) +
              "</span></div>" +
              "<div><h6 class=\"mb-1 fw-bold\">" +
              item.title +
              '</h6><p class="mb-1">' +
              item.description +
              '</p><small class="text-muted">' +
              formatDate(item.created_at) +
              "</small></div></div>"
            );
          })
          .join("")
      : '<div class="admin-empty-state">Henüz sistem aktivitesi yok.</div>';

    document.getElementById("headerNotifications").innerHTML = overview.activity.length
      ? overview.activity
          .slice(0, 5)
          .map(function (item) {
            return (
              '<a class="dropdown-item" href="#activity">' +
              '<div class="d-flex gap-3 align-items-start">' +
              '<div class="admin-activity-icon"><span class="material-icons-outlined">' +
              iconForActivity(item.type) +
              "</span></div>" +
              "<div><h6 class=\"mb-1\">" +
              item.title +
              '</h6><p class="mb-1 small">' +
              item.description +
              '</p><small class="text-muted">' +
              formatDate(item.created_at) +
              "</small></div></div></a>"
            );
          })
          .join("")
      : '<div class="p-3 text-muted">Yeni bildirim yok.</div>';
  }

  function renderUsers(overview) {
    document.getElementById("recentUsers").innerHTML = overview.users.length
      ? overview.users
          .map(function (user) {
            const chip = statusChip(user.status);
            return (
              '<div class="admin-user-item">' +
              '<div class="admin-item-meta mb-2">' +
              roleChip(user.role) +
              '<span class="admin-chip ' +
              chip.className +
              '">' +
              chip.label +
              "</span></div>" +
              '<h6 class="mb-1 fw-bold">' +
              user.name +
              '</h6><p class="mb-1">' +
              user.email +
              '</p><small class="text-muted">' +
              (user.approvalCode ? user.approvalCode + " · " : "") +
              formatDate(user.createdAt) +
              "</small></div>"
            );
          })
          .join("")
      : '<div class="admin-empty-state">Henüz kullanıcı kaydı yok.</div>';
  }

  function renderContent(overview) {
    const stream = contentStream(overview);
    document.getElementById("contentStream").innerHTML = stream.length
      ? stream
          .map(function (item) {
            return (
              '<div class="admin-stream-item">' +
              '<div class="admin-item-meta mb-2"><span class="admin-chip student">' +
              item.kind +
              "</span></div>" +
              '<h6 class="mb-1 fw-bold">' +
              item.title +
              '</h6><p class="mb-1">' +
              item.subtitle +
              '</p><small class="text-muted">' +
              item.meta +
              " · " +
              formatDate(item.createdAt) +
              "</small></div>"
            );
          })
          .join("")
      : '<div class="admin-empty-state">Henüz ihtiyaç veya paylaşım kaydı yok.</div>';
  }

  function renderRoleBreakdown(overview) {
    const total = Math.max(overview.counts.totalUsers, 1);
    const groups = [
      { label: "Öğrenciler", value: overview.counts.totalStudents, tone: "bg-primary" },
      { label: "Öğretmenler", value: overview.counts.totalTeachers, tone: "bg-info" },
      { label: "Bekleyen öğretmenler", value: overview.counts.pendingTeachers, tone: "bg-warning" },
      { label: "Onaylı öğretmenler", value: overview.approvedTeachers.length, tone: "bg-success" },
    ];

    document.getElementById("roleBreakdown").innerHTML = groups
      .map(function (group) {
        const percent = Math.round((group.value / total) * 100);
        return (
          '<div class="admin-progress-group">' +
          '<div class="d-flex justify-content-between align-items-center mb-2"><span>' +
          group.label +
          "</span><strong>" +
          group.value +
          '</strong></div><div class="progress" style="height:10px;"><div class="progress-bar ' +
          group.tone +
          '" style="width:' +
          percent +
          '%"></div></div><small class="text-muted mt-2 d-block">Toplamın %' +
          percent +
          "'i</small></div>"
        );
      })
      .join("");
  }

  function renderApprovedTeachers(overview) {
    document.getElementById("approvedTeachers").innerHTML = overview.approvedTeachers.length
      ? overview.approvedTeachers
          .map(function (user) {
            return (
              '<div class="admin-teacher-item"><div class="admin-item-meta mb-2"><span class="admin-chip approved">Onaylandı</span></div>' +
              '<h6 class="mb-1 fw-bold">' +
              user.name +
              '</h6><p class="mb-1">' +
              (user.approvalCode || "-") +
              '</p><small class="text-muted">' +
              formatDate(user.createdAt) +
              "</small></div>"
            );
          })
          .join("")
      : '<div class="admin-empty-state">Henüz onaylanmış öğretmen kaydı yok.</div>';
  }

  function bindApprovalActions() {
    document.querySelectorAll("[data-approve]").forEach(function (button) {
      button.addEventListener("click", function () {
        request("/api/admin/teachers/" + button.getAttribute("data-approve") + "/approve", { method: "POST" }).then(function () {
          render();
        });
      });
    });

    document.querySelectorAll("[data-reject]").forEach(function (button) {
      button.addEventListener("click", function () {
        request("/api/admin/teachers/" + button.getAttribute("data-reject") + "/reject", { method: "POST" }).then(function () {
          render();
        });
      });
    });
  }

  function bindLogout() {
    const button = document.getElementById("admin-logout");
    if (!button) return;
    button.addEventListener("click", function () {
      request("/api/logout", { method: "POST" }).then(function () {
        window.location.href = "/login/";
      });
    });
  }

  function render() {
    request("/api/admin/overview", { method: "GET" }).then(function (result) {
      if (!result.ok || !result.data.overview) {
        window.location.href = "/login/";
        return;
      }

      const overview = result.data.overview;
      renderSummary(overview);
      renderApprovals(overview);
      renderActivity(overview);
      renderUsers(overview);
      renderContent(overview);
      renderRoleBreakdown(overview);
      renderApprovedTeachers(overview);
      bindApprovalActions();
      bindLogout();
    });
  }

  render();
})();

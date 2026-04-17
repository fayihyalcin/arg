(function () {
  const STORAGE_KEY = "enfa-platform-store-v1";

  function nowIso() {
    return new Date().toISOString();
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function defaultStore() {
    return {
      users: [
        {
          id: 101,
          name: "Seda Kaya",
          email: "seda.kaya@enfa.local",
          role: "student",
          status: "active",
          registrationNo: null,
          createdAt: "2026-04-10T08:15:00.000Z",
        },
        {
          id: 102,
          name: "Ayşe Demir",
          email: "ayse.demir@enfa.local",
          role: "teacher",
          status: "approved",
          registrationNo: "TCH-20260410-001",
          createdAt: "2026-04-10T09:20:00.000Z",
        },
        {
          id: 103,
          name: "Murat Aydın",
          email: "murat.aydin@enfa.local",
          role: "teacher",
          status: "pending",
          registrationNo: "TCH-20260414-002",
          createdAt: "2026-04-14T10:45:00.000Z",
        },
      ],
      needs: [
        {
          id: 1,
          title: "Robotik takımı için lehim istasyonu",
          description: "Arduino ve sensör lehimlemeleri için ortak kullanıma uygun ekipman aranıyor.",
          urgency: "Yüksek",
          status: "Bekliyor",
          owner: "Ahmet Kaya",
          createdAt: "2026-04-12T11:00:00.000Z",
        },
        {
          id: 2,
          title: "Matematik kampı soru bankası",
          description: "12. sınıf TYT-AYT denemeleri için güncel kaynak desteği gerekiyor.",
          urgency: "Orta",
          status: "Bekliyor",
          owner: "Zeynep Demir",
          createdAt: "2026-04-13T12:30:00.000Z",
        },
        {
          id: 3,
          title: "Kısa film projesi için tripod",
          description: "Video çekimi yapılacak sosyal sorumluluk projesi için ekipman desteği aranıyor.",
          urgency: "Düşük",
          status: "Çözüldü",
          owner: "Meryem Arslan",
          createdAt: "2026-04-11T13:45:00.000Z",
        },
      ],
      posts: [
        {
          id: 1,
          author: "Bilim Kulübü",
          content: "Güneş enerjili sulama sistemi için elektronik kart desteği arıyoruz. Projeye katılmak isteyenler bizimle iletişime geçebilir.",
          likes: 34,
          comments: 6,
          createdAt: "2026-04-14T09:15:00.000Z",
        },
        {
          id: 2,
          author: "Girişimcilik Topluluğu",
          content: "Yeni dönem fikir maratonu için sosyal medya yönetimi ve sunum tasarımı alanında destek verebilecek ekip arkadaşları aranıyor.",
          likes: 28,
          comments: 4,
          createdAt: "2026-04-15T14:10:00.000Z",
        },
      ],
      activity: [
        {
          id: 1,
          type: "teacher_pending",
          title: "Yeni öğretmen kaydı bekliyor",
          description: "Murat Aydın için TCH-20260414-002 numaralı başvuru super admin paneline düştü.",
          createdAt: "2026-04-14T10:46:00.000Z",
        },
        {
          id: 2,
          type: "student_registered",
          title: "Yeni öğrenci aktif edildi",
          description: "Seda Kaya kaydoldu ve sistemi anında kullanmaya başladı.",
          createdAt: "2026-04-10T08:16:00.000Z",
        },
        {
          id: 3,
          type: "need_shared",
          title: "Yeni ihtiyaç paylaşıldı",
          description: "Robotik takımı için lehim istasyonu ihtiyacı yayına alındı.",
          createdAt: "2026-04-12T11:01:00.000Z",
        },
        {
          id: 4,
          type: "post_shared",
          title: "Yeni fikir paylaşımı yapıldı",
          description: "Bilim Kulübü yeni proje çağrısını feed üzerinde yayınladı.",
          createdAt: "2026-04-14T09:16:00.000Z",
        },
      ],
    };
  }

  function sortDesc(items) {
    return items.slice().sort(function (a, b) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  function loadStore() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function saveStore(store) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return clone(store);
  }

  function ensureStore() {
    const existing = loadStore();
    if (existing && existing.users && existing.needs && existing.posts && existing.activity) {
      return clone(existing);
    }
    return saveStore(defaultStore());
  }

  function withStore(callback) {
    const store = ensureStore();
    const nextStore = callback(store) || store;
    return saveStore(nextStore);
  }

  function createActivity(type, title, description) {
    return {
      id: Date.now() + Math.floor(Math.random() * 1000),
      type: type,
      title: title,
      description: description,
      createdAt: nowIso(),
    };
  }

  function dailyTeacherSequence(store, dateStamp) {
    return (
      store.users.filter(function (user) {
        return user.role === "teacher" && user.registrationNo && user.registrationNo.indexOf("TCH-" + dateStamp) === 0;
      }).length + 1
    );
  }

  function createTeacherRegistrationNo(store) {
    const date = new Date();
    const dateStamp = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("");
    return "TCH-" + dateStamp + "-" + String(dailyTeacherSequence(store, dateStamp)).padStart(3, "0");
  }

  function registerUser(payload) {
    return withStore(function (store) {
      const role = payload.role === "teacher" ? "teacher" : "student";
      const status = role === "teacher" ? "pending" : "active";
      const registrationNo = role === "teacher" ? createTeacherRegistrationNo(store) : null;
      const user = {
        id: Date.now(),
        name: payload.name,
        email: payload.email,
        role: role,
        status: status,
        registrationNo: registrationNo,
        createdAt: nowIso(),
      };

      store.users.unshift(user);

      if (role === "teacher") {
        store.activity.unshift(
          createActivity(
            "teacher_pending",
            "Yeni öğretmen kaydı bekliyor",
            user.name + " için " + registrationNo + " numaralı başvuru onay kuyruğuna eklendi.",
          ),
        );
      } else {
        store.activity.unshift(
          createActivity(
            "student_registered",
            "Yeni öğrenci aktif edildi",
            user.name + " kaydoldu ve sisteme anında erişim aldı.",
          ),
        );
      }

      return store;
    });
  }

  function addNeed(payload) {
    return withStore(function (store) {
      const need = {
        id: Date.now(),
        title: payload.title,
        description: payload.description,
        urgency: payload.urgency,
        status: "Bekliyor",
        owner: payload.owner,
        createdAt: nowIso(),
      };
      store.needs.unshift(need);
      store.activity.unshift(
        createActivity("need_shared", "Yeni ihtiyaç paylaşıldı", need.owner + " tarafından \"" + need.title + "\" ihtiyacı eklendi."),
      );
      return store;
    });
  }

  function updateNeedStatus(id, nextStatus) {
    return withStore(function (store) {
      const need = store.needs.find(function (item) {
        return item.id === id;
      });
      if (!need) return store;
      need.status = nextStatus;
      store.activity.unshift(
        createActivity(
          "need_status",
          "İhtiyaç durumu güncellendi",
          "\"" + need.title + "\" kaydı " + nextStatus.toLowerCase() + " durumuna alındı.",
        ),
      );
      return store;
    });
  }

  function likePost(id) {
    return withStore(function (store) {
      const post = store.posts.find(function (item) {
        return item.id === id;
      });
      if (!post) return store;
      post.likes += 1;
      return store;
    });
  }

  function updateTeacherStatus(id, status) {
    return withStore(function (store) {
      const teacher = store.users.find(function (user) {
        return user.id === id && user.role === "teacher";
      });
      if (!teacher) return store;
      teacher.status = status;
      store.activity.unshift(
        createActivity(
          status === "approved" ? "teacher_approved" : "teacher_rejected",
          status === "approved" ? "Öğretmen kaydı onaylandı" : "Öğretmen kaydı reddedildi",
          teacher.name + " için " + teacher.registrationNo + " başvurusu " + (status === "approved" ? "onaylandı." : "reddedildi."),
        ),
      );
      return store;
    });
  }

  function summary(store) {
    const snapshot = store || ensureStore();
    const totalUsers = snapshot.users.length;
    const totalStudents = snapshot.users.filter(function (user) {
      return user.role === "student";
    }).length;
    const totalTeachers = snapshot.users.filter(function (user) {
      return user.role === "teacher";
    }).length;
    const pendingTeachers = snapshot.users.filter(function (user) {
      return user.role === "teacher" && user.status === "pending";
    }).length;
    return {
      totalUsers: totalUsers,
      totalStudents: totalStudents,
      totalTeachers: totalTeachers,
      pendingTeachers: pendingTeachers,
      totalNeeds: snapshot.needs.length,
      totalPosts: snapshot.posts.length,
      recentUsers: sortDesc(snapshot.users).slice(0, 6),
      recentActivity: sortDesc(snapshot.activity).slice(0, 10),
      pendingApprovals: sortDesc(
        snapshot.users.filter(function (user) {
          return user.role === "teacher" && user.status === "pending";
        }),
      ),
    };
  }

  window.ENFAStore = {
    ensure: ensureStore,
    load: ensureStore,
    registerUser: registerUser,
    addNeed: addNeed,
    updateNeedStatus: updateNeedStatus,
    likePost: likePost,
    updateTeacherStatus: updateTeacherStatus,
    summary: function () {
      return summary(ensureStore());
    },
  };
})();


(function () {
  const app = document.getElementById("app");

  const state = {
    activeTab: "needs",
    needsFilter: "all",
    mobileMenuOpen: false,
    dashboardSidebarOpen: false,
    modalOpen: false,
    registerRole: "student",
    registerMessage: null,
    loginMessage: null,
    registerDraft: {
      name: "",
      email: "",
      password: "",
    },
    loginDraft: {
      email: "",
      password: "",
    },
  };

  const data = {
    goals: [
      "Okul içi iletişimi güçlendirmek",
      "Kaynak israfını azaltmak",
      "Öğrenciler arasında iş birliği sağlamak",
      "Proje üretimini teşvik etmek",
      "Yetenek keşfini kolaylaştırmak",
    ],
    modules: [
      {
        key: "needs",
        title: "İhtiyaç Bülteni",
        description: "Öğrenci ve öğretmenlerin ihtiyaçlarını görünür hale getirir, çözüm için hızlı eşleşme oluşturur.",
      },
      {
        key: "resources",
        title: "Kaynak Havuzu",
        description: "Kitap, ekipman, not ve dijital içeriklerin okul içinde tekrar kullanılmasını sağlar.",
      },
      {
        key: "talents",
        title: "Yetenek Havuzu",
        description: "Kodlama, tasarım, İngilizce ve maker becerileri gibi yetenekleri keşfedilebilir hale getirir.",
      },
      {
        key: "projects",
        title: "Proje Pazarı",
        description: "Fikirleri, dosyaları ve takım ihtiyaçlarını ortak bir üretim alanına dönüştürür.",
      },
    ],
    dashboardMenu: [
      "Ana Sayfa",
      "İhtiyaçlar",
      "Kaynaklar",
      "Yetenekler",
      "Projeler",
      "Anketler",
      "Paylaşımlar",
      "Fikirler",
      "Kütüphane",
    ],
    stats: [
      { value: 128, label: "Toplam ihtiyaç" },
      { value: 84, label: "Toplam kaynak" },
      { value: 412, label: "Kullanıcı sayısı" },
      { value: 9, label: "Aktif anket" },
    ],
    needs: [
      {
        id: 1,
        title: "Robotik takımı için lehim istasyonu",
        description: "Arduino ve sensör lehimlemeleri için ortak kullanıma uygun ekipman aranıyor.",
        urgency: "Yüksek",
        status: "Bekliyor",
        owner: "Ahmet Kaya",
      },
      {
        id: 2,
        title: "Matematik kampı soru bankası",
        description: "12. sınıf TYT-AYT denemeleri için güncel kaynak desteği gerekiyor.",
        urgency: "Orta",
        status: "Bekliyor",
        owner: "Zeynep Demir",
      },
      {
        id: 3,
        title: "Kısa film projesi için tripod",
        description: "Video çekimi yapılacak sosyal sorumluluk projesi için ekipman desteği aranıyor.",
        urgency: "Düşük",
        status: "Çözüldü",
        owner: "Meryem Arslan",
      },
    ],
    resources: [
      {
        id: 1,
        title: "Fizik deney seti",
        description: "Optik ve elektrik deneyleri için taşınabilir laboratuvar ekipmanı.",
        type: "Ekipman",
        match: "Robotik ve laboratuvar ihtiyaçlarıyla eşleşebilir.",
      },
      {
        id: 2,
        title: "Dijital not arşivi",
        description: "11. ve 12. sınıf ders özetleri PDF formatında hazır durumda.",
        type: "Dijital içerik",
        match: "Sınav hazırlığı ve kaynak ihtiyacı modülüyle eşleşebilir.",
      },
      {
        id: 3,
        title: "İngilizce hikaye kitapları",
        description: "Kulüp etkinliklerinde kullanılmak üzere seviye bazlı okuma seti.",
        type: "Kitap",
        match: "Dil kulübü ve okuma grubu ihtiyaçlarına önerilir.",
      },
    ],
    talents: [
      {
        id: 1,
        user: "Elif Yıldız",
        tags: ["Grafik Tasarım", "Sunum Tasarımı", "Canva"],
      },
      {
        id: 2,
        user: "Can Berk",
        tags: ["Arduino", "Kodlama", "3D Baskı"],
      },
      {
        id: 3,
        user: "Ece Nur",
        tags: ["İngilizce", "İçerik Yazımı", "Moderasyon"],
      },
    ],
    projects: [
      {
        id: 1,
        title: "Sıfır Atık Kampüs Haritası",
        description: "Okul içindeki geri dönüşüm noktalarını ve veri akışını gösteren sürdürülebilirlik projesi.",
        fileType: "PDF",
      },
      {
        id: 2,
        title: "ENFA Tanıtım Videosu",
        description: "Platformun okul içi kullanım senaryolarını anlatan kısa video taslağı.",
        fileType: "Video",
      },
      {
        id: 3,
        title: "Kulüp İş Birliği Sunumu",
        description: "Öğrenci kulüplerinin ortak üretim alanlarını tanıtan sunum dosyası.",
        fileType: "Sunum",
      },
    ],
    polls: [
      {
        id: 1,
        question: "İlk açılışta hangi modül ana ekranda öne çıkarılmalı?",
        options: [
          { id: 1, text: "İhtiyaç Bülteni", votes: 24 },
          { id: 2, text: "Kaynak Havuzu", votes: 18 },
          { id: 3, text: "Proje Pazarı", votes: 14 },
        ],
      },
      {
        id: 2,
        question: "Okul içi paylaşım kültürünü güçlendirmek için hangi özellik öncelikli olmalı?",
        options: [
          { id: 1, text: "Anlık bildirimler", votes: 20 },
          { id: 2, text: "Eşleşme önerileri", votes: 27 },
          { id: 3, text: "Yorum sistemi", votes: 11 },
        ],
      },
    ],
    posts: [
      {
        id: 1,
        author: "Bilim Kulübü",
        content: "Güneş enerjili sulama sistemi için elektronik kart desteği arıyoruz. Projeye katılmak isteyenler bizimle iletişime geçebilir.",
        likes: 34,
        comments: 6,
      },
      {
        id: 2,
        author: "Girişimcilik Topluluğu",
        content: "Yeni dönem fikir maratonu için sosyal medya yönetimi ve sunum tasarımı alanında destek verebilecek ekip arkadaşları aranıyor.",
        likes: 28,
        comments: 4,
      },
    ],
    registeredUsers: [],
    activity: [],
    tables: [
      { name: "users", fields: ["id", "name", "email", "password", "role"] },
      { name: "needs", fields: ["id", "title", "description", "urgency", "status", "user_id"] },
      { name: "resources", fields: ["id", "title", "description", "user_id"] },
      { name: "talents", fields: ["id", "user_id", "skill_name"] },
      { name: "projects", fields: ["id", "title", "description", "file_path"] },
      { name: "polls", fields: ["id", "question"] },
      { name: "poll_options", fields: ["id", "poll_id", "option_text", "votes"] },
      { name: "posts", fields: ["id", "user_id", "content"] },
    ],
    phases: [
      "UI tasarım (HTML/CSS/JS)",
      "Laravel kurulumu",
      "Auth sistemi",
      "Modül bazlı backend geliştirme",
      "API entegrasyonu",
      "MySQL bağlantısı",
      "Test ve iyileştirme",
    ],
    security: [
      "CSRF koruması",
      "Şifre hashleme (bcrypt)",
      "Validation kuralları",
      "Rol bazlı yetkilendirme",
    ],
    future: [
      "Gerçek zamanlı bildirimler",
      "Chat sistemi",
      "AI eşleşme önerileri",
      "Flutter mobil uygulama",
    ],
  };

  function syncSharedData() {
    if (!window.ENFAStore) return;
    const snapshot = window.ENFAStore.ensure();
    data.needs = snapshot.needs;
    data.posts = snapshot.posts;
    data.registeredUsers = snapshot.users;
    data.activity = snapshot.activity;
  }

  function dashboardStats() {
    if (!window.ENFAStore) {
      return data.stats;
    }
    return [
      { value: data.needs.length, label: "Toplam ihtiyaç" },
      { value: data.resources.length, label: "Toplam kaynak" },
      { value: data.registeredUsers.length, label: "Kullanıcı sayısı" },
      { value: data.polls.length, label: "Aktif anket" },
    ];
  }

  syncSharedData();

  function escapeAttribute(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function icon(type) {
    const map = {
      needs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v8"></path><path d="M8 7h8"></path><path d="M5 21h14"></path><path d="M7 11h10l-1.2 6.2A2 2 0 0 1 13.84 19H10.16a2 2 0 0 1-1.96-1.8L7 11Z"></path></svg>',
      resources: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7.5 12 4l8 3.5-8 3.5L4 7.5Z"></path><path d="M4 12.5 12 16l8-3.5"></path><path d="M4 17.5 12 21l8-3.5"></path></svg>',
      talents: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"></path><path d="M19 21a7 7 0 0 0-14 0"></path></svg>',
      projects: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-2 2H6a2 2 0 0 1-2-2V6Z"></path></svg>',
      polls: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 19V9"></path><path d="M12 19V5"></path><path d="M19 19v-7"></path></svg>',
      feed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16v10H7l-3 3V5Z"></path></svg>',
      stack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3 3 8l9 5 9-5-9-5Z"></path><path d="m3 12 9 5 9-5"></path></svg>',
    };
    return map[type] || map.stack;
  }

  function badgeClass(type, value) {
    if (type === "urgency") {
      if (value === "Yüksek") return "danger";
      if (value === "Orta") return "warn";
      return "white";
    }
    if (type === "status") {
      return value === "Çözüldü" ? "success" : "base";
    }
    return "base";
  }

  function totalVotes(poll) {
    return poll.options.reduce((sum, option) => sum + option.votes, 0);
  }
  function filteredNeeds() {
    if (state.needsFilter === "all") return data.needs;
    if (state.needsFilter === "waiting") return data.needs.filter((item) => item.status === "Bekliyor");
    if (state.needsFilter === "resolved") return data.needs.filter((item) => item.status === "Çözüldü");
    if (state.needsFilter === "high") return data.needs.filter((item) => item.urgency === "Yüksek");
    return data.needs;
  }

  function renderNeeds() {
    return `
      <div class="enfa-toolbar">
        <select class="enfa-filter" id="needs-filter">
          <option value="all" ${state.needsFilter === "all" ? "selected" : ""}>Tüm ihtiyaçlar</option>
          <option value="waiting" ${state.needsFilter === "waiting" ? "selected" : ""}>Bekleyenler</option>
          <option value="resolved" ${state.needsFilter === "resolved" ? "selected" : ""}>Çözülenler</option>
          <option value="high" ${state.needsFilter === "high" ? "selected" : ""}>Yüksek öncelik</option>
        </select>
        <button class="cmn--btn" id="open-need-modal"><span>Yeni ihtiyaç ekle</span></button>
      </div>
      <div class="enfa-card-grid">
        ${filteredNeeds()
          .map(
            (item) => `
              <article class="enfa-card enfa-module-card" data-reveal>
                <div class="enfa-module-meta">
                  <span class="enfa-badge ${badgeClass("urgency", item.urgency)}">${item.urgency}</span>
                  <span class="enfa-badge ${badgeClass("status", item.status)}">${item.status}</span>
                </div>
                <h4>${item.title}</h4>
                <p>${item.description}</p>
                <div class="enfa-module-footer">
                  <span class="enfa-pill">${item.owner}</span>
                  <button class="enfa-inline-btn" data-action="toggle-status" data-id="${item.id}">
                    ${item.status === "Bekliyor" ? "Çözüldü olarak işaretle" : "Bekliyor olarak al"}
                  </button>
                </div>
              </article>
            `,
          )
          .join("")}
      </div>
    `;
  }

  function renderResources() {
    return `
      <div class="enfa-card-grid">
        ${data.resources
          .map(
            (item) => `
              <article class="enfa-card enfa-module-card" data-reveal>
                <div class="enfa-module-meta">
                  <span class="enfa-badge base">${item.type}</span>
                  <span class="enfa-badge white">Bende Var</span>
                </div>
                <h4>${item.title}</h4>
                <p>${item.description}</p>
                <div class="enfa-module-footer">
                  <span>${item.match}</span>
                </div>
              </article>
            `,
          )
          .join("")}
      </div>
    `;
  }

  function renderTalents() {
    return `
      <div class="enfa-card-grid">
        ${data.talents
          .map(
            (item) => `
              <article class="enfa-card enfa-module-card" data-reveal>
                <div class="enfa-module-meta">
                  ${item.tags.map((tag) => `<span class="enfa-badge white">${tag}</span>`).join("")}
                </div>
                <h4>${item.user}</h4>
                <p>Okul içi proje, sunum ve üretim süreçlerine katkı sunabilecek aktif yetenek profili.</p>
                <div class="enfa-module-footer">
                  <button class="enfa-inline-btn" data-contact="${item.user}">İletişime geç</button>
                </div>
              </article>
            `,
          )
          .join("")}
      </div>
    `;
  }

  function renderProjects() {
    return `
      <div class="enfa-card-grid">
        ${data.projects
          .map(
            (item) => `
              <article class="enfa-card enfa-module-card" data-reveal>
                <div class="enfa-module-meta">
                  <span class="enfa-badge base">${item.fileType}</span>
                  <span class="enfa-badge white">İncelemeye açık</span>
                </div>
                <h4>${item.title}</h4>
                <p>${item.description}</p>
                <div class="enfa-module-footer">
                  <button class="enfa-inline-btn">Dosyayı indir</button>
                  <button class="enfa-inline-btn">Projeyi incele</button>
                </div>
              </article>
            `,
          )
          .join("")}
      </div>
    `;
  }

  function renderPolls() {
    return `
      <div class="enfa-poll-list">
        ${data.polls
          .map((poll) => {
            const votes = totalVotes(poll);
            return `
              <article class="enfa-card" data-reveal>
                <h3>${poll.question}</h3>
                <div class="enfa-poll-list">
                  ${poll.options
                    .map((option) => {
                      const percentage = votes ? Math.round((option.votes / votes) * 100) : 0;
                      return `
                        <div class="enfa-poll-option">
                          <div class="d-flex justify-content-between align-items-center gap-3 flex-wrap">
                            <strong>${option.text}</strong>
                            <span>${percentage}%</span>
                          </div>
                          <div class="enfa-progress"><span style="width:${percentage}%"></span></div>
                          <button class="enfa-inline-btn" data-action="vote" data-poll-id="${poll.id}" data-option-id="${option.id}">Oy ver</button>
                        </div>
                      `;
                    })
                    .join("")}
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderFeed() {
    return `
      <div class="enfa-card-grid">
        ${data.posts
          .map(
            (post) => `
              <article class="enfa-card enfa-module-card" data-reveal>
                <div class="enfa-module-meta">
                  <span class="enfa-badge base">${post.author}</span>
                  <span class="enfa-badge white">Demo feed</span>
                </div>
                <p>${post.content}</p>
                <div class="enfa-module-footer">
                  <button class="enfa-inline-btn" data-action="like" data-post-id="${post.id}">Beğen (${post.likes})</button>
                  <span>${post.comments} yorum</span>
                </div>
              </article>
            `,
          )
          .join("")}
      </div>
    `;
  }

  function activeTabContent() {
    switch (state.activeTab) {
      case "resources":
        return renderResources();
      case "talents":
        return renderTalents();
      case "projects":
        return renderProjects();
      case "polls":
        return renderPolls();
      case "feed":
        return renderFeed();
      default:
        return renderNeeds();
    }
  }
  function renderModal() {
    return `
      <div class="enfa-modal ${state.modalOpen ? "is-open" : ""}" id="need-modal">
        <div class="enfa-modal-card">
          <div class="project__head text-start mb-0">
            <span class="common__sub">Yeni İhtiyaç</span>
            <h2>İhtiyaç bültenine yeni kayıt ekle</h2>
          </div>
          <form id="need-form" class="enfa-form-row">
            <input class="enfa-field" name="title" placeholder="Başlık" required />
            <textarea class="enfa-field" name="description" rows="4" placeholder="Açıklama" required></textarea>
            <select class="enfa-field" name="urgency" required>
              <option value="Düşük">Düşük</option>
              <option value="Orta">Orta</option>
              <option value="Yüksek">Yüksek</option>
            </select>
            <input class="enfa-field" name="owner" placeholder="Paylaşan kişi" required />
            <div class="enfa-modal-actions">
              <button type="button" class="enfa-inline-btn" id="close-need-modal">Vazgeç</button>
              <button type="submit" class="cmn--btn"><span>İhtiyacı yayınla</span></button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function render() {
    syncSharedData();
    app.innerHTML = `
      <header class="header-section">
        <div class="container">
          <div class="header-wrapper">
            <a class="enfa-brand" href="#home">ENFA <span>Platform</span></a>
            <button class="common__icon mobile-toggle" id="mobile-toggle" aria-label="Menüyü aç">
              ${icon("stack")}
            </button>
            <nav class="enfa-nav ${state.mobileMenuOpen ? "is-open" : ""}" id="site-nav">
              <a href="#home">Ana Sayfa</a>
              <a href="#platform">Platform</a>
              <a href="#dashboard">Dashboard</a>
              <a href="#modules">Modüller</a>
              <a href="#architecture">Mimari</a>
              <a href="#roadmap">Yol Haritası</a>
            </nav>
            <div class="menu__components d-flex align-items-center">
              <div class="enfa-inline-group">
                <a href="/login/" class="enfa-inline-btn">Giriş Yap</a>
                <a href="/register/" class="cmn--btn"><span>Kayıt Ol</span></a>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section class="banner__section enfa-hero" id="home">
          <div class="container">
            <div class="row g-4 align-items-center">
              <div class="col-lg-7" data-reveal>
                <span class="common__sub">Okul İçi Dijital Ekosistem</span>
                <h1 class="enfa-title">
                  ENFA ile
                  <span class="accent">paylaş, üret, eşleş</span>
                </h1>
                <p class="enfa-lead">
                  ENFA Paylaşım ve İhtiyaç Platformu; ihtiyaçların, kaynakların, yeteneklerin ve projelerin tek merkezde
                  buluştuğu modern bir okul içi iş birliği sistemidir.
                </p>
                <div class="enfa-hero-actions">
                  <a class="cmn--btn" href="#dashboard"><span>Dashboard Yapısını Gör</span></a>
                  <a class="cmn--btn enfa-secondary-btn" href="#architecture"><span>Teknoloji Mimarisi</span></a>
                </div>
                <div class="enfa-chip-list">
                  ${data.goals
                    .map(
                      (goal) => `
                        <div class="enfa-chip">
                          <span class="enfa-chip-dot"></span>
                          <span>${goal}</span>
                        </div>
                      `,
                    )
                    .join("")}
                </div>
              </div>
              <div class="col-lg-5">
                <div class="enfa-hero-panel">
                  <div class="enfa-stat-grid" data-reveal>
                    ${data.stats
                      .map(
                        (item) => `
                          <div class="enfa-panel enfa-kpi">
                            <strong>${item.value}</strong>
                            <span>${item.label}</span>
                          </div>
                        `,
                      )
                      .join("")}
                  </div>
                  <div class="enfa-panel" data-reveal>
                    <h3>Merkezi sistem akışı</h3>
                    <div class="enfa-flow">
                      <div class="enfa-flow-step"><span>Frontend</span><small>HTML / CSS / JS</small><span class="enfa-flow-arrow">01</span></div>
                      <div class="enfa-flow-step"><span>Laravel API</span><small>Controller / Auth / CRUD</small><span class="enfa-flow-arrow">02</span></div>
                      <div class="enfa-flow-step"><span>MySQL</span><small>İlişkisel veri modeli</small><span class="enfa-flow-arrow">03</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="enfa-section" id="platform">
          <div class="container">
            <div class="project__head text-center">
              <span class="common__sub">Platform Özeti</span>
              <h2>Okul içi dayanışmayı ve üretkenliği artıran modüler yapı</h2>
            </div>
            <div class="enfa-feature-grid">
              ${data.modules
                .map(
                  (item) => `
                    <article class="enfa-card" data-reveal>
                      <div class="enfa-card-icon">${icon(item.key)}</div>
                      <h3>${item.title}</h3>
                      <p>${item.description}</p>
                    </article>
                  `,
                )
                .join("")}
            </div>
          </div>
        </section>

        <section class="enfa-section cmn__bg" id="auth">
          <div class="container">
            <div class="project__head text-center">
              <span class="common__sub">Authentication</span>
              <h2>Gerçek giriş, kayıt ve öğretmen onay akışı</h2>
            </div>
            <div class="enfa-auth-wrap">
              <article class="enfa-card" data-reveal>
                <h3>Giriş Yap</h3>
                <p>Öğrenci, öğretmen ve Super Admin girişi artık tek bir gerçek giriş sayfası üzerinden yapılıyor.</p>
                <div class="enfa-form-row">
                  <div class="enfa-auth-note">
                    <strong>Tek giriş alanı</strong>
                    <p>Süper Admin için ayrı bir buton yok. Yetkili giriş de aynı giriş sayfasından yapılıyor.</p>
                  </div>
                  <div class="enfa-auth-note">
                    <strong>Öğretmen onayı</strong>
                    <p>Öğretmen hesabı ancak Super Admin aynı kayıt kodunu onayladıktan sonra girişe açılır.</p>
                  </div>
                  <div class="enfa-inline-group">
                    <a class="cmn--btn" href="/login/"><span>Giriş sayfasına git</span></a>
                  </div>
                </div>
              </article>
              <article class="enfa-card" data-reveal>
                <h3>Kayıt Ol</h3>
                <p>Kayıt sayfası gerçek veritabanına yazıyor. Öğrenci hesabı aktif açılır, öğretmen hesabı ise kod ile beklemeye alınır.</p>
                <div class="enfa-form-row">
                  <div class="enfa-auth-note">
                    <strong>Öğrenci kuralı</strong>
                    <p>Öğrenci hesabı oluşturulduğu anda sisteme giriş yapabilir.</p>
                  </div>
                  <div class="enfa-auth-note">
                    <strong>Öğretmen kuralı</strong>
                    <p>Kayıtta verilen kod öğretmene ve Super Admin paneline aynı anda düşer. Onay sonrası giriş açılır.</p>
                  </div>
                  <div class="enfa-inline-group">
                    <a class="cmn--btn" href="/register/"><span>Kayıt sayfasına git</span></a>
                    <a class="enfa-inline-btn" href="/login/">Zaten hesabım var</a>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section class="enfa-section" id="dashboard">
          <div class="container">
            <div class="project__head text-center">
              <span class="common__sub">Dashboard Layout</span>
              <h2>Sidebar, topbar ve istatistik alanlarıyla merkezi kullanıcı deneyimi</h2>
            </div>
            <div class="enfa-toolbar">
              <button class="enfa-inline-btn" id="sidebar-preview-toggle">Mobil sidebar önizlemesi</button>
            </div>
            <div class="enfa-dashboard" data-reveal>
              <aside class="enfa-dashboard-sidebar ${state.dashboardSidebarOpen ? "is-open" : ""}">
                <h3>Menü</h3>
                <ul>
                  ${data.dashboardMenu
                    .map(
                      (item, index) => `
                        <li class="${index === 0 ? "is-active" : ""}">${item}</li>
                      `,
                    )
                    .join("")}
                </ul>
              </aside>
              <div class="enfa-dashboard-main">
                <div class="enfa-dashboard-topbar">
                  <div class="enfa-search">
                    <input placeholder="Arama kutusu, bildirimler ve profil menüsü..." />
                  </div>
                  <div class="enfa-top-actions">
                    <button class="enfa-circle-btn" aria-label="Bildirimler">${icon("polls")}</button>
                    <button class="enfa-circle-btn" aria-label="Profil">${icon("talents")}</button>
                  </div>
                </div>
                <div class="enfa-stat-grid">
                  ${dashboardStats()
                    .map(
                      (item) => `
                        <div class="enfa-panel enfa-kpi">
                          <strong>${item.value}</strong>
                          <span>${item.label}</span>
                        </div>
                      `,
                    )
                    .join("")}
                </div>
                <div class="enfa-subgrid mt-4">
                  <div class="enfa-panel">
                    <h3>Son eklenen ihtiyaçlar</h3>
                    <ul class="enfa-list">
                      ${data.needs
                        .slice(0, 3)
                        .map(
                          (item) => `
                            <li class="enfa-list-item">
                              <strong>${item.title}</strong>
                              <span>${item.status} · ${item.urgency}</span>
                            </li>
                          `,
                        )
                        .join("")}
                    </ul>
                  </div>
                  <div class="enfa-panel">
                    <h3>Son paylaşımlar</h3>
                    <ul class="enfa-list">
                      ${data.posts
                        .map(
                          (post) => `
                            <li class="enfa-list-item">
                              <strong>${post.author}</strong>
                              <span>${post.likes} beğeni · ${post.comments} yorum</span>
                            </li>
                          `,
                        )
                        .join("")}
                    </ul>
                  </div>
                  <div class="enfa-panel">
                    <h3>Aktif anketler</h3>
                    <ul class="enfa-list">
                      ${data.polls
                        .map(
                          (poll) => `
                            <li class="enfa-list-item">
                              <strong>${poll.question}</strong>
                              <span>${totalVotes(poll)} oy kullanıldı</span>
                            </li>
                          `,
                        )
                        .join("")}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="enfa-section blog__section" id="modules">
          <div class="container">
            <div class="project__head text-center">
              <span class="common__sub">Canlı Modül Önizlemesi</span>
              <h2>Fake veri ile çalışan etkileşimli ENFA içerikleri</h2>
            </div>
            <div class="enfa-tab-nav">
              ${[
                ["needs", "İhtiyaçlar"],
                ["resources", "Kaynaklar"],
                ["talents", "Yetenekler"],
                ["projects", "Projeler"],
                ["polls", "Anketler"],
                ["feed", "Fikir & Feed"],
              ]
                .map(
                  ([key, label]) => `
                    <button class="enfa-tab-btn ${state.activeTab === key ? "is-active" : ""}" data-tab="${key}">
                      ${label}
                    </button>
                  `,
                )
                .join("")}
            </div>
            ${activeTabContent()}
          </div>
        </section>

        <section class="enfa-section" id="architecture">
          <div class="container">
            <div class="project__head text-center">
              <span class="common__sub">Teknoloji ve Mimari</span>
              <h2>Modern frontend, Laravel backend ve ilişkisel veri modeli</h2>
            </div>
            <div class="enfa-info-grid">
              <article class="enfa-card" data-reveal>
                <div class="enfa-card-icon">${icon("stack")}</div>
                <h3>Frontend</h3>
                <ul class="enfa-simple-list">
                  <li>HTML5</li>
                  <li>CSS3 responsive yapı</li>
                  <li>Vanilla JavaScript</li>
                  <li>Mobile-first yaklaşım</li>
                </ul>
              </article>
              <article class="enfa-card" data-reveal>
                <div class="enfa-card-icon">${icon("projects")}</div>
                <h3>Backend</h3>
                <ul class="enfa-simple-list">
                  <li>PHP / Laravel</li>
                  <li>MVC mimarisi</li>
                  <li>RESTful API yapısı</li>
                  <li>Auth ve CRUD modülleri</li>
                </ul>
              </article>
              <article class="enfa-card" data-reveal>
                <div class="enfa-card-icon">${icon("resources")}</div>
                <h3>Veritabanı</h3>
                <ul class="enfa-simple-list">
                  <li>MySQL</li>
                  <li>İlişkisel veri modeli</li>
                  <li>Rol bazlı kullanıcı yapısı</li>
                  <li>Modül bazlı tablo tasarımı</li>
                </ul>
              </article>
            </div>

            <div class="project__head text-center mt-5">
              <span class="common__sub">Veritabanı Tasarımı</span>
              <h2>Platformun ilişkisel tablo yapısı</h2>
            </div>
            <div class="enfa-db-grid">
              ${data.tables
                .map(
                  (table) => `
                    <article class="enfa-card enfa-table-card" data-reveal>
                      <h3>${table.name}</h3>
                      <ul>
                        ${table.fields.map((field) => `<li>${field}</li>`).join("")}
                      </ul>
                    </article>
                  `,
                )
                .join("")}
            </div>
          </div>
        </section>

        <section class="enfa-section cmn__bg" id="roadmap">
          <div class="container">
            <div class="project__head text-center">
              <span class="common__sub">Planlama ve Güvenlik</span>
              <h2>Geliştirme aşamaları, güvenlik yaklaşımı ve gelecek vizyonu</h2>
            </div>
            <div class="enfa-steps-grid">
              ${data.phases
                .map(
                  (phase, index) => `
                    <article class="enfa-card enfa-step-card" data-reveal>
                      <strong>${index + 1}</strong>
                      <h3>${phase}</h3>
                    </article>
                  `,
                )
                .join("")}
            </div>
            <div class="enfa-columns mt-5">
              <article class="enfa-card" data-reveal>
                <h3>Güvenlik</h3>
                <ul class="enfa-simple-list">
                  ${data.security.map((item) => `<li>${item}</li>`).join("")}
                </ul>
              </article>
              <article class="enfa-card" data-reveal>
                <h3>Gelecek geliştirmeler</h3>
                <ul class="enfa-simple-list">
                  ${data.future.map((item) => `<li>${item}</li>`).join("")}
                </ul>
              </article>
              <article class="enfa-card" data-reveal>
                <h3>Hedef kullanıcılar</h3>
                <ul class="enfa-simple-list">
                  <li>Öğrenciler</li>
                  <li>Öğretmenler</li>
                  <li>Okul yönetimi</li>
                </ul>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer class="enfa-footer">
        <div class="container">
          <div class="enfa-footer-top">
            <div data-reveal>
              <div class="enfa-footer-title">ENFA</div>
              <p>
                Okul içi sosyal ağı güçlendiren, kaynakları optimize eden ve öğrencileri üretken hale getiren
                modern bir SaaS benzeri platform kurgusu.
              </p>
            </div>
            <div class="enfa-footer-links" data-reveal>
              <a class="enfa-footer-link" href="#platform"><span>Platform modülleri</span><span>01</span></a>
              <a class="enfa-footer-link" href="#dashboard"><span>Dashboard yapısı</span><span>02</span></a>
              <a class="enfa-footer-link" href="#architecture"><span>Teknoloji mimarisi</span><span>03</span></a>
              <a class="enfa-footer-link" href="#roadmap"><span>Yol haritası</span><span>04</span></a>
            </div>
          </div>
          <div class="copyright">
            <p>ENFA Paylaşım ve İhtiyaç Platformu · Okul içi iş birliği için dijital merkez</p>
            <ul class="terms list-unstyled mb-0">
              <li><a href="#auth">Authentication</a></li>
              <li><a href="#modules">Modüller</a></li>
              <li><a href="#architecture">Veritabanı</a></li>
            </ul>
            <a class="toparrow" href="#home" aria-label="Yukarı dön">↑</a>
          </div>
        </div>
      </footer>

      ${renderModal()}
    `;

    bindEvents();
    setupReveal();
  }

  function bindEvents() {
    const storeApi = window.ENFAStore;
    const mobileToggle = document.getElementById("mobile-toggle");
    if (mobileToggle) {
      mobileToggle.addEventListener("click", function () {
        state.mobileMenuOpen = !state.mobileMenuOpen;
        render();
      });
    }

    document.querySelectorAll("[data-tab]").forEach((button) => {
      button.addEventListener("click", function () {
        state.activeTab = button.getAttribute("data-tab");
        render();
      });
    });

    const filter = document.getElementById("needs-filter");
    if (filter) {
      filter.addEventListener("change", function (event) {
        state.needsFilter = event.target.value;
        render();
      });
    }
    const openNeedModal = document.getElementById("open-need-modal");
    if (openNeedModal) {
      openNeedModal.addEventListener("click", function () {
        state.modalOpen = true;
        render();
      });
    }

    const closeNeedModal = document.getElementById("close-need-modal");
    if (closeNeedModal) {
      closeNeedModal.addEventListener("click", function () {
        state.modalOpen = false;
        render();
      });
    }

    const modal = document.getElementById("need-modal");
    if (modal) {
      modal.addEventListener("click", function (event) {
        if (event.target === modal) {
          state.modalOpen = false;
          render();
        }
      });
    }

    const needForm = document.getElementById("need-form");
    if (needForm) {
      needForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const formData = new FormData(needForm);
        if (storeApi) {
          storeApi.addNeed({
            title: formData.get("title"),
            description: formData.get("description"),
            urgency: formData.get("urgency"),
            owner: formData.get("owner"),
          });
        }
        syncSharedData();
        state.modalOpen = false;
        state.activeTab = "needs";
        state.needsFilter = "all";
        render();
      });
    }

    document.querySelectorAll('[data-action="toggle-status"]').forEach((button) => {
      button.addEventListener("click", function () {
        const id = Number(button.getAttribute("data-id"));
        const item = data.needs.find((need) => need.id === id);
        if (item) {
          const nextStatus = item.status === "Bekliyor" ? "Çözüldü" : "Bekliyor";
          if (storeApi) {
            storeApi.updateNeedStatus(id, nextStatus);
            syncSharedData();
          } else {
            item.status = nextStatus;
          }
          render();
        }
      });
    });

    document.querySelectorAll('[data-action="vote"]').forEach((button) => {
      button.addEventListener("click", function () {
        const pollId = Number(button.getAttribute("data-poll-id"));
        const optionId = Number(button.getAttribute("data-option-id"));
        const poll = data.polls.find((item) => item.id === pollId);
        if (!poll) return;
        const option = poll.options.find((item) => item.id === optionId);
        if (!option) return;
        option.votes += 1;
        render();
      });
    });

    document.querySelectorAll('[data-action="like"]').forEach((button) => {
      button.addEventListener("click", function () {
        const postId = Number(button.getAttribute("data-post-id"));
        const post = data.posts.find((item) => item.id === postId);
        if (post) {
          if (storeApi) {
            storeApi.likePost(postId);
            syncSharedData();
          } else {
            post.likes += 1;
          }
          render();
        }
      });
    });

    document.querySelectorAll("[data-register-role]").forEach((button) => {
      button.addEventListener("click", function () {
        state.registerRole = button.getAttribute("data-register-role");
        render();
      });
    });

    document.querySelectorAll("#register-form input").forEach((input) => {
      input.addEventListener("input", function () {
        state.registerDraft[input.name] = input.value;
      });
    });

    const registerForm = document.getElementById("register-form");
    if (registerForm) {
      registerForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const formData = new FormData(registerForm);
        if (!storeApi) return;
        const store = storeApi.registerUser({
          name: formData.get("name"),
          email: formData.get("email"),
          role: state.registerRole,
        });
        const createdUser = store.users[0];
        syncSharedData();
        state.registerMessage =
          createdUser.role === "teacher"
            ? {
                tone: "warn",
                title: "Öğretmen kaydı onaya gönderildi",
                body:
                  createdUser.registrationNo +
                  " numarası üretildi. Bu kayıt şimdi super admin panelindeki öğretmen onay kuyruğunda görünüyor.",
              }
            : {
                tone: "success",
                title: "Öğrenci hesabı aktif edildi",
                body: createdUser.name + " artık sistemi hemen kullanabilir.",
              };
        state.registerDraft = {
          name: "",
          email: "",
          password: "",
        };
        state.loginMessage = null;
        registerForm.reset();
        render();
      });
    }

    document.querySelectorAll("#login-form input").forEach((input) => {
      input.addEventListener("input", function () {
        state.loginDraft[input.name] = input.value;
      });
    });

    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const formData = new FormData(loginForm);
        const email = String(formData.get("email") || "").toLowerCase();
        const user = data.registeredUsers.find(function (item) {
          return item.email.toLowerCase() === email;
        });
        if (!user) {
          state.loginMessage = {
            tone: "info",
            title: "Kullanıcı bulunamadı",
            body: "Önce kayıt ol formundan öğrenci veya öğretmen hesabı oluşturabilirsin.",
          };
          render();
          return;
        }

        if (user.role === "teacher" && user.status === "pending") {
          state.loginMessage = {
            tone: "warn",
            title: "Öğretmen hesabı onay bekliyor",
            body:
              user.registrationNo +
              " numaralı başvuru henüz super admin tarafından onaylanmadı. Onay sonrası giriş yapılabilecek.",
          };
        } else if (user.role === "teacher" && user.status === "rejected") {
          state.loginMessage = {
            tone: "warn",
            title: "Öğretmen kaydı reddedildi",
            body: "Başvurun admin panelinde reddedildi. Yeni bir kayıt oluşturman gerekiyor.",
          };
        } else {
          state.loginMessage = {
            tone: "success",
            title: "Giriş izni hazır",
            body:
              user.name +
              (user.role === "student"
                ? " öğrenci hesabıyla sisteme doğrudan erişebilir."
                : " öğretmen hesabı onaylandığı için sisteme giriş yapabilir."),
          };
        }

        state.registerMessage = null;
        state.loginDraft = {
          email: String(formData.get("email") || ""),
          password: String(formData.get("password") || ""),
        };
        render();
      });
    }

    document.querySelectorAll("[data-contact]").forEach((button) => {
      button.addEventListener("click", function () {
        const user = button.getAttribute("data-contact");
        window.alert(user + " için demo iletişim penceresi açılabilir.");
      });
    });

    const sidebarToggle = document.getElementById("sidebar-preview-toggle");
    if (sidebarToggle) {
      sidebarToggle.addEventListener("click", function () {
        state.dashboardSidebarOpen = !state.dashboardSidebarOpen;
        render();
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", function () {
        state.mobileMenuOpen = false;
      });
    });
  }

  function setupReveal() {
    const items = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );

    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  render();
})();

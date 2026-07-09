// Nobel Eğitim Kurumları - Yönetici (Admin) Kontrol Paneli Modülü
const AdminPanelPage = {
    activeTab: 'announcements', // Varsayılan sekme duyurular
    currentUser: null,

    render(containerId, currentUser, onLogout) {
        this.currentUser = currentUser;
        const container = document.getElementById(containerId);
        if (!container) return;

        // Dashboard şablonunu oluştur
        container.innerHTML = `
            <div class="dashboard-layout">
                <!-- Sol Sidebar -->
                <div class="sidebar">
                    <div class="sidebar-brand">
                        <svg viewBox="0 0 100 100" class="nobel-svg-logo" style="width: 40px; height: 40px;">
                            <circle cx="50" cy="50" r="45" fill="none" stroke="#0A8096" stroke-width="4"/>
                            <path d="M50 20 L25 55 L35 55 L35 75 L65 75 L65 55 L75 55 Z" fill="#0A8096" stroke="#00ADB5" stroke-width="2"/>
                            <text x="50" y="47" font-family="'Outfit', sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF" text-anchor="middle">N</text>
                        </svg>
                        <h3 style="font-size: 1.1rem; color: #FFF;">NOBEL PANEL</h3>
                    </div>
                    <div class="sidebar-user">
                        <div class="user-avatar">YN</div>
                        <div class="user-info">
                            <div class="user-name">${currentUser.name}</div>
                            <div class="user-role">Sistem Yöneticisi</div>
                        </div>
                    </div>
                    <ul class="sidebar-menu">
                        <li class="menu-item">
                            <a id="link-announcements" class="menu-link ${this.activeTab === 'announcements' ? 'active' : ''}">
                                <i class="fa-solid fa-bullhorn"></i> <span>Duyurular</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-teachers" class="menu-link ${this.activeTab === 'teachers' ? 'active' : ''}">
                                <i class="fa-solid fa-chalkboard-user"></i> <span>Öğretmenler</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-students" class="menu-link ${this.activeTab === 'students' ? 'active' : ''}">
                                <i class="fa-solid fa-graduation-cap"></i> <span>Öğrenciler</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-classes" class="menu-link ${this.activeTab === 'classes' ? 'active' : ''}">
                                <i class="fa-solid fa-school"></i> <span>Sınıf Yönetimi</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-exams" class="menu-link ${this.activeTab === 'exams' ? 'active' : ''}">
                                <i class="fa-solid fa-file-signature"></i> <span>Sınavlar / Denemeler</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-search" class="menu-link ${this.activeTab === 'search' ? 'active' : ''}">
                                <i class="fa-solid fa-magnifying-glass"></i> <span>Öğrenci Arama</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-messages" class="menu-link ${this.activeTab === 'messages' ? 'active' : ''}">
                                <i class="fa-solid fa-comments"></i> <span>Sohbetler</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-analysis" class="menu-link ${this.activeTab === 'analysis' ? 'active' : ''}">
                                <i class="fa-solid fa-chart-line"></i> <span>Genel Analiz</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-password" class="menu-link ${this.activeTab === 'password' ? 'active' : ''}">
                                <i class="fa-solid fa-key"></i> <span>Şifre Değiştir</span>
                            </a>
                        </li>
                    </ul>
                    <div class="sidebar-footer">
                        <button id="btn-logout" class="logout-btn">
                            <i class="fa-solid fa-right-from-bracket"></i> <span>Çıkış Yap</span>
                        </button>
                    </div>
                </div>

                <!-- Sağ İçerik Alanı -->
                <div class="main-content">
                    <div class="content-header">
                        <div class="content-title">
                            <h1 id="panel-title">Yönetim Paneli</h1>
                            <p id="panel-subtitle">Nobel Eğitim Kurumları YKS Yönetim Portalı</p>
                        </div>
                        <div style="font-size: 0.85rem; color: var(--text-muted);">
                            <i class="fa-regular fa-calendar-check"></i> <span id="current-date-display">8 Temmuz 2026</span>
                        </div>
                    </div>
                    
                    <!-- Dinamik Değişecek Alan -->
                    <div id="admin-dynamic-content"></div>
                </div>
            </div>
        `;

        // Tarihi Güncelle
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById("current-date-display").innerText = new Date().toLocaleDateString('tr-TR', options);

        this.setupNavigation(onLogout);
        this.loadActiveTab();
    },

    setupNavigation(onLogout) {
        const links = {
            announcements: document.getElementById("link-announcements"),
            teachers: document.getElementById("link-teachers"),
            students: document.getElementById("link-students"),
            classes: document.getElementById("link-classes"),
            exams: document.getElementById("link-exams"),
            search: document.getElementById("link-search"),
            messages: document.getElementById("link-messages"),
            analysis: document.getElementById("link-analysis"),
            password: document.getElementById("link-password")
        };

        const deactivateAll = () => {
            Object.values(links).forEach(l => {
                if (l) l.classList.remove("active");
            });
        };

        Object.keys(links).forEach(key => {
            if (links[key]) {
                links[key].addEventListener("click", () => {
                    deactivateAll();
                    links[key].classList.add("active");
                    this.activeTab = key;
                    this.loadActiveTab();
                });
            }
        });

        document.getElementById("btn-logout").addEventListener("click", () => {
            if (confirm("Çıkış yapmak istediğinize emin misiniz?")) {
                onLogout();
            }
        });
    },

    async loadActiveTab() {
        // Chat poller'ını temizle
        if (typeof ChatAreaComponent !== 'undefined') {
            ChatAreaComponent.destroy();
        }

        const dynamicContent = document.getElementById("admin-dynamic-content");
        const title = document.getElementById("panel-title");
        const subtitle = document.getElementById("panel-subtitle");
        
        dynamicContent.innerHTML = `<div class="spinner" style="margin: 3rem auto;"></div>`;

        // Her sekmede verileri baştan çekerek güncelliği koruyoruz (Caching kullanarak)
        const allUsers = await dbService.getUsers();
        const allClasses = await dbService.getClasses();
        const allExams = await dbService.getExams();
        const allResults = await dbService.getExamResults();
        const studyLogs = await dbService.getStudyLogs();

        switch (this.activeTab) {
            case 'announcements':
                title.innerText = "Kurumsal Duyurular";
                subtitle.innerText = "Nobel Eğitim Kurumları duyuru oluşturma ve yönetme paneli";
                this.renderAnnouncementsTab(dynamicContent);
                break;
            case 'teachers':
                title.innerText = "Öğretmen Yönetimi";
                subtitle.innerText = "Sistemdeki öğretmen hesaplarını ekleyin veya silin";
                this.renderTeachersTab(dynamicContent, allUsers);
                break;
            case 'students':
                title.innerText = "Öğrenci Yönetimi";
                subtitle.innerText = "Sistemdeki öğrenci hesaplarını ekleyin veya silin";
                this.renderStudentsTab(dynamicContent, allUsers);
                break;
            case 'classes':
                title.innerText = "Sınıf & Ders Programı Yönetimi";
                subtitle.innerText = "Yeni sınıf oluşturun, öğretmen/öğrenci atayın ve haftalık program hazırlayın";
                this.renderClassesTab(dynamicContent, allUsers, allClasses);
                break;
            case 'exams':
                title.innerText = "Sınav / Deneme Yönetimi";
                subtitle.innerText = "YKS Deneme sınavları tanımlayın ve öğrencilerin net sıralamalarını görün";
                this.renderExamsTab(dynamicContent, allExams, allResults, allUsers, allClasses);
                break;
            case 'search':
                title.innerText = "Öğrenci Arama ve Detaylı Takip";
                subtitle.innerText = "Öğrenci ismine göre arama yapın; ders takibi, deneme ve ödev verilerini inceleyin";
                this.renderSearchTab(dynamicContent, allUsers, allClasses, allExams, allResults, studyLogs);
                break;
            case 'messages':
                title.innerText = "Sohbet Odaları";
                subtitle.innerText = "Öğretmenler ve öğrenciler ile anlık mesajlaşın";
                ChatAreaComponent.render("admin-dynamic-content", this.currentUser, allUsers);
                break;
            case 'analysis':
                title.innerText = "Genel Başarı Analizi";
                subtitle.innerText = "Tüm öğrencilerin ders bazında TYT ve AYT net ortalamalarını inceleyin";
                this.renderAnalysisTab(dynamicContent, allUsers, allClasses, allResults);
                break;
            case 'password':
                title.innerText = "Şifre Güncelleme";
                subtitle.innerText = "Sistem giriş şifrenizi güncelleyin";
                this.renderPasswordTab(dynamicContent);
                break;
        }
    },

    // ============================================
    // 1. DUYURULAR SEKMESİ
    // ============================================
    async renderAnnouncementsTab(container) {
        const announcements = await dbService.getAnnouncements();

        container.innerHTML = `
            <div class="card" style="margin-bottom: 2rem;">
                <h4><i class="fa-solid fa-bullhorn" style="color: var(--primary-glow);"></i> Yeni Duyuru Yayınla</h4>
                <form id="form-add-announcement" style="margin-top: 1rem;">
                    <div class="form-group" style="margin-bottom: 1.2rem;">
                        <label class="input-label">Duyuru Konusu (Başlık)</label>
                        <input type="text" id="ann-title" class="form-input" style="padding-left:1rem;" placeholder="Örn: 1. Deneme Sınavı Tarihleri Açıklandı!" required>
                    </div>
                    <div class="form-group" style="margin-bottom: 1.2rem;">
                        <label class="input-label">Duyuru Açıklaması</label>
                        <textarea id="ann-content" rows="4" class="form-textarea" placeholder="Duyuru içeriğini detaylıca yazın..." required></textarea>
                    </div>
                    
                    <div class="form-grid" style="grid-template-columns: 1fr 1fr;">
                        <div class="form-group">
                            <label class="input-label">Medya / Belge Ekle (İsteğe Bağlı)</label>
                            <input type="file" id="ann-file-input" class="form-input" style="padding: 0.7rem;" accept="image/*,video/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document">
                        </div>
                        <div class="form-group">
                            <label class="input-label">Yükleme Türü</label>
                            <select id="ann-file-type" class="form-select">
                                <option value="image">Fotoğraf (Görsel)</option>
                                <option value="video">Video (MP4/WEBM)</option>
                                <option value="document">Belge (PDF/Word)</option>
                            </select>
                        </div>
                    </div>
                    
                    <button type="submit" class="btn-primary" style="width: auto; padding: 0.8rem 2.5rem; margin-top: 0.5rem;">
                        <i class="fa-solid fa-paper-plane"></i> Yayınla
                    </button>
                </form>
            </div>

            <div class="card">
                <h4 style="margin-bottom: 1.5rem;"><i class="fa-solid fa-clock-rotate-left"></i> Geçmiş Duyurular</h4>
                <div id="ann-list-wrapper"></div>
            </div>
        `;

        // Geçmiş Duyuruları Listele
        const reloadList = async () => {
            const list = await dbService.getAnnouncements();
            AnnouncementCardComponent.renderList("ann-list-wrapper", list, true, async (id) => {
                await dbService.deleteAnnouncement(id);
                reloadList();
            });
        };
        reloadList();

        // Form Submit
        const form = document.getElementById("form-add-announcement");
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const btn = form.querySelector("button[type='submit']");
            btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Yayınlanıyor...`;
            btn.disabled = true;

            const title = document.getElementById("ann-title").value.trim();
            const content = document.getElementById("ann-content").value.trim();
            const fileInput = document.getElementById("ann-file-input");
            const fileType = document.getElementById("ann-file-type").value;

            let fileObj = null;
            if (fileInput.files.length > 0) {
                const file = fileInput.files[0];
                
                // Çevrimdışı modda görsel Base64 simülasyonu
                let mockUrl = "";
                if (file.type.startsWith("image/")) {
                    mockUrl = await this.fileToBase64(file);
                } else if (file.type.startsWith("video/")) {
                    mockUrl = "https://www.w3.org/2010/05/video/media_files/trailer.mp4"; // varsayılan demo video
                } else {
                    mockUrl = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"; // varsayılan demo pdf
                }

                fileObj = {
                    name: file.name,
                    type: fileType,
                    file: file,
                    mockUrl: mockUrl
                };
            }

            await dbService.addAnnouncement(title, content, fileObj);
            
            // Sıfırla ve yeniden listele
            form.reset();
            btn.innerHTML = `<i class="fa-solid fa-paper-plane"></i> Yayınla`;
            btn.disabled = false;
            reloadList();
        });
    },

    fileToBase64(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => resolve("");
        });
    },

    // ============================================
    // 2. ÖĞRETMENLER SEKMESİ
    // ============================================
    renderTeachersTab(container, allUsers) {
        const teachers = allUsers.filter(u => u.role === 'teacher');

        container.innerHTML = `
            <div class="card" style="margin-bottom: 2rem;">
                <h4><i class="fa-solid fa-user-plus" style="color: var(--primary-glow);"></i> Yeni Öğretmen Hesabı Tanımla</h4>
                <form id="form-add-teacher" style="margin-top: 1rem;">
                    <div class="form-grid" style="grid-template-columns: repeat(2, 1fr);">
                        <div class="form-group">
                            <label class="input-label">Öğretmen Adı Soyadı</label>
                            <input type="text" id="teach-name" class="form-input" style="padding-left:1rem;" placeholder="Örn: Hakan Yılmaz" required>
                        </div>
                        <div class="form-group">
                            <label class="input-label">11 Haneli Kimlik ID</label>
                            <input type="text" id="teach-id" class="form-input" style="padding-left:1rem;" placeholder="Giriş kimlik numarası" maxlength="11" minlength="11" required pattern="[0-9]{11}">
                        </div>
                        <div class="form-group">
                            <label class="input-label">Şifre (İlk Giriş İçin)</label>
                            <input type="password" id="teach-password" class="form-input" style="padding-left:1rem;" placeholder="Geçici Şifre" required>
                        </div>
                        <div class="form-group">
                            <label class="input-label">Branş / Alanı</label>
                            <select id="teach-branch" class="form-select">
                                <option value="Matematik">Matematik</option>
                                <option value="Türkçe">Türkçe</option>
                                <option value="Fizik">Fizik</option>
                                <option value="Kimya">Kimya</option>
                                <option value="Biyoloji">Biyoloji</option>
                                <option value="Tarih">Tarih</option>
                                <option value="Coğrafya">Coğrafya</option>
                                <option value="Felsefe">Felsefe</option>
                                <option value="Din Kültürü">Din Kültürü ve Ahlak Bilgisi</option>
                                <option value="Edebiyat">Türk Dili ve Edebiyatı</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" class="btn-primary" style="width: auto; padding: 0.8rem 2rem; margin-top: 0.5rem;">
                        <i class="fa-solid fa-check"></i> Öğretmeni Kaydet
                    </button>
                </form>
            </div>

            <div class="card">
                <h4><i class="fa-solid fa-list"></i> Kayıtlı Öğretmen Listesi (${teachers.length})</h4>
                <div class="table-responsive">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Ad Soyad</th>
                                <th>11 Haneli ID (Kullanıcı Adı)</th>
                                <th>Branş</th>
                                <th style="text-align: right;">İşlemler</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${teachers.map(t => `
                                <tr>
                                    <td><strong>${t.name}</strong></td>
                                    <td><code>${t.id}</code></td>
                                    <td><span class="study-log-tag">${t.branch}</span></td>
                                    <td style="text-align: right;">
                                        <button class="btn-secondary btn-delete-teacher" data-id="${t.id}" style="color: var(--error); border-color: rgba(239, 68, 68, 0.2); padding: 0.4rem 0.8rem;">
                                            <i class="fa-solid fa-trash-can"></i> Sil
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                            ${teachers.length === 0 ? `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Sistemde kayıtlı öğretmen bulunmuyor.</td></tr>` : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        // Form Submit
        const form = document.getElementById("form-add-teacher");
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const name = document.getElementById("teach-name").value.trim();
            const id = document.getElementById("teach-id").value.trim();
            const password = document.getElementById("teach-password").value;
            const branch = document.getElementById("teach-branch").value;

            const res = await dbService.addUser({ id, name, role: 'teacher', password, branch, classIds: [] });
            if (res.success) {
                alert("Öğretmen hesabı başarıyla oluşturuldu.");
                this.loadActiveTab();
            } else {
                alert(res.message);
            }
        });

        // Silme Butonları
        container.querySelectorAll(".btn-delete-teacher").forEach(btn => {
            btn.addEventListener("click", async () => {
                const id = btn.getAttribute("data-id");
                if (confirm("Bu öğretmen hesabını ve tüm ilişkili verilerini silmek istediğinize emin misiniz? (Silme zincirleme [cascade] gerçekleşir!)")) {
                    await dbService.deleteUser(id);
                    this.loadActiveTab();
                }
            });
        });
    },

    // ============================================
    // 3. ÖĞRENCİLER SEKMESİ
    // ============================================
    renderStudentsTab(container, allUsers) {
        const students = allUsers.filter(u => u.role === 'student');

        container.innerHTML = `
            <div class="card" style="margin-bottom: 2rem;">
                <h4><i class="fa-solid fa-user-plus" style="color: var(--primary-glow);"></i> Yeni Öğrenci Hesabı Tanımla</h4>
                <form id="form-add-student" style="margin-top: 1rem;">
                    <div class="form-grid" style="grid-template-columns: repeat(3, 1fr);">
                        <div class="form-group" style="grid-column: span 2;">
                            <label class="input-label">Öğrenci Adı Soyadı</label>
                            <input type="text" id="stud-name" class="form-input" style="padding-left:1rem;" placeholder="Örn: Murat Can" required>
                        </div>
                        <div class="form-group">
                            <label class="input-label">11 Haneli Kimlik ID</label>
                            <input type="text" id="stud-id" class="form-input" style="padding-left:1rem;" placeholder="Giriş kimlik numarası" maxlength="11" minlength="11" required pattern="[0-9]{11}">
                        </div>
                        <div class="form-group" style="grid-column: span 3;">
                            <label class="input-label">Şifre (İlk Giriş İçin)</label>
                            <input type="password" id="stud-password" class="form-input" style="padding-left:1rem;" placeholder="Geçici Şifre" required>
                        </div>
                    </div>
                    <button type="submit" class="btn-primary" style="width: auto; padding: 0.8rem 2rem; margin-top: 0.5rem;">
                        <i class="fa-solid fa-check"></i> Öğrenciyi Kaydet
                    </button>
                </form>
            </div>

            <div class="card">
                <h4><i class="fa-solid fa-list"></i> Kayıtlı Öğrenci Listesi (${students.length})</h4>
                <div class="table-responsive">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Ad Soyad</th>
                                <th>11 Haneli ID (Kullanıcı Adı)</th>
                                <th style="text-align: right;">İşlemler</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${students.map(s => `
                                <tr>
                                    <td><strong>${s.name}</strong></td>
                                    <td><code>${s.id}</code></td>
                                    <td style="text-align: right;">
                                        <button class="btn-secondary btn-delete-student" data-id="${s.id}" style="color: var(--error); border-color: rgba(239, 68, 68, 0.2); padding: 0.4rem 0.8rem;">
                                            <i class="fa-solid fa-trash-can"></i> Sil
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                            ${students.length === 0 ? `<tr><td colspan="3" style="text-align:center; color:var(--text-muted);">Sistemde kayıtlı öğrenci bulunmuyor.</td></tr>` : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        // Form Submit
        const form = document.getElementById("form-add-student");
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const name = document.getElementById("stud-name").value.trim();
            const id = document.getElementById("stud-id").value.trim();
            const password = document.getElementById("stud-password").value;

            const res = await dbService.addUser({ id, name, role: 'student', password, classIds: [], target_tyt: 0, target_say: 0, target_ea: 0, target_soz: 0 });
            if (res.success) {
                alert("Öğrenci hesabı başarıyla oluşturuldu.");
                this.loadActiveTab();
            } else {
                alert(res.message);
            }
        });

        // Silme
        container.querySelectorAll(".btn-delete-student").forEach(btn => {
            btn.addEventListener("click", async () => {
                const id = btn.getAttribute("data-id");
                if (confirm("Bu öğrenciyi ve sınav netleri, çalışma günlüğü, hedefleri dahil tüm geçmişini silmek istediğinize emin misiniz? (Geri alınamaz! Silme zincirleme gerçekleşir.)")) {
                    await dbService.deleteUser(id);
                    this.loadActiveTab();
                }
            });
        });
    },

    // ============================================
    // 4. SINIF YÖNETİMİ & DERS PROGRAMI
    // ============================================
    async renderClassesTab(container, allUsers, allClasses) {
        const teachers = allUsers.filter(u => u.role === 'teacher');
        const students = allUsers.filter(u => u.role === 'student');
        const schedules = await dbService.getSchedules();

        container.innerHTML = `
            <div class="card-grid">
                <!-- Sol: Yeni Sınıf Aç -->
                <div class="card">
                    <h4><i class="fa-solid fa-circle-plus" style="color: var(--primary-glow);"></i> Yeni Sınıf Oluştur</h4>
                    <form id="form-add-class" style="margin-top: 1rem;">
                        <div class="form-group">
                            <label class="input-label">Sınıf Adı</label>
                            <input type="text" id="class-name-input" class="form-input" style="padding-left: 1rem;" placeholder="Örn: 12-Sayısal-B" required>
                        </div>
                        <button type="submit" class="btn-primary" style="margin-top: 0.5rem;">Sınıf Ekle</button>
                    </form>
                </div>

                <!-- Sağ: Sınıf Listesi ve Silme -->
                <div class="card" style="grid-column: span 2;">
                    <h4><i class="fa-solid fa-table-list"></i> Mevcut Sınıflar (${allClasses.length})</h4>
                    <div class="table-responsive" style="margin-top: 1rem;">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Sınıf Adı</th>
                                    <th style="text-align: center;">Öğretmenler</th>
                                    <th style="text-align: center;">Öğrenciler</th>
                                    <th style="text-align: right;">İşlem</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${allClasses.map(c => `
                                    <tr>
                                        <td><strong>${c.name}</strong></td>
                                        <td style="text-align: center;"><span class="study-log-tag">${c.teacherIds.length} Öğretmen</span></td>
                                        <td style="text-align: center;"><span class="study-log-tag" style="background: rgba(0, 173, 181, 0.15); color: var(--primary-glow);">${c.studentIds.length} Öğrenci</span></td>
                                        <td style="text-align: right;">
                                            <button class="btn-secondary btn-delete-class" data-id="${c.id}" style="color: var(--error); border-color: rgba(239, 68, 68, 0.2); padding: 0.3rem 0.6rem;">
                                                <i class="fa-solid fa-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                `).join('')}
                                ${allClasses.length === 0 ? `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Henüz sınıf oluşturulmamış.</td></tr>` : ''}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Detaylı Sınıf Eşleştirme ve Ders Programı Atama Paneli -->
            ${allClasses.length > 0 ? `
                <div class="card">
                    <h4><i class="fa-solid fa-sliders" style="color: var(--primary-glow);"></i> Sınıf Üye & Program Düzenleme Paneli</h4>
                    
                    <div class="form-grid" style="grid-template-columns: 1fr; margin-top: 1rem;">
                        <div class="form-group">
                            <label class="input-label">Düzenlenecek Sınıfı Seçin</label>
                            <select id="select-class-to-manage" class="form-select">
                                <option value="">-- Sınıf Seçin --</option>
                                ${allClasses.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                            </select>
                        </div>
                    </div>

                    <div id="class-management-details-area" style="display: none; margin-top: 1.5rem;">
                        <div class="card-grid" style="grid-template-columns: 1fr 1fr;">
                            <!-- Öğretmen Atama -->
                            <div class="card" style="background: rgba(0,0,0,0.15);">
                                <h5>Sınıf Öğretmenleri</h5>
                                <p style="font-size:0.75rem; color:var(--text-muted); margin-bottom: 0.8rem;">Bu sınıfa dersi olan öğretmenleri işaretleyin.</p>
                                <div class="table-responsive" style="max-height: 200px; padding: 0.5rem; background: rgba(0,0,0,0.2);">
                                    <ul style="list-style:none;" id="class-teachers-checklist"></ul>
                                </div>
                            </div>

                            <!-- Öğrenci Atama -->
                            <div class="card" style="background: rgba(0,0,0,0.15);">
                                <h5>Sınıf Öğrencileri</h5>
                                <p style="font-size:0.75rem; color:var(--text-muted); margin-bottom: 0.8rem;">Bu sınıfta eğitim görecek öğrencileri işaretleyin.</p>
                                <div class="table-responsive" style="max-height: 200px; padding: 0.5rem; background: rgba(0,0,0,0.2);">
                                    <ul style="list-style:none;" id="class-students-checklist"></ul>
                                </div>
                            </div>
                        </div>

                        <div style="display:flex; justify-content: flex-end; gap:1rem; margin-top: 1.5rem; border-bottom: 1px solid var(--border); padding-bottom: 1.5rem;">
                            <button id="btn-save-class-members" class="btn-primary" style="width: auto; padding: 0.6rem 2rem;"><i class="fa-solid fa-save"></i> Üye İlişkilerini Kaydet</button>
                        </div>

                        <!-- Ders Programı Grid Ekleme -->
                        <div id="class-schedule-calendar-container" style="margin-top: 2rem;"></div>
                    </div>
                </div>
            ` : ''}
        `;

        // Yeni Sınıf Ekle
        const addClassForm = document.getElementById("form-add-class");
        if (addClassForm) {
            addClassForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const name = document.getElementById("class-name-input").value.trim();
                await dbService.addClass(name);
                alert("Sınıf başarıyla oluşturuldu.");
                this.loadActiveTab();
            });
        }

        // Sınıf Sil
        container.querySelectorAll(".btn-delete-class").forEach(btn => {
            btn.addEventListener("click", async () => {
                const id = btn.getAttribute("data-id");
                if (confirm("Bu sınıfı silmek istediğinize emin misiniz? Sınıfa atanmış ders programı da silinecektir. (Öğretmen ve öğrenciler sistemden silinmez)")) {
                    await dbService.deleteClass(id);
                    this.loadActiveTab();
                }
            });
        });

        // Sınıf Detayları ve Üye Atama Yönetimi
        const selectClass = document.getElementById("select-class-to-manage");
        const detailsArea = document.getElementById("class-management-details-area");
        
        if (selectClass) {
            selectClass.addEventListener("change", (e) => {
                const classId = e.target.value;
                if (!classId) {
                    detailsArea.style.display = "none";
                    return;
                }
                
                detailsArea.style.display = "block";
                const selectedClassObj = allClasses.find(c => c.id === classId);

                // Öğretmen Listesi
                const teachList = document.getElementById("class-teachers-checklist");
                teachList.innerHTML = teachers.map(t => {
                    const checked = selectedClassObj.teacherIds.includes(t.id) ? 'checked' : '';
                    return `
                        <li style="padding: 0.3rem 0; display:flex; align-items:center; gap: 0.5rem;">
                            <input type="checkbox" value="${t.id}" class="class-teacher-cb" ${checked} style="width:16px; height:16px;">
                            <span style="font-size:0.85rem;"><strong>${t.name}</strong> (${t.branch})</span>
                        </li>
                    `;
                }).join('');

                // Öğrenci Listesi
                const studList = document.getElementById("class-students-checklist");
                studList.innerHTML = students.map(s => {
                    const checked = selectedClassObj.studentIds.includes(s.id) ? 'checked' : '';
                    return `
                        <li style="padding: 0.3rem 0; display:flex; align-items:center; gap: 0.5rem;">
                            <input type="checkbox" value="${s.id}" class="class-student-cb" ${checked} style="width:16px; height:16px;">
                            <span style="font-size:0.85rem;"><strong>${s.name}</strong> (ID: ${s.id})</span>
                        </li>
                    `;
                }).join('');

                // Ders Programını Çiz
                const schedule = schedules.find(s => s.assignee_id === classId);
                CalendarGridComponent.render(
                    "class-schedule-calendar-container",
                    schedule,
                    true, // Düzenleme butonunu göster
                    async (type, id, newProgram) => {
                        // Ders programı kaydetme fonksiyonu
                        await dbService.saveSchedule(type, id, newProgram);
                        alert("Sınıf ders programı başarıyla kaydedildi.");
                        this.loadActiveTab();
                    },
                    classId,
                    "class"
                );
            });
        }

        // Üyeleri Sınıfa Kaydet
        const btnSaveMembers = document.getElementById("btn-save-class-members");
        if (btnSaveMembers) {
            btnSaveMembers.addEventListener("click", async () => {
                const classId = selectClass.value;
                if (!classId) return;

                const selectedTeachers = Array.from(document.querySelectorAll(".class-teacher-cb:checked")).map(cb => cb.value);
                const selectedStudents = Array.from(document.querySelectorAll(".class-student-cb:checked")).map(cb => cb.value);

                // Veritabanına kaydet
                await dbService.assignToClass(classId, selectedTeachers, 'teacher');
                await dbService.assignToClass(classId, selectedStudents, 'student');

                alert("Sınıf öğretmen ve öğrenci üyeleri başarıyla güncellendi.");
                this.loadActiveTab();
            });
        }
    },

    // ============================================
    // 5. SINAVLAR / DENEMELER SEKMESİ
    // ============================================
    renderExamsTab(container, allExams, allResults, allUsers, allClasses) {
        container.innerHTML = `
            <div class="card-grid">
                <!-- Sol: Yeni Deneme Aç -->
                <div class="card">
                    <h4><i class="fa-solid fa-file-circle-plus" style="color: var(--primary-glow);"></i> Yeni Deneme Sınavı Tanımla</h4>
                    <form id="form-add-exam" style="margin-top: 1rem;">
                        <div class="form-group" style="margin-bottom: 1rem;">
                            <label class="input-label">Deneme Adı</label>
                            <input type="text" id="exam-name-input" class="form-input" style="padding-left:1rem;" placeholder="Örn: Özdebir TYT-AYT - 2" required>
                        </div>
                        <div class="form-grid" style="grid-template-columns: 1fr 1fr;">
                            <div class="form-group">
                                <label class="input-label">Sınav Türü</label>
                                <select id="exam-type-input" class="form-select">
                                    <option value="TYT+AYT">TYT + AYT</option>
                                    <option value="TYT">Sadece TYT</option>
                                    <option value="AYT">Sadece AYT</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="input-label">Sınav Tarihi</label>
                                <input type="date" id="exam-date-input" class="form-input" style="padding: 0.75rem;" required>
                            </div>
                        </div>
                        <button type="submit" class="btn-primary" style="margin-top: 0.5rem;">Sınavı Aç</button>
                    </form>
                </div>

                <!-- Sağ: Deneme Sınavı Listesi -->
                <div class="card" style="grid-column: span 2;">
                    <h4><i class="fa-solid fa-list-check"></i> Açılmış Denemeler Listesi (${allExams.length})</h4>
                    <p style="font-size:0.75rem; color:var(--text-muted); margin-bottom: 1rem;">Sonuç sıralamasını görmek için deneme sınavının adına tıklayın.</p>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Deneme Adı</th>
                                    <th>Sınav Türü</th>
                                    <th>Tarih</th>
                                    <th style="text-align: center;">Giren Öğrenci</th>
                                    <th style="text-align: right;">İşlem</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${allExams.map(exam => {
                                    // Sınava net girmiş öğrenci sayısını bul
                                    const enteredCount = allResults.filter(r => r.examId === exam.id).length;

                                    return `
                                        <tr>
                                            <td>
                                                <a class="btn-open-leaderboard" data-id="${exam.id}" style="color: var(--primary-glow); font-weight:700; cursor:pointer; text-decoration: underline;">
                                                    ${exam.name}
                                                </a>
                                            </td>
                                            <td><span class="study-log-tag" style="background: rgba(0, 173, 181, 0.1); color: var(--primary-glow);">${exam.type}</span></td>
                                            <td>${new Date(exam.date).toLocaleDateString('tr-TR')}</td>
                                            <td style="text-align: center;"><span class="study-log-tag" style="background: rgba(16, 185, 129, 0.15); color: var(--success);">${enteredCount} Kişi</span></td>
                                            <td style="text-align: right;">
                                                <button class="btn-secondary btn-delete-exam" data-id="${exam.id}" style="color: var(--error); border-color: rgba(239, 68, 68, 0.2); padding: 0.3rem 0.6rem;">
                                                    <i class="fa-solid fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    `;
                                }).join('')}
                                ${allExams.length === 0 ? `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">Henüz sınav oluşturulmamış.</td></tr>` : ''}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        // Tarihi varsayılan olarak bugün yap
        const dateInput = document.getElementById("exam-date-input");
        if (dateInput) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }

        // Yeni Sınav Oluştur submit
        const addExamForm = document.getElementById("form-add-exam");
        if (addExamForm) {
            addExamForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const name = document.getElementById("exam-name-input").value.trim();
                const type = document.getElementById("exam-type-input").value;
                const date = document.getElementById("exam-date-input").value;

                await dbService.addExam(name, type, date);
                alert("Deneme sınavı başarıyla açıldı.");
                this.loadActiveTab();
            });
        }

        // Sınav Sil
        container.querySelectorAll(".btn-delete-exam").forEach(btn => {
            btn.addEventListener("click", async () => {
                const id = btn.getAttribute("data-id");
                if (confirm("Bu sınavı ve bu sınava girilmiş tüm öğrenci netlerini kalıcı olarak silmek istediğinize emin misiniz? (Geri alınamaz! Zincirleme silinir)")) {
                    await dbService.deleteExam(id);
                    this.loadActiveTab();
                }
            });
        });

        // Sıralama / Leaderboard Modalı Aç
        container.querySelectorAll(".btn-open-leaderboard").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                LeaderboardComponent.show(id, allExams, allResults, allUsers, allClasses);
            });
        });
    },

    // ============================================
    // 6. ÖĞRENCİ ARAMA VE TAKİP SEKMESİ
    // ============================================
    renderSearchTab(container, allUsers, allClasses, allExams, allResults, studyLogs) {
        const students = allUsers.filter(u => u.role === 'student');

        container.innerHTML = `
            <div class="search-container">
                <i class="fa-solid fa-magnifying-glass"></i>
                <input type="text" id="input-student-search" class="search-input" placeholder="Öğrenci adı girerek arayın...">
            </div>

            <!-- Arama Sonuç Listesi -->
            <div class="card" id="student-search-results-card" style="margin-bottom: 2rem;">
                <h4>Arama Sonuçları</h4>
                <div class="table-responsive" style="margin-top: 1rem; border: none;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Öğrenci Adı</th>
                                <th>11 Haneli ID</th>
                                <th>Dahil Olduğu Sınıflar</th>
                                <th style="text-align: right;">İşlem</th>
                            </tr>
                        </thead>
                        <tbody id="student-search-table-body">
                            <!-- JS ile süzülecektir -->
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Öğrenci Detay Görüntüleme Alanı -->
            <div id="student-detail-tracking-area" style="display: none;">
                <!-- Bu alanı dinamik dolduracağız -->
            </div>
        `;

        const searchBody = document.getElementById("student-search-table-body");
        const detailArea = document.getElementById("student-detail-tracking-area");
        
        const renderSearchResults = (query = "") => {
            searchBody.innerHTML = "";
            const filtered = students.filter(s => s.name.toLowerCase().includes(query.toLowerCase()));

            if (filtered.length === 0) {
                searchBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">Öğrenci bulunamadı.</td></tr>`;
                return;
            }

            filtered.forEach(s => {
                const sClasses = allClasses.filter(c => c.studentIds.includes(s.id));
                const classNames = sClasses.map(c => c.name).join(', ') || 'Sınıfsız';

                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><strong>${s.name}</strong></td>
                    <td><code>${s.id}</code></td>
                    <td><span class="study-log-tag" style="background: rgba(255,255,255,0.05); color: var(--text-muted); font-size: 0.75rem;">${classNames}</span></td>
                    <td style="text-align: right;">
                        <button class="btn-primary btn-select-student" data-id="${s.id}" style="width: auto; padding: 0.4rem 1rem; font-size: 0.8rem;">
                            <i class="fa-solid fa-eye"></i> İncele
                        </button>
                    </td>
                `;

                tr.querySelector(".btn-select-student").addEventListener("click", () => {
                    this.showStudentDetailView(s.id, allUsers, allClasses, allExams, allResults, studyLogs);
                });

                searchBody.appendChild(tr);
            });
        };

        renderSearchResults();

        // Search dinle
        document.getElementById("input-student-search").addEventListener("input", (e) => {
            renderSearchResults(e.target.value);
            detailArea.style.display = "none";
        });
    },

    async showStudentDetailView(studentId, allUsers, allClasses, allExams, allResults, studyLogs) {
        const student = allUsers.find(u => u.id === studentId);
        const detailArea = document.getElementById("student-detail-tracking-area");
        if (!student || !detailArea) return;

        detailArea.style.display = "block";
        // Arama sonucunun altına kaydır
        detailArea.scrollIntoView({ behavior: 'smooth' });

        detailArea.innerHTML = `
            <div style="border-top: 2px solid var(--border); padding-top: 2rem; margin-top: 1rem;">
                <div style="display:flex; justify-content: space-between; align-items:center; margin-bottom: 1.5rem;">
                    <h3><i class="fa-solid fa-address-card" style="color: var(--primary-glow);"></i> Öğrenci Detay Takip Raporu: ${student.name}</h3>
                    <button class="btn-secondary" onclick="document.getElementById('student-detail-tracking-area').style.display='none'"><i class="fa-solid fa-times"></i> Raporu Kapat</button>
                </div>

                <!-- Hedef / Ortalama Karşılaştırma Kartı -->
                <div id="detail-student-target-card-container" style="margin-bottom: 2rem;"></div>

                <div class="card-grid" style="grid-template-columns: 1fr 1fr;">
                    <!-- Sol: Ders Çalışma Günlüğü Logları -->
                    <div class="card">
                        <h4><i class="fa-solid fa-book" style="color: var(--primary-glow);"></i> Ders Çalışma Günlüğü</h4>
                        <div class="table-responsive" style="max-height: 350px;">
                            <table class="data-table">
                                <thead>
                                    <tr>
                                        <th>Tarih</th>
                                        <th>Ders</th>
                                        <th>Konu</th>
                                        <th>Soru</th>
                                        <th style="color: var(--success);">D</th>
                                        <th style="color: var(--error);">Y</th>
                                        <th style="color: var(--text-muted);">B</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${studyLogs.filter(l => l.studentId === student.id).map(l => `
                                        <tr>
                                            <td>${new Date(l.date).toLocaleDateString('tr-TR')}</td>
                                            <td>${l.lesson}</td>
                                            <td>${l.topic}</td>
                                            <td><strong>${l.total}</strong></td>
                                            <td style="color: var(--success); font-weight:600;">${l.correct}</td>
                                            <td style="color: var(--error); font-weight:600;">${l.wrong}</td>
                                            <td style="color: var(--text-muted);">${l.empty}</td>
                                        </tr>
                                    `).join('')}
                                    ${studyLogs.filter(l => l.studentId === student.id).length === 0 ? `<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding: 1.5rem;">Ders çalışma kaydı bulunmuyor.</td></tr>` : ''}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Sağ: Deneme Sınavları Net Geçmişi -->
                    <div class="card">
                        <h4><i class="fa-solid fa-file-invoice" style="color: var(--primary-glow);"></i> Deneme Sınavları Net Geçmişi</h4>
                        <div class="table-responsive" style="max-height: 350px;">
                            <table class="data-table">
                                <thead>
                                    <tr>
                                        <th>Sınav Adı</th>
                                        <th style="text-align: center;">TYT Net</th>
                                        <th style="text-align: center;">AYT Say</th>
                                        <th style="text-align: center;">AYT EA</th>
                                        <th style="text-align: center;">AYT Sözel</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${allResults.filter(r => r.studentId === student.id).map(r => {
                                        const ex = allExams.find(e => e.id === r.examId) || { name: "Bilinmeyen Sınav" };
                                        return `
                                            <tr>
                                                <td><strong>${ex.name}</strong></td>
                                                <td style="text-align: center; font-weight:700; color: var(--primary-glow);">${r.tytNets ? r.tytNets.total.toFixed(2) : '-'}</td>
                                                <td style="text-align: center;">${r.aytNets && r.aytNets.say > 0 ? r.aytNets.say.toFixed(2) : '-'}</td>
                                                <td style="text-align: center;">${r.aytNets && r.aytNets.ea > 0 ? r.aytNets.ea.toFixed(2) : '-'}</td>
                                                <td style="text-align: center;">${r.aytNets && r.aytNets.soz > 0 ? r.aytNets.soz.toFixed(2) : '-'}</td>
                                            </tr>
                                        `;
                                    }).join('')}
                                    ${allResults.filter(r => r.studentId === student.id).length === 0 ? `<tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:1.5rem;">Girilen sınav sonucu bulunmuyor.</td></tr>` : ''}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Alt: Haftalık Ders Programı (Gösterim Modunda) -->
                <div id="detail-student-schedule-container" style="margin-top: 2rem;"></div>
            </div>
        `;

        // Hedef karşılaştırmayı render et (Yöneticinin hedefleri güncellemesini de sağlıyoruz!)
        TargetCardComponent.render(
            "detail-student-target-card-container",
            student,
            allResults,
            async () => {
                // Güncelleme sonrasında verileri baştan çek ve tekrar çiz
                const updatedUsers = await dbService.getUsers();
                const updatedStudent = updatedUsers.find(u => u.id === studentId);
                this.showStudentDetailView(studentId, updatedUsers, allClasses, allExams, allResults, studyLogs);
            }
        );

        // Öğrencinin ders programını bul ve çiz
        // Öğrenciye özel program varsa onu, yoksa dahil olduğu sınıflardan birinin programını çiz
        const schedules = await dbService.getSchedules();
        let sData = schedules.find(s => s.assignee_type === 'student' && s.assignee_id === student.id);
        
        if (!sData) {
            // Dahil olduğu sınıflardan birinin programını bul
            const sClasses = allClasses.filter(c => c.studentIds.includes(student.id));
            if (sClasses.length > 0) {
                sData = schedules.find(s => s.assignee_type === 'class' && s.assignee_id === sClasses[0].id);
            }
        }

        CalendarGridComponent.render(
            "detail-student-schedule-container",
            sData,
            false // Sadece okuma modu (Admin bu ekrandan değil, Sınıf Yönetiminden ders programı ekler)
        );
    },

    // ============================================
    // 7. GENEL ANALİZ SEKMESİ
    // ============================================
    renderAnalysisTab(container, allUsers, allClasses, allResults) {
        const students = allUsers.filter(u => u.role === 'student');

        container.innerHTML = `
            <div class="card" style="margin-bottom: 2rem;">
                <div class="form-grid" style="grid-template-columns: 2fr 1fr;">
                    <div class="form-group">
                        <label class="input-label">Sınıf Filtresi</label>
                        <select id="select-analysis-class-filter" class="form-select">
                            <option value="all">Tüm Okul / Sınıflar</option>
                            ${allClasses.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                        </select>
                    </div>
                </div>
            </div>

            <div class="card">
                <h4><i class="fa-solid fa-square-poll-vertical"></i> Öğrenci Ortalama Net Başarı Analizi</h4>
                <div class="table-responsive" style="margin-top: 1rem;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Öğrenci Adı</th>
                                <th style="text-align: center;">Sınav Sayısı</th>
                                <th style="text-align: center;">TYT Net Ort.</th>
                                <th style="text-align: center;">AYT Say Ort.</th>
                                <th style="text-align: center;">AYT EA Ort.</th>
                                <th style="text-align: center;">AYT Sözel Ort.</th>
                            </tr>
                        </thead>
                        <tbody id="analysis-table-body">
                            <!-- Filtreye göre JS ile dolacak -->
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        const tbody = document.getElementById("analysis-table-body");
        const selectFilter = document.getElementById("select-analysis-class-filter");

        const renderAnalysis = () => {
            tbody.innerHTML = "";
            const classFilter = selectFilter.value;
            
            // Öğrencileri süz
            let filteredStudents = students;
            if (classFilter !== 'all') {
                const cls = allClasses.find(c => c.id === classFilter);
                if (cls) {
                    filteredStudents = students.filter(s => cls.studentIds.includes(s.id));
                }
            }

            if (filteredStudents.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--text-muted); padding: 1.5rem;">Sınıfta kayıtlı öğrenci bulunmuyor.</td></tr>`;
                return;
            }

            filteredStudents.forEach(student => {
                const sResults = allResults.filter(r => r.studentId === student.id);
                
                // Ortalamaları hesapla
                let totalTyt = 0, countTyt = 0;
                let totalSay = 0, countSay = 0;
                let totalEa = 0, countEa = 0;
                let totalSoz = 0, countSoz = 0;

                sResults.forEach(r => {
                    if (r.tytNets && r.tytNets.total > 0) { totalTyt += r.tytNets.total; countTyt++; }
                    if (r.aytNets) {
                        if (r.aytNets.say > 0) { totalSay += r.aytNets.say; countSay++; }
                        if (r.aytNets.ea > 0) { totalEa += r.aytNets.ea; countEa++; }
                        if (r.aytNets.soz > 0) { totalSoz += r.aytNets.soz; countSoz++; }
                    }
                });

                const avgTyt = countTyt > 0 ? (totalTyt / countTyt) : 0;
                const avgSay = countSay > 0 ? (totalSay / countSay) : 0;
                const avgEa = countEa > 0 ? (totalEa / countEa) : 0;
                const avgSoz = countSoz > 0 ? (totalSoz / countSoz) : 0;

                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><strong>${student.name}</strong></td>
                    <td style="text-align: center;"><span class="study-log-tag" style="background: rgba(255,255,255,0.05); color: var(--text-muted);">${sResults.length} Sınav</span></td>
                    <td style="text-align: center; font-weight:700; color: var(--primary-glow);">${avgTyt > 0 ? avgTyt.toFixed(2) : '-'}</td>
                    <td style="text-align: center;">${avgSay > 0 ? avgSay.toFixed(2) : '-'}</td>
                    <td style="text-align: center;">${avgEa > 0 ? avgEa.toFixed(2) : '-'}</td>
                    <td style="text-align: center;">${avgSoz > 0 ? avgSoz.toFixed(2) : '-'}</td>
                `;
                tbody.appendChild(tr);
            });
        };

        renderAnalysis();

        // Filtre değişimini dinle
        selectFilter.addEventListener("change", renderAnalysis);
    },

    // ============================================
    // 8. ŞİFRE DEĞİŞTİRME SEKMESİ
    // ============================================
    renderPasswordTab(container) {
        container.innerHTML = `
            <div class="card" style="max-width: 500px; margin: 0 auto;">
                <h4><i class="fa-solid fa-key" style="color: var(--primary-glow);"></i> Şifre Değiştir</h4>
                
                <div id="password-alert" class="alert-box success" style="display: none; margin-top: 1rem;"></div>
                
                <form id="form-admin-change-password" style="margin-top: 1.5rem;">
                    <div class="form-group" style="margin-bottom: 1.2rem;">
                        <label class="input-label">Mevcut Şifre</label>
                        <input type="password" id="pw-old" class="form-input" style="padding-left: 1rem;" required>
                    </div>
                    <div class="form-group" style="margin-bottom: 1.2rem;">
                        <label class="input-label">Yeni Şifre</label>
                        <input type="password" id="pw-new" class="form-input" style="padding-left: 1rem;" required minlength="6">
                    </div>
                    <div class="form-group" style="margin-bottom: 1.5rem;">
                        <label class="input-label">Yeni Şifre (Tekrar)</label>
                        <input type="password" id="pw-new-confirm" class="form-input" style="padding-left: 1rem;" required minlength="6">
                    </div>
                    <button type="submit" class="btn-primary">Şifreyi Güncelle</button>
                </form>
            </div>
        `;

        const form = document.getElementById("form-admin-change-password");
        const alertBox = document.getElementById("password-alert");

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            alertBox.style.display = "none";

            const oldPw = document.getElementById("pw-old").value;
            const newPw = document.getElementById("pw-new").value;
            const confirmPw = document.getElementById("pw-new-confirm").value;

            if (newPw !== confirmPw) {
                alertBox.innerText = "Yeni şifreler uyuşmuyor!";
                alertBox.className = "alert-box error";
                alertBox.style.display = "flex";
                return;
            }

            const response = await dbService.changePassword(this.currentUser.id, oldPw, newPw);
            if (response.success) {
                alertBox.innerText = "Şifreniz başarıyla değiştirildi.";
                alertBox.className = "alert-box success";
                alertBox.style.display = "flex";
                form.reset();
            } else {
                alertBox.innerText = response.message || "Eski şifre hatalı!";
                alertBox.className = "alert-box error";
                alertBox.style.display = "flex";
            }
        });
    }
};

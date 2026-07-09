// Nobel Eğitim Kurumları - Öğrenci Kontrol Paneli Modülü
const StudentPanelPage = {
    activeTab: 'dashboard', // Varsayılan sekme: Ana Sayfa / Dashboard
    currentUser: null,

    render(containerId, currentUser, onLogout) {
        this.currentUser = currentUser;
        const container = document.getElementById(containerId);
        if (!container) return;

        // Öğrencinin kaç bekleyen ödevi olduğunu hesapla (bell icon rozeti için)
        this.updateNotificationBadgeCount().then(badgeCount => {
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
                            <div class="user-avatar">OR</div>
                            <div class="user-info">
                                <div class="user-name">${currentUser.name}</div>
                                <div class="user-role">YKS Hazırlık Öğrencisi</div>
                            </div>
                        </div>
                        <ul class="sidebar-menu">
                            <li class="menu-item">
                                <a id="link-s-dashboard" class="menu-link ${this.activeTab === 'dashboard' ? 'active' : ''}">
                                    <i class="fa-solid fa-house"></i> <span>Ana Sayfa</span>
                                </a>
                            </li>
                            <li class="menu-item">
                                <a id="link-s-stud-log" class="menu-link ${this.activeTab === 'stud-log' ? 'active' : ''}">
                                    <i class="fa-solid fa-pen-to-square"></i> <span>Ders Çalışma Takibi</span>
                                </a>
                            </li>
                            <li class="menu-item">
                                <a id="link-s-net-input" class="menu-link ${this.activeTab === 'net-input' ? 'active' : ''}">
                                    <i class="fa-solid fa-calculator"></i> <span>Deneme Neti Gir</span>
                                </a>
                            </li>
                            <li class="menu-item">
                                <a id="link-s-schedule" class="menu-link ${this.activeTab === 'schedule' ? 'active' : ''}">
                                    <i class="fa-solid fa-calendar-days"></i> <span>Ders Programım</span>
                                </a>
                            </li>
                            <li class="menu-item">
                                <a id="link-s-homework" class="menu-link ${this.activeTab === 'homework' ? 'active' : ''}">
                                    <i class="fa-solid fa-book-open"></i> <span>Ödevlerim</span>
                                </a>
                            </li>
                            <li class="menu-item">
                                <a id="link-s-analysis" class="menu-link ${this.activeTab === 'analysis' ? 'active' : ''}">
                                    <i class="fa-solid fa-chart-line"></i> <span>Kişisel Analiz</span>
                                </a>
                            </li>
                            <li class="menu-item">
                                <a id="link-s-messages" class="menu-link ${this.activeTab === 'messages' ? 'active' : ''}">
                                    <i class="fa-solid fa-comments"></i> <span>Sohbetler</span>
                                </a>
                            </li>
                            <li class="menu-item">
                                <a id="link-s-password" class="menu-link ${this.activeTab === 'password' ? 'active' : ''}">
                                    <i class="fa-solid fa-key"></i> <span>Şifre Değiştir</span>
                                </a>
                            </li>
                        </ul>
                        <div class="sidebar-footer">
                            <button id="btn-s-logout" class="logout-btn">
                                <i class="fa-solid fa-right-from-bracket"></i> <span>Çıkış Yap</span>
                            </button>
                        </div>
                    </div>

                    <!-- Sağ İçerik Alanı -->
                    <div class="main-content">
                        <div class="content-header">
                            <div class="content-title">
                                <h1 id="panel-s-title">Öğrenci Dashboard</h1>
                                <p id="panel-s-subtitle">Nobel Eğitim Kurumları YKS Gelişim Portalı</p>
                            </div>
                            <div style="display: flex; align-items: center; gap: 1.5rem;">
                                <!-- Ödev Bildirim Zili -->
                                <div class="notification-bell" id="btn-notification-bell">
                                    <i class="fa-solid fa-bell"></i>
                                    ${badgeCount > 0 ? `<span class="badge" id="notif-badge">${badgeCount}</span>` : ''}
                                </div>
                                <div style="font-size: 0.85rem; color: var(--text-muted);">
                                    <i class="fa-regular fa-calendar-check"></i> <span id="current-s-date-display">8 Temmuz 2026</span>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Dinamik Alan -->
                        <div id="student-dynamic-content"></div>
                    </div>
                </div>
            `;

            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            document.getElementById("current-s-date-display").innerText = new Date().toLocaleDateString('tr-TR', options);

            this.setupNavigation(onLogout);
            this.loadActiveTab();
        });
    },

    async updateNotificationBadgeCount() {
        const homeworks = await dbService.getHomeworks();
        const submissions = await dbService.getHomeworkSubmissions();
        const allClasses = await dbService.getClasses();

        // Öğrencinin dahil olduğu sınıfları bul
        const myClasses = allClasses.filter(c => c.studentIds.includes(this.currentUser.id));
        const myClassIds = myClasses.map(c => c.id);

        // Öğrenciye atanan tüm aktif ödevleri filtrele
        const myHws = homeworks.filter(hw => {
            return hw.assignees.some(ass => {
                return (ass.type === 'class' && myClassIds.includes(ass.id)) ||
                       (ass.type === 'student' && ass.id === this.currentUser.id);
            });
        });

        // Teslim edilmemiş (bekleyen) ödev sayısını bul
        const mySubmittedIds = new Set(submissions.filter(s => s.studentId === this.currentUser.id).map(s => s.homeworkId));
        const pendingHws = myHws.filter(hw => !mySubmittedIds.has(hw.id));

        return pendingHws.length;
    },

    setupNavigation(onLogout) {
        const links = {
            dashboard: document.getElementById("link-s-dashboard"),
            "stud-log": document.getElementById("link-s-stud-log"),
            "net-input": document.getElementById("link-s-net-input"),
            schedule: document.getElementById("link-s-schedule"),
            homework: document.getElementById("link-s-homework"),
            analysis: document.getElementById("link-s-analysis"),
            messages: document.getElementById("link-s-messages"),
            password: document.getElementById("link-s-password")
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

        // Zil ikonuna tıklandığında direkt ödevler sekmesine yönlendir
        document.getElementById("btn-notification-bell").addEventListener("click", () => {
            deactivateAll();
            links.homework.classList.add("active");
            this.activeTab = 'homework';
            this.loadActiveTab();
        });

        document.getElementById("btn-s-logout").addEventListener("click", () => {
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

        const dynamicContent = document.getElementById("student-dynamic-content");
        const title = document.getElementById("panel-s-title");
        const subtitle = document.getElementById("panel-s-subtitle");

        dynamicContent.innerHTML = `<div class="spinner" style="margin: 3rem auto;"></div>`;

        const allUsers = await dbService.getUsers();
        const allClasses = await dbService.getClasses();
        const allExams = await dbService.getExams();
        const allResults = await dbService.getExamResults();
        const studyLogs = await dbService.getStudyLogs();

        // Ödev sayısını güncelle
        const badgeCount = await this.updateNotificationBadgeCount();
        const badgeEl = document.getElementById("notif-badge");
        if (badgeEl) {
            if (badgeCount > 0) {
                badgeEl.innerText = badgeCount;
                badgeEl.style.display = "flex";
            } else {
                badgeEl.style.display = "none";
            }
        }

        switch (this.activeTab) {
            case 'dashboard':
                title.innerText = "YKS Başarı Merkezi";
                subtitle.innerText = "YKS hazırlık sürecinde hedefleriniz, sınav durumunuz ve duyurular";
                this.renderDashboardTab(dynamicContent, allResults, allExams);
                break;
            case 'stud-log':
                title.innerText = "Ders Çalışma Takibi";
                subtitle.innerText = "Günlük ders çalışma günlüğü girin ve geçmişinizi inceleyin";
                this.renderStudLogTab(dynamicContent, studyLogs);
                break;
            case 'net-input':
                title.innerText = "Deneme Net Girişi";
                subtitle.innerText = "Katıldığınız deneme sınavlarının netlerini hesaplayıp sisteme kaydedin";
                this.renderNetInputTab(dynamicContent, allExams, allResults);
                break;
            case 'schedule':
                title.innerText = "Haftalık Ders Programım";
                subtitle.innerText = "Sınıfınızın ve şahsınıza atanan ders programını takip edin";
                this.renderScheduleTab(dynamicContent, allClasses);
                break;
            case 'homework':
                title.innerText = "Ödevlerim ve Görevlerim";
                subtitle.innerText = "Öğretmenleriniz tarafından atanan ödevleri inceleyin ve tamamlayın";
                this.renderHomeworkTab(dynamicContent, allClasses);
                break;
            case 'analysis':
                title.innerText = "Kişisel Gelişim Analizi";
                subtitle.innerText = "Katıldığınız tüm YKS sınavlarının ders ders net değişimlerini ve ortalamalarını görün";
                this.renderAnalysisTab(dynamicContent, allResults, allExams);
                break;
            case 'messages':
                title.innerText = "Sohbet Odaları";
                subtitle.innerText = "Yöneticiler, öğretmenler ve arkadaşlarınız ile anlık mesajlaşın";
                ChatAreaComponent.render("student-dynamic-content", this.currentUser, allUsers);
                break;
            case 'password':
                title.innerText = "Şifre Güncelleme";
                subtitle.innerText = "Sistem giriş şifrenizi güncelleyin";
                this.renderPasswordTab(dynamicContent);
                break;
        }
    },

    // ============================================
    // 1. ANA SAYFA / DASHBOARD
    // ============================================
    async renderDashboardTab(container, allResults, allExams) {
        container.innerHTML = `
            <div class="card-grid">
                <!-- Sayaç -->
                <div id="student-countdown-container"></div>
                
                <!-- Duyurular (Son 3 Duyuru) -->
                <div class="card" style="grid-column: span 2;">
                    <h4><i class="fa-solid fa-bullhorn" style="color: var(--primary-glow);"></i> Kurumsal Duyurular</h4>
                    <div id="student-announcements-wrapper" style="margin-top: 1rem;"></div>
                </div>
            </div>

            <!-- Hedef Karşılaştırma Kartı -->
            <div id="student-target-comparison-container" style="margin-top: 2rem;"></div>
        `;

        // Geri Sayım Çiz
        CountdownComponent.render("student-countdown-container");

        // Hedef Karşılaştırma Çiz
        TargetCardComponent.render(
            "student-target-comparison-container",
            this.currentUser,
            allResults,
            () => {
                // Güncelleme callback
                this.loadActiveTab();
            }
        );

        // Duyuruları Yükle (Son 3 Duyuru)
        const announcements = await dbService.getAnnouncements();
        AnnouncementCardComponent.renderList("student-announcements-wrapper", announcements.slice(0, 3));
    },

    // ============================================
    // 2. DERS ÇALIŞMA TAKİBİ
    // ============================================
    renderStudLogTab(container, studyLogs) {
        const myLogs = studyLogs.filter(l => l.studentId === this.currentUser.id);

        container.innerHTML = `
            <div class="card-grid" style="grid-template-columns: 1fr 2fr;">
                <!-- Sol: Yeni Çalışma Gir -->
                <div class="card">
                    <h4><i class="fa-solid fa-circle-plus" style="color: var(--primary-glow);"></i> Günlük Çalışma Ekle</h4>
                    
                    <div id="stud-validation-alert" class="alert-box error" style="display: none; margin-top: 1rem; padding: 0.5rem; font-size:0.75rem;"></div>

                    <form id="form-add-stud-log" style="margin-top: 1rem;">
                        <div class="form-group">
                            <label class="input-label">Tarih</label>
                            <input type="date" id="log-date" class="form-input" style="padding: 0.75rem;" required>
                        </div>
                        <div class="form-group">
                            <label class="input-label">Ders Başlığı</label>
                            <select id="log-lesson" class="form-select">
                                <option value="Türkçe">Türkçe</option>
                                <option value="Temel Matematik">Temel Matematik</option>
                                <option value="Fizik (TYT)">Fizik (TYT)</option>
                                <option value="Kimya (TYT)">Kimya (TYT)</option>
                                <option value="Biyoloji (TYT)">Biyoloji (TYT)</option>
                                <option value="Tarih (TYT)">Tarih (TYT)</option>
                                <option value="Coğrafya (TYT)">Coğrafya (TYT)</option>
                                <option value="Felsefe (TYT)">Felsefe (TYT)</option>
                                <option value="Matematik (AYT)">Matematik (AYT)</option>
                                <option value="Fizik (AYT)">Fizik (AYT)</option>
                                <option value="Kimya (AYT)">Kimya (AYT)</option>
                                <option value="Biyoloji (AYT)">Biyoloji (AYT)</option>
                                <option value="Edebiyat (AYT)">Türk Dili ve Edebiyatı (AYT)</option>
                                <option value="Tarih-1 (AYT)">Tarih-1 (AYT)</option>
                                <option value="Coğrafya-1 (AYT)">Coğrafya-1 (AYT)</option>
                                <option value="Tarih-2 (AYT)">Tarih-2 (AYT)</option>
                                <option value="Coğrafya-2 (AYT)">Coğrafya-2 (AYT)</option>
                                <option value="Felsefe Grubu (AYT)">Felsefe Grubu (AYT)</option>
                                <option value="Din Kültürü (AYT)">Din Kültürü (AYT)</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="input-label">Konu / Yapılan Çalışma</label>
                            <input type="text" id="log-topic" class="form-input" style="padding-left: 1rem;" placeholder="Örn: Limit kuralları test çözümü" required>
                        </div>
                        
                        <div class="form-grid" style="grid-template-columns: repeat(3, 1fr);">
                            <div class="form-group">
                                <label class="input-label">Toplam Soru</label>
                                <input type="number" id="log-total" class="form-input" style="padding-left:0.5rem; text-align:center;" required min="1">
                            </div>
                            <div class="form-group">
                                <label class="input-label" style="color:var(--success);">Doğru</label>
                                <input type="number" id="log-correct" class="form-input" style="padding-left:0.5rem; text-align:center;" required min="0">
                            </div>
                            <div class="form-group">
                                <label class="input-label" style="color:var(--error);">Yanlış</label>
                                <input type="number" id="log-wrong" class="form-input" style="padding-left:0.5rem; text-align:center;" required min="0">
                            </div>
                        </div>
                        
                        <!-- Boş Soru Sayısı Canlı Gösterimi -->
                        <div class="form-group">
                            <label class="input-label">Hesaplanan Boş Soru Sayısı</label>
                            <input type="text" id="log-empty-display" class="form-input" style="padding-left: 1rem; background: rgba(0,0,0,0.3); font-weight:700; color: var(--primary-glow);" readonly value="0">
                        </div>

                        <button type="submit" id="btn-save-stud-log" class="btn-primary" style="margin-top: 0.5rem;">Çalışmayı Kaydet</button>
                    </form>
                </div>

                <!-- Sağ: Geçmiş Çalışma Tablosu -->
                <div class="card">
                    <h4><i class="fa-solid fa-list-ul"></i> Çalışma Günlüğünüz (Toplam ${myLogs.length} Kayıt)</h4>
                    <div class="table-responsive" style="margin-top: 1rem;">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Tarih</th>
                                    <th>Ders</th>
                                    <th>Konu</th>
                                    <th>Soru</th>
                                    <th style="color: var(--success); text-align: center;">D</th>
                                    <th style="color: var(--error); text-align: center;">Y</th>
                                    <th style="color: var(--text-muted); text-align: center;">B</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${myLogs.map(l => `
                                    <tr>
                                        <td>${new Date(l.date).toLocaleDateString('tr-TR')}</td>
                                        <td><strong>${l.lesson}</strong></td>
                                        <td>${l.topic}</td>
                                        <td><span class="study-log-tag" style="background:rgba(255,255,255,0.05); color:var(--text);">${l.total}</span></td>
                                        <td style="color: var(--success); font-weight:700; text-align: center;">${l.correct}</td>
                                        <td style="color: var(--error); font-weight:700; text-align: center;">${l.wrong}</td>
                                        <td style="color: var(--text-muted); text-align: center;">${l.empty}</td>
                                    </tr>
                                `).join('')}
                                ${myLogs.length === 0 ? `<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:2rem;">Henüz çalışma kaydı girmemişsiniz.</td></tr>` : ''}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        // Varsayılan tarih bugün
        document.getElementById("log-date").value = new Date().toISOString().split('T')[0];

        const form = document.getElementById("form-add-stud-log");
        const total = document.getElementById("log-total");
        const correct = document.getElementById("log-correct");
        const wrong = document.getElementById("log-wrong");
        const emptyDisplay = document.getElementById("log-empty-display");
        const alertBox = document.getElementById("stud-validation-alert");
        const submitBtn = document.getElementById("btn-save-stud-log");

        // Canlı boş soru hesabı ve validasyon
        const validateCounts = () => {
            alertBox.style.display = "none";
            submitBtn.disabled = false;

            const tVal = parseInt(total.value) || 0;
            const cVal = parseInt(correct.value) || 0;
            const wVal = parseInt(wrong.value) || 0;

            const eVal = tVal - (cVal + wVal);
            emptyDisplay.value = eVal >= 0 ? eVal : 0;

            if (cVal + wVal > tVal) {
                alertBox.innerText = "Doğru + Yanlış sayısı toplam soru sayısını geçemez!";
                alertBox.style.display = "flex";
                submitBtn.disabled = true;
            }
        };

        total.addEventListener("input", validateCounts);
        correct.addEventListener("input", validateCounts);
        wrong.addEventListener("input", validateCounts);

        // Submit Kayıt
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const date = document.getElementById("log-date").value;
            const lesson = document.getElementById("log-lesson").value;
            const topic = document.getElementById("log-topic").value.trim();
            const tVal = parseInt(total.value);
            const cVal = parseInt(correct.value);
            const wVal = parseInt(wrong.value);
            const eVal = tVal - (cVal + wVal);

            await dbService.addStudyLog({
                studentId: this.currentUser.id,
                studentName: this.currentUser.name,
                date,
                lesson,
                topic,
                total: tVal,
                correct: cVal,
                wrong: wVal,
                empty: eVal
            });

            alert("Ders çalışma kaydınız başarıyla kaydedildi.");
            this.loadActiveTab();
        });
    },

    // ============================================
    // 3. DENEME NET GİRİŞİ (Hesapla ve Kaydet Akışı)
    // ============================================
    renderNetInputTab(container, allExams, allResults) {
        // Öğrencinin henüz net girmediği veya güncellemek istediği denemeler listesi
        const myResults = allResults.filter(r => r.studentId === this.currentUser.id);
        const myExamIds = new Set(myResults.map(r => r.examId));

        container.innerHTML = `
            <div class="card" style="margin-bottom: 2rem;">
                <h4><i class="fa-solid fa-file-signature" style="color: var(--primary-glow);"></i> Sınav Sonucu Ekle</h4>
                
                <div class="form-grid" style="grid-template-columns: 2fr 1fr; margin-top: 1rem;">
                    <div class="form-group">
                        <label class="input-label">Lütfen Sınavı Seçin</label>
                        <select id="select-net-input-exam" class="form-select">
                            <option value="">-- Sınav Seçin --</option>
                            ${allExams.map(ex => {
                                const state = myExamIds.has(ex.id) ? " (Girilmiş - Güncelle)" : "";
                                return `<option value="${ex.id}">${ex.name} ${state}</option>`;
                            }).join('')}
                        </select>
                    </div>
                </div>

                <!-- Detaylı Net Giriş Formu (Sınav seçilince görünecek) -->
                <div id="net-input-form-details" style="display: none; margin-top: 1.5rem;">
                    <!-- TYT FORM BÖLÜMÜ -->
                    <div id="tyt-net-form-area" style="display: none; border-top: 1px solid var(--border); padding-top: 1.5rem; margin-bottom: 2rem;">
                        <h4 style="margin-bottom: 1rem; color: var(--primary-glow);"><i class="fa-solid fa-book"></i> Temel Yeterlilik Testi (TYT) Netleri</h4>
                        <div class="form-grid" style="grid-template-columns: repeat(4, 1fr);">
                            <!-- Türkçe -->
                            <div class="card" style="padding: 1rem; background:rgba(0,0,0,0.15);">
                                <div style="font-weight: 700; font-size: 0.85rem; margin-bottom: 0.5rem; color: var(--text);">Türkçe (40 Soru)</div>
                                <div style="display:flex; gap: 0.5rem;">
                                    <input type="number" id="tyt-turkce-d" class="form-input" style="padding-left:0.5rem; text-align:center;" placeholder="D" min="0" max="40">
                                    <input type="number" id="tyt-turkce-y" class="form-input" style="padding-left:0.5rem; text-align:center;" placeholder="Y" min="0" max="40">
                                </div>
                            </div>
                            <!-- Matematik -->
                            <div class="card" style="padding: 1rem; background:rgba(0,0,0,0.15);">
                                <div style="font-weight: 700; font-size: 0.85rem; margin-bottom: 0.5rem; color: var(--text);">Matematik (40 Soru)</div>
                                <div style="display:flex; gap: 0.5rem;">
                                    <input type="number" id="tyt-mat-d" class="form-input" style="padding-left:0.5rem; text-align:center;" placeholder="D" min="0" max="40">
                                    <input type="number" id="tyt-mat-y" class="form-input" style="padding-left:0.5rem; text-align:center;" placeholder="Y" min="0" max="40">
                                </div>
                            </div>
                            <!-- Sosyal -->
                            <div class="card" style="padding: 1rem; background:rgba(0,0,0,0.15); grid-column: span 2;">
                                <div style="font-weight: 700; font-size: 0.85rem; margin-bottom: 0.5rem; color: var(--text);">Sosyal Bilimler (20 Soru)</div>
                                <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem;">
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Tarih (5)</div>
                                        <input type="number" id="tyt-tarih-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="5">
                                        <input type="number" id="tyt-tarih-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="5">
                                    </div>
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Coğ. (5)</div>
                                        <input type="number" id="tyt-cografya-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="5">
                                        <input type="number" id="tyt-cografya-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="5">
                                    </div>
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Fels. (5)</div>
                                        <input type="number" id="tyt-felsefe-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="5">
                                        <input type="number" id="tyt-felsefe-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="5">
                                    </div>
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Din K. (5)</div>
                                        <input type="number" id="tyt-din-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="5">
                                        <input type="number" id="tyt-din-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="5">
                                    </div>
                                </div>
                            </div>
                            <!-- Fen -->
                            <div class="card" style="padding: 1rem; background:rgba(0,0,0,0.15); grid-column: span 2;">
                                <div style="font-weight: 700; font-size: 0.85rem; margin-bottom: 0.5rem; color: var(--text);">Fen Bilimleri (20 Soru)</div>
                                <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem;">
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Fizik (7)</div>
                                        <input type="number" id="tyt-fizik-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="7">
                                        <input type="number" id="tyt-fizik-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="7">
                                    </div>
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Kimya (7)</div>
                                        <input type="number" id="tyt-kimya-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="7">
                                        <input type="number" id="tyt-kimya-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="7">
                                    </div>
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Biyo. (6)</div>
                                        <input type="number" id="tyt-biyoloji-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="6">
                                        <input type="number" id="tyt-biyoloji-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="6">
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- AYT FORM BÖLÜMÜ -->
                    <div id="ayt-net-form-area" style="display: none; border-top: 1px solid var(--border); padding-top: 1.5rem; margin-bottom: 2rem;">
                        <h4 style="margin-bottom: 1rem; color: var(--primary-glow);"><i class="fa-solid fa-bookmark"></i> Alan Yeterlilik Testi (AYT) Netleri</h4>
                        <div class="form-grid" style="grid-template-columns: repeat(4, 1fr);">
                            <!-- Matematik -->
                            <div class="card" style="padding: 1rem; background:rgba(0,0,0,0.15);">
                                <div style="font-weight: 700; font-size: 0.85rem; margin-bottom: 0.5rem; color: var(--text);">Matematik (40 Soru)</div>
                                <div style="display:flex; gap: 0.5rem;">
                                    <input type="number" id="ayt-mat-d" class="form-input" style="padding-left:0.5rem; text-align:center;" placeholder="D" min="0" max="40">
                                    <input type="number" id="ayt-mat-y" class="form-input" style="padding-left:0.5rem; text-align:center;" placeholder="Y" min="0" max="40">
                                </div>
                            </div>
                            
                            <!-- Edebiyat Sosyal-1 -->
                            <div class="card" style="padding: 1rem; background:rgba(0,0,0,0.15); grid-column: span 3;">
                                <div style="font-weight: 700; font-size: 0.85rem; margin-bottom: 0.5rem; color: var(--text);">Edebiyat - Sosyal-1 (40 Soru)</div>
                                <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem;">
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Edebiyat (24)</div>
                                        <input type="number" id="ayt-edebiyat-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="24">
                                        <input type="number" id="ayt-edebiyat-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="24">
                                    </div>
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Tarih-1 (10)</div>
                                        <input type="number" id="ayt-tarih1-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="10">
                                        <input type="number" id="ayt-tarih1-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="10">
                                    </div>
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Coğrafya-1 (6)</div>
                                        <input type="number" id="ayt-cog1-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="6">
                                        <input type="number" id="ayt-cog1-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="6">
                                    </div>
                                </div>
                            </div>

                            <!-- Fen Bilimleri (SAY) -->
                            <div class="card" style="padding: 1rem; background:rgba(0,0,0,0.15); grid-column: span 2;">
                                <div style="font-weight: 700; font-size: 0.85rem; margin-bottom: 0.5rem; color: var(--text);">Fen Bilimleri (40 Soru - SAY)</div>
                                <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem;">
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Fizik (14)</div>
                                        <input type="number" id="ayt-fizik-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="14">
                                        <input type="number" id="ayt-fizik-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="14">
                                    </div>
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Kimya (13)</div>
                                        <input type="number" id="ayt-kimya-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="13">
                                        <input type="number" id="ayt-kimya-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="13">
                                    </div>
                                    <div>
                                        <div style="font-size:0.7rem; color:var(--text-muted); text-align:center;">Biyoloji (13)</div>
                                        <input type="number" id="ayt-biyoloji-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="13">
                                        <input type="number" id="ayt-biyoloji-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="13">
                                    </div>
                                </div>
                            </div>

                            <!-- Sosyal Bilimler-2 (SÖZ) -->
                            <div class="card" style="padding: 1rem; background:rgba(0,0,0,0.15); grid-column: span 2;">
                                <div style="font-weight: 700; font-size: 0.85rem; margin-bottom: 0.5rem; color: var(--text);">Sosyal Bilimler-2 (40 Soru - SÖZ)</div>
                                <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem;">
                                    <div>
                                        <div style="font-size:0.65rem; color:var(--text-muted); text-align:center;">Tarih2(11)</div>
                                        <input type="number" id="ayt-tarih2-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="11">
                                        <input type="number" id="ayt-tarih2-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="11">
                                    </div>
                                    <div>
                                        <div style="font-size:0.65rem; color:var(--text-muted); text-align:center;">Coğ2(11)</div>
                                        <input type="number" id="ayt-cog2-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="11">
                                        <input type="number" id="ayt-cog2-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="11">
                                    </div>
                                    <div>
                                        <div style="font-size:0.65rem; color:var(--text-muted); text-align:center;">FelsG(12)</div>
                                        <input type="number" id="ayt-felsg-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="12">
                                        <input type="number" id="ayt-felsg-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="12">
                                    </div>
                                    <div>
                                        <div style="font-size:0.65rem; color:var(--text-muted); text-align:center;">Din2(6)</div>
                                        <input type="number" id="ayt-din2-d" class="form-input" style="padding: 0.5rem; text-align:center;" placeholder="D" min="0" max="6">
                                        <input type="number" id="ayt-din2-y" class="form-input" style="padding: 0.5rem; text-align:center; margin-top:0.3rem;" placeholder="Y" min="0" max="6">
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Canlı Hesaplama Ayrıntısı -->
                    <div id="calculated-results-panel" class="card" style="display: none; background: rgba(10,128,150,0.1); border: 1px solid var(--primary); margin-bottom: 1.5rem;">
                        <h4>Hesaplanan Net Detayları</h4>
                        <div class="target-comparison-grid" style="margin-top: 1rem;">
                            <div class="target-item-card" id="res-tyt-card">
                                <div class="target-title">TYT Toplam Net</div>
                                <div class="target-net" id="res-tyt-val" style="margin-top:0.5rem;">0.00</div>
                            </div>
                            <div class="target-item-card" id="res-say-card">
                                <div class="target-title">AYT Sayısal Net</div>
                                <div class="target-net" id="res-say-val" style="margin-top:0.5rem;">0.00</div>
                            </div>
                            <div class="target-item-card" id="res-ea-card">
                                <div class="target-title">AYT Eşit Ağırlık Net</div>
                                <div class="target-net" id="res-ea-val" style="margin-top:0.5rem;">0.00</div>
                            </div>
                            <div class="target-item-card" id="res-soz-card">
                                <div class="target-title">AYT Sözel Net</div>
                                <div class="target-net" id="res-soz-val" style="margin-top:0.5rem;">0.00</div>
                            </div>
                        </div>
                    </div>

                    <!-- Butonlar (Hesapla ve sonrasında Kaydet) -->
                    <div style="display:flex; gap: 1rem;">
                        <button type="button" id="btn-calculate-nets" class="btn-secondary" style="width: auto; padding: 0.8rem 2rem;"><i class="fa-solid fa-calculator"></i> Netleri Hesapla</button>
                        <button type="button" id="btn-save-nets" class="btn-primary" style="display: none; width: auto; padding: 0.8rem 3rem;"><i class="fa-solid fa-save"></i> Netleri Sisteme Kaydet</button>
                    </div>
                </div>
            </div>
        `;

        const selectExam = document.getElementById("select-net-input-exam");
        const formDetails = document.getElementById("net-input-form-details");
        const tytArea = document.getElementById("tyt-net-form-area");
        const aytArea = document.getElementById("ayt-net-form-area");
        const calcPanel = document.getElementById("calculated-results-panel");
        
        const btnCalc = document.getElementById("btn-calculate-nets");
        const btnSave = document.getElementById("btn-save-nets");

        // Kaydedilecek net verileri state'i
        let calculatedState = null;

        selectExam.addEventListener("change", (e) => {
            const examId = e.target.value;
            btnSave.style.display = "none";
            calcPanel.style.display = "none";

            if (!examId) {
                formDetails.style.display = "none";
                return;
            }

            formDetails.style.display = "block";
            const exam = allExams.find(ex => ex.id === examId);

            // Sınav türüne göre alanları aç
            if (exam.type.includes("TYT")) tytArea.style.display = "block";
            else tytArea.style.display = "none";

            if (exam.type.includes("AYT")) aytArea.style.display = "block";
            else aytArea.style.display = "none";

            // Eğer daha önceden net girilmişse, form alanlarını doldur! (Güncelleme Desteği)
            const prevRes = myResults.find(r => r.examId === examId);
            this.fillFormFields(prevRes, exam.type);
        });

        // HESAPLA BUTONU AKIŞI
        btnCalc.addEventListener("click", () => {
            const examId = selectExam.value;
            const exam = allExams.find(ex => ex.id === examId);
            if (!exam) return;

            const tytNets = {};
            const aytNets = {};

            const getVal = (idD, idY) => {
                const d = parseInt(document.getElementById(idD) ? document.getElementById(idD).value : 0) || 0;
                const y = parseInt(document.getElementById(idY) ? document.getElementById(idY).value : 0) || 0;
                const n = d - (y * 0.25);
                return { d, y, n };
            };

            // TYT Netlerini Hesapla
            if (exam.type.includes("TYT")) {
                const turkce = getVal("tyt-turkce-d", "tyt-turkce-y");
                const mat = getVal("tyt-mat-d", "tyt-mat-y");
                const tarih = getVal("tyt-tarih-d", "tyt-tarih-y");
                const cog = getVal("tyt-cografya-d", "tyt-cografya-y");
                const fels = getVal("tyt-felsefe-d", "tyt-felsefe-y");
                const din = getVal("tyt-din-d", "tyt-din-y");
                const fizik = getVal("tyt-fizik-d", "tyt-fizik-y");
                const kimya = getVal("tyt-kimya-d", "tyt-kimya-y");
                const biyoloji = getVal("tyt-biyoloji-d", "tyt-biyoloji-y");

                const totalTyt = turkce.n + mat.n + tarih.n + cog.n + fels.n + din.n + fizik.n + kimya.n + biyoloji.n;
                
                Object.assign(tytNets, {
                    turkce: turkce.n, mat: mat.n, tarih: tarih.n, cografya: cog.n, felsefe: fels.n, din: din.n,
                    fizik: fizik.n, kimya: kimya.n, biyoloji: biyoloji.n, total: totalTyt,
                    details: { turkce, mat, tarih, cografya, felsefe, din, fizik, kimya, biyoloji }
                });

                document.getElementById("res-tyt-val").innerText = totalTyt.toFixed(2);
                document.getElementById("res-tyt-card").style.display = "block";
            } else {
                document.getElementById("res-tyt-card").style.display = "none";
            }

            // AYT Netlerini Hesapla
            if (exam.type.includes("AYT")) {
                const mat = getVal("ayt-mat-d", "ayt-mat-y");
                const edebiyat = getVal("ayt-edebiyat-d", "ayt-edebiyat-y");
                const tarih1 = getVal("ayt-tarih1-d", "ayt-tarih1-y");
                const cog1 = getVal("ayt-cog1-d", "ayt-cog1-y");
                const tarih2 = getVal("ayt-tarih2-d", "ayt-tarih2-y");
                const cog2 = getVal("ayt-cog2-d", "ayt-cog2-y");
                const felsGrup = getVal("ayt-felsg-d", "ayt-felsg-y");
                const din = getVal("ayt-din2-d", "ayt-din2-y");
                const fizik = getVal("ayt-fizik-d", "ayt-fizik-y");
                const kimya = getVal("ayt-kimya-d", "ayt-kimya-y");
                const biyoloji = getVal("ayt-biyoloji-d", "ayt-biyoloji-y");

                // Alan Toplamları
                const say = mat.n + fizik.n + kimya.n + biyoloji.n;
                const ea = mat.n + edebiyat.n + tarih1.n + cog1.n;
                const soz = edebiyat.n + tarih1.n + cog1.n + tarih2.n + cog2.n + felsGrup.n + din.n;

                Object.assign(aytNets, {
                    mat: mat.n, edebiyat: edebiyat.n, tarih1: tarih1.n, cog1: cog1.n,
                    tarih2: tarih2.n, cog2: cog2.n, felsGrup: felsGrup.n, din: din.n,
                    fizik: fizik.n, kimya: kimya.n, biyoloji: biyoloji.n,
                    say, ea, soz,
                    details: { mat, edebiyat, tarih1, cog1, tarih2, cog2, felsGrup, din, fizik, kimya, biyoloji }
                });

                document.getElementById("res-say-val").innerText = say.toFixed(2);
                document.getElementById("res-ea-val").innerText = ea.toFixed(2);
                document.getElementById("res-soz-val").innerText = soz.toFixed(2);

                document.getElementById("res-say-card").style.display = "block";
                document.getElementById("res-ea-card").style.display = "block";
                document.getElementById("res-soz-card").style.display = "block";
            } else {
                document.getElementById("res-say-card").style.display = "none";
                document.getElementById("res-ea-card").style.display = "none";
                document.getElementById("res-soz-card").style.display = "none";
            }

            // Hesaplama panelini ve KAYDET butonunu göster!
            calcPanel.style.display = "block";
            btnSave.style.display = "block";
            
            // Kaydedilecek objeyi oluştur
            calculatedState = {
                studentId: this.currentUser.id,
                examId: examId,
                studentName: this.currentUser.name,
                tytNets,
                aytNets
            };
        });

        // KAYDET BUTONU AKIŞI
        btnSave.addEventListener("click", async () => {
            if (!calculatedState) return;

            const res = await dbService.saveExamResults(calculatedState);
            if (res.success) {
                alert("Deneme sınavı netleriniz başarıyla kaydedildi.");
                this.loadActiveTab();
            } else {
                alert("Hata: " + res.message);
            }
        });
    },

    fillFormFields(res, type) {
        if (!res) {
            // Formu sıfırla
            const inputs = document.querySelectorAll("#net-input-form-details input[type='number']");
            inputs.forEach(i => i.value = "");
            return;
        }

        const fill = (idD, idY, detailObj) => {
            const elD = document.getElementById(idD);
            const elY = document.getElementById(idY);
            if (elD && elY && detailObj) {
                elD.value = detailObj.d || 0;
                elY.value = detailObj.y || 0;
            }
        };

        if (type.includes("TYT") && res.tytNets && res.tytNets.details) {
            const d = res.tytNets.details;
            fill("tyt-turkce-d", "tyt-turkce-y", d.turkce);
            fill("tyt-mat-d", "tyt-mat-y", d.mat);
            fill("tyt-tarih-d", "tyt-tarih-y", d.tarih);
            fill("tyt-cografya-d", "tyt-cografya-y", d.cografya);
            fill("tyt-felsefe-d", "tyt-felsefe-y", d.felsefe);
            fill("tyt-din-d", "tyt-din-y", d.din);
            fill("tyt-fizik-d", "tyt-fizik-y", d.fizik);
            fill("tyt-kimya-d", "tyt-kimya-y", d.kimya);
            fill("tyt-biyoloji-d", "tyt-biyoloji-y", d.biyoloji);
        }

        if (type.includes("AYT") && res.aytNets && res.aytNets.details) {
            const d = res.aytNets.details;
            fill("ayt-mat-d", "ayt-mat-y", d.mat);
            fill("ayt-edebiyat-d", "ayt-edebiyat-y", d.edebiyat);
            fill("ayt-tarih1-d", "ayt-tarih1-y", d.tarih1);
            fill("ayt-cog1-d", "ayt-cog1-y", d.cog1);
            fill("ayt-tarih2-d", "ayt-tarih2-y", d.tarih2);
            fill("ayt-cog2-d", "ayt-cog2-y", d.cog2);
            fill("ayt-felsg-d", "ayt-felsg-y", d.felsGrup);
            fill("ayt-din2-d", "ayt-din2-y", d.din);
            fill("ayt-fizik-d", "ayt-fizik-y", d.fizik);
            fill("ayt-kimya-d", "ayt-kimya-y", d.kimya);
            fill("ayt-biyoloji-d", "ayt-biyoloji-y", d.biyoloji);
        }
    },

    // ============================================
    // 4. HAFTALIK DERS PROGRAMIM (Takvim)
    // ============================================
    async renderScheduleTab(container, allClasses) {
        const schedules = await dbService.getSchedules();

        // 1. Öğrenciye özel atanmış ders programı var mı bul
        let mySchedule = schedules.find(s => s.assignee_type === 'student' && s.assignee_id === this.currentUser.id);

        if (!mySchedule) {
            // 2. Öğrencinin dahil olduğu sınıflardan birinin programını bul
            const myClasses = allClasses.filter(c => c.studentIds.includes(this.currentUser.id));
            if (myClasses.length > 0) {
                mySchedule = schedules.find(s => s.assignee_type === 'class' && s.assignee_id === myClasses[0].id);
            }
        }

        container.innerHTML = `<div id="student-schedule-grid-container"></div>`;
        
        CalendarGridComponent.render(
            "student-schedule-grid-container",
            mySchedule,
            false // Sadece okuma modu (öğrenci programı düzenleyemez)
        );
    },

    // ============================================
    // 5. ÖDEVLERİM (Bildirim ve Yapıldı Akışı)
    // ============================================
    async renderHomeworkTab(container, allClasses) {
        const homeworks = await dbService.getHomeworks();
        const submissions = await dbService.getHomeworkSubmissions();
        const teachers = await dbService.getUsers();

        // Öğrencinin dahil olduğu sınıfları bul
        const myClasses = allClasses.filter(c => c.studentIds.includes(this.currentUser.id));
        const myClassIds = myClasses.map(c => c.id);

        // Öğrenciye atanan ödevleri filtrele
        const myHws = homeworks.filter(hw => {
            return hw.assignees.some(ass => {
                return (ass.type === 'class' && myClassIds.includes(ass.id)) ||
                       (ass.type === 'student' && ass.id === this.currentUser.id);
            });
        });

        // Teslim edilenlerin map'ini oluştur
        const mySubmissionsMap = {};
        submissions.filter(s => s.studentId === this.currentUser.id).forEach(s => {
            mySubmissionsMap[s.homeworkId] = s;
        });

        container.innerHTML = `
            <div class="card">
                <h4><i class="fa-solid fa-list-check" style="color: var(--primary-glow);"></i> Atanan Ödevleriniz (${myHws.length} Ödev)</h4>
                <div class="table-responsive" style="margin-top: 1rem;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Ödev Başlığı</th>
                                <th>Veren Öğretmen</th>
                                <th>Son Tarih</th>
                                <th style="text-align: center;">Durum</th>
                                <th style="text-align: right;">İşlem</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${myHws.map(hw => {
                                const teacher = teachers.find(t => t.id === hw.assigned_by) || { name: 'Öğretmen' };
                                const sub = mySubmissionsMap[hw.id];
                                const isCompleted = sub && sub.status === 'Completed';

                                let statusHtml = `<span class="study-log-tag" style="background:rgba(239,68,68,0.15); color:var(--error);">Bekliyor</span>`;
                                if (isCompleted) {
                                    statusHtml = `<span class="study-log-tag" style="background:rgba(16,185,129,0.15); color:var(--success);">Tamamlandı</span>`;
                                }

                                return `
                                    <tr>
                                        <td><strong>${hw.title}</strong></td>
                                        <td>${teacher.name}</td>
                                        <td>${new Date(hw.due_date).toLocaleDateString('tr-TR')}</td>
                                        <td style="text-align: center;">${statusHtml}</td>
                                        <td style="text-align: right;">
                                            <button class="btn-primary btn-open-hw-detail" data-id="${hw.id}" style="width: auto; padding: 0.4rem 1rem; font-size: 0.8rem;">
                                                <i class="fa-solid fa-circle-info"></i> Detay & ${isCompleted ? 'İncele' : 'Yaptım'}
                                            </button>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                            ${myHws.length === 0 ? `<tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:2rem;">Adınıza atanan ödev bulunmuyor.</td></tr>` : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        // Ödev Detay Modalı Dinleyicisi
        container.querySelectorAll(".btn-open-hw-detail").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                this.showHomeworkDetailModal(id, myHws, mySubmissionsMap);
            });
        });
    },

    showHomeworkDetailModal(hwId, myHws, mySubmissionsMap) {
        const hw = myHws.find(h => h.id === hwId);
        if (!hw) return;

        const sub = mySubmissionsMap[hw.id];
        const isCompleted = sub && sub.status === 'Completed';

        let modal = document.getElementById("hw-student-modal");
        if (modal) modal.remove();

        modal = document.createElement("div");
        modal.id = "hw-student-modal";
        modal.className = "modal-overlay";
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 550px;">
                <div class="modal-header">
                    <h3 class="modal-title">Ödev Detay Bilgisi</h3>
                    <button class="modal-close" onclick="document.getElementById('hw-student-modal').remove()">&times;</button>
                </div>
                <div style="margin-bottom: 1.5rem;">
                    <div style="font-size:0.75rem; color:var(--text-muted);">ÖDEV BAŞLIĞI</div>
                    <div style="font-weight: 700; font-size: 1.1rem; color:var(--primary-glow); margin-bottom: 1rem;">${hw.title}</div>
                    
                    <div style="font-size:0.75rem; color:var(--text-muted);">ÖDEV AÇIKLAMASI</div>
                    <div style="font-size: 0.9rem; line-height: 1.5; color: var(--text); background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 8px; margin-bottom: 1rem; white-space: pre-line;">${hw.description}</div>
                    
                    <div style="font-size:0.75rem; color:var(--text-muted);">SON TESLİM TARİHİ</div>
                    <div style="font-weight: 600; font-size: 0.9rem; margin-bottom: 1rem;">${new Date(hw.due_date).toLocaleDateString('tr-TR')}</div>
                </div>

                <form id="form-submit-homework">
                    <div class="form-group">
                        <label class="input-label">Yapılış Açıklaması / Tamamlanma Notu</label>
                        <textarea id="hw-submit-note" rows="3" class="form-textarea" placeholder="Ödevi nasıl yaptığınıza dair öğretmeninize not yazın..." ${isCompleted ? 'readonly' : 'required'}>${isCompleted ? sub.student_note : ''}</textarea>
                    </div>
                    ${!isCompleted ? `
                        <button type="submit" class="btn-primary" style="margin-top: 1rem;"><i class="fa-solid fa-check-double"></i> Ödevi Tamamladım (Yaptım)</button>
                    ` : `
                        <div class="alert-box success" style="margin-top: 1rem; justify-content: center;"><i class="fa-solid fa-circle-check"></i> Bu ödev ${new Date(sub.completion_date).toLocaleDateString('tr-TR')} tarihinde teslim edildi.</div>
                    `}
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        const form = document.getElementById("form-submit-homework");
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const note = document.getElementById("hw-submit-note").value.trim();

            await dbService.submitHomework(this.currentUser.id, hw.id, note);
            modal.remove();
            
            alert("Ödeviniz tamamlandı olarak kaydedildi.");
            this.loadActiveTab();
        });
    },

    // ============================================
    // 6. KİŞİSEL ANALİZ TABLOLARI
    // ============================================
    renderAnalysisTab(container, allResults, allExams) {
        const myResults = allResults.filter(r => r.studentId === this.currentUser.id);
        
        // Ortalamaları hesapla
        let totalTyt = 0, countTyt = 0;
        let totalTytTur = 0, countTytTur = 0;
        let totalTytMat = 0, countTytMat = 0;
        
        let totalSay = 0, countSay = 0;
        let totalEa = 0, countEa = 0;
        let totalSoz = 0, countSoz = 0;

        myResults.forEach(r => {
            if (r.tytNets && r.tytNets.total > 0) {
                totalTyt += r.tytNets.total;
                countTyt++;
                if (r.tytNets.turkce !== undefined) { totalTytTur += r.tytNets.turkce; countTytTur++; }
                if (r.tytNets.mat !== undefined) { totalTytMat += r.tytNets.mat; countTytMat++; }
            }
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

        container.innerHTML = `
            <!-- Kart Ortalamaları -->
            <div class="card-grid" style="margin-bottom: 2rem;">
                <div class="card" style="text-align: center;">
                    <div style="font-size:0.8rem; color:var(--text-muted); text-transform:uppercase;">Ortalama TYT Netiniz</div>
                    <div class="target-net" style="font-size: 2.2rem; margin-top: 0.5rem;">${avgTyt.toFixed(2)}</div>
                </div>
                <div class="card" style="text-align: center;">
                    <div style="font-size:0.8rem; color:var(--text-muted); text-transform:uppercase;">Ortalama AYT Sayısal</div>
                    <div class="target-net" style="font-size: 2.2rem; margin-top: 0.5rem; color: var(--success);">${avgSay.toFixed(2)}</div>
                </div>
                <div class="card" style="text-align: center;">
                    <div style="font-size:0.8rem; color:var(--text-muted); text-transform:uppercase;">Ortalama AYT Eşit Ağırlık</div>
                    <div class="target-net" style="font-size: 2.2rem; margin-top: 0.5rem; color: var(--warning);">${avgEa.toFixed(2)}</div>
                </div>
                <div class="card" style="text-align: center;">
                    <div style="font-size:0.8rem; color:var(--text-muted); text-transform:uppercase;">Ortalama AYT Sözel</div>
                    <div class="target-net" style="font-size: 2.2rem; margin-top: 0.5rem; color: var(--primary-glow);">${avgSoz.toFixed(2)}</div>
                </div>
            </div>

            <!-- TYT Başarı Analiz Tablosu -->
            <div class="card" style="margin-bottom: 2rem;">
                <h4><i class="fa-solid fa-table" style="color: var(--primary-glow);"></i> TYT Deneme Sonuç Analiz Tablosu</h4>
                <div class="table-responsive" style="margin-top: 1rem;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Sınav Adı</th>
                                <th>Tarih</th>
                                <th style="text-align: center;">Türkçe (40)</th>
                                <th style="text-align: center;">Mat (40)</th>
                                <th style="text-align: center;">Sosyal (20)</th>
                                <th style="text-align: center;">Fen (20)</th>
                                <th style="text-align: center; color: var(--primary-glow);">TYT Toplam (120)</th>
                            </tr>
                        </thead>
                        <tbody id="analysis-tyt-tbody">
                            <!-- JS ile dolacak -->
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- AYT Başarı Analiz Tablosu -->
            <div class="card">
                <h4><i class="fa-solid fa-table" style="color: var(--primary-glow);"></i> AYT Deneme Sonuç Analiz Tablosu</h4>
                <div class="table-responsive" style="margin-top: 1rem;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Sınav Adı</th>
                                <th>Tarih</th>
                                <th style="text-align: center;">Mat (40)</th>
                                <th style="text-align: center;">Fen (40)</th>
                                <th style="text-align: center;">Ed-Sos1 (40)</th>
                                <th style="text-align: center;">Sos-2 (40)</th>
                                <th style="text-align: center; color: var(--success);">AYT Say</th>
                                <th style="text-align: center; color: var(--warning);">AYT EA</th>
                                <th style="text-align: center; color: var(--primary-glow);">AYT Sözel</th>
                            </tr>
                        </thead>
                        <tbody id="analysis-ayt-tbody">
                            <!-- JS ile dolacak -->
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        // 1. TYT Tablosunu Doldur
        const tytTbody = document.getElementById("analysis-tyt-tbody");
        const tytExams = myResults.filter(r => r.tytNets && r.tytNets.total > 0).sort((a,b) => new Date(a.created_at) - new Date(b.created_at));

        let t_turkce = 0, t_mat = 0, t_sos = 0, t_fen = 0, t_tot = 0;

        tytExams.forEach(r => {
            const ex = allExams.find(e => e.id === r.examId) || { name: 'Sınav' };
            const d = r.tytNets;
            
            // Alt ders hesaplamaları
            const turkce = d.turkce || 0;
            const mat = d.mat || 0;
            const sosyal = (d.tarih || 0) + (d.cografya || 0) + (d.felsefe || 0) + (d.din || 0);
            const fen = (d.fizik || 0) + (d.kimya || 0) + (d.biyoloji || 0);

            // Kümülatif toplamlar (ortalama için)
            t_turkce += turkce; t_mat += mat; t_sos += sosyal; t_fen += fen; t_tot += d.total;

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${ex.name}</strong></td>
                <td>${new Date(r.created_at).toLocaleDateString('tr-TR')}</td>
                <td style="text-align: center;">${turkce.toFixed(2)}</td>
                <td style="text-align: center;">${mat.toFixed(2)}</td>
                <td style="text-align: center;">${sosyal.toFixed(2)}</td>
                <td style="text-align: center;">${fen.toFixed(2)}</td>
                <td style="text-align: center; font-weight:700; color: var(--primary-glow);">${d.total.toFixed(2)}</td>
            `;
            tytTbody.appendChild(tr);
        });

        // Ortalama Satırı Ekle
        if (tytExams.length > 0) {
            const trAvg = document.createElement("tr");
            trAvg.style.background = "rgba(0,173,181,0.07)";
            trAvg.style.fontWeight = "bold";
            trAvg.innerHTML = `
                <td colspan="2" style="color: var(--primary-glow);">ORTALAMA NET</td>
                <td style="text-align: center;">${(t_turkce / tytExams.length).toFixed(2)}</td>
                <td style="text-align: center;">${(t_mat / tytExams.length).toFixed(2)}</td>
                <td style="text-align: center;">${(t_sos / tytExams.length).toFixed(2)}</td>
                <td style="text-align: center;">${(t_fen / tytExams.length).toFixed(2)}</td>
                <td style="text-align: center; font-weight:800; color: var(--primary-glow); font-size: 1rem;">${(t_tot / tytExams.length).toFixed(2)}</td>
            `;
            tytTbody.appendChild(trAvg);
        } else {
            tytTbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:1.5rem;">Sınav neti bulunmuyor.</td></tr>`;
        }

        // 2. AYT Tablosunu Doldur
        const aytTbody = document.getElementById("analysis-ayt-tbody");
        const aytExams = myResults.filter(r => r.aytNets && (r.aytNets.say > 0 || r.aytNets.ea > 0 || r.aytNets.soz > 0)).sort((a,b) => new Date(a.created_at) - new Date(b.created_at));

        let a_mat = 0, a_fen = 0, a_sos1 = 0, a_sos2 = 0, a_say = 0, a_ea = 0, a_soz = 0;

        aytExams.forEach(r => {
            const ex = allExams.find(e => e.id === r.examId) || { name: 'Sınav' };
            const d = r.aytNets;

            // Alt ders hesaplamaları
            const mat = d.mat || 0;
            const fen = (d.fizik || 0) + (d.kimya || 0) + (d.biyoloji || 0);
            const sos1 = (d.edebiyat || 0) + (d.tarih1 || 0) + (d.cog1 || 0);
            const sos2 = (d.tarih2 || 0) + (d.cog2 || 0) + (d.felsGrup || 0) + (d.din || 0);

            a_mat += mat; a_fen += fen; a_sos1 += sos1; a_sos2 += sos2;
            a_say += d.say; a_ea += d.ea; a_soz += d.soz;

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${ex.name}</strong></td>
                <td>${new Date(r.created_at).toLocaleDateString('tr-TR')}</td>
                <td style="text-align: center;">${mat.toFixed(2)}</td>
                <td style="text-align: center;">${fen.toFixed(2)}</td>
                <td style="text-align: center;">${sos1.toFixed(2)}</td>
                <td style="text-align: center;">${sos2.toFixed(2)}</td>
                <td style="text-align: center; font-weight:600; color: var(--success);">${d.say > 0 ? d.say.toFixed(2) : '-'}</td>
                <td style="text-align: center; font-weight:600; color: var(--warning);">${d.ea > 0 ? d.ea.toFixed(2) : '-'}</td>
                <td style="text-align: center; font-weight:600; color: var(--primary-glow);">${d.soz > 0 ? d.soz.toFixed(2) : '-'}</td>
            `;
            aytTbody.appendChild(tr);
        });

        // Ortalama Satırı Ekle
        if (aytExams.length > 0) {
            const trAvg = document.createElement("tr");
            trAvg.style.background = "rgba(0,173,181,0.07)";
            trAvg.style.fontWeight = "bold";
            trAvg.innerHTML = `
                <td colspan="2" style="color: var(--primary-glow);">ORTALAMA NET</td>
                <td style="text-align: center;">${(a_mat / aytExams.length).toFixed(2)}</td>
                <td style="text-align: center;">${(a_fen / aytExams.length).toFixed(2)}</td>
                <td style="text-align: center;">${(a_sos1 / aytExams.length).toFixed(2)}</td>
                <td style="text-align: center;">${(a_sos2 / aytExams.length).toFixed(2)}</td>
                <td style="text-align: center; font-weight:700; color: var(--success);">${(a_say / aytExams.length).toFixed(2)}</td>
                <td style="text-align: center; font-weight:700; color: var(--warning);">${(a_ea / aytExams.length).toFixed(2)}</td>
                <td style="text-align: center; font-weight:700; color: var(--primary-glow);">${(a_soz / aytExams.length).toFixed(2)}</td>
            `;
            aytTbody.appendChild(trAvg);
        } else {
            aytTbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:var(--text-muted); padding:1.5rem;">Sınav neti bulunmuyor.</td></tr>`;
        }
    },

    // ============================================
    // 7. ŞİFRE DEĞİŞTİRME
    // ============================================
    renderPasswordTab(container) {
        container.innerHTML = `
            <div class="card" style="max-width: 500px; margin: 0 auto;">
                <h4><i class="fa-solid fa-key" style="color: var(--primary-glow);"></i> Şifre Değiştir</h4>
                <div id="pw-s-alert" class="alert-box success" style="display: none; margin-top: 1rem;"></div>
                <form id="form-student-change-password" style="margin-top: 1.5rem;">
                    <div class="form-group">
                        <label class="input-label">Mevcut Şifre</label>
                        <input type="password" id="pw-s-old" class="form-input" style="padding-left:1rem;" required>
                    </div>
                    <div class="form-group">
                        <label class="input-label">Yeni Şifre</label>
                        <input type="password" id="pw-s-new" class="form-input" style="padding-left:1rem;" required minlength="6">
                    </div>
                    <div class="form-group" style="margin-bottom: 1.5rem;">
                        <label class="input-label">Yeni Şifre (Tekrar)</label>
                        <input type="password" id="pw-s-new-confirm" class="form-input" style="padding-left:1rem;" required minlength="6">
                    </div>
                    <button type="submit" class="btn-primary">Şifreyi Güncelle</button>
                </form>
            </div>
        `;

        const form = document.getElementById("form-student-change-password");
        const alertBox = document.getElementById("pw-s-alert");

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            alertBox.style.display = "none";

            const oldPw = document.getElementById("pw-s-old").value;
            const newPw = document.getElementById("pw-s-new").value;
            const confirmPw = document.getElementById("pw-s-new-confirm").value;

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

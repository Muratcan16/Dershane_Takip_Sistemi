// Nobel Eğitim Kurumları - Öğretmen Kontrol Paneli Modülü
const TeacherPanelPage = {
    activeTab: 'students', // Varsayılan sekme: Sınıflarım & Öğrenciler
    currentUser: null,

    render(containerId, currentUser, onLogout) {
        this.currentUser = currentUser;
        const container = document.getElementById(containerId);
        if (!container) return;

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
                        <div class="user-avatar">OG</div>
                        <div class="user-info">
                            <div class="user-name">${currentUser.name}</div>
                            <div class="user-role">${currentUser.branch} Öğretmeni</div>
                        </div>
                    </div>
                    <ul class="sidebar-menu">
                        <li class="menu-item">
                            <a id="link-t-students" class="menu-link ${this.activeTab === 'students' ? 'active' : ''}">
                                <i class="fa-solid fa-users"></i> <span>Sınıflarım & Öğrenciler</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-t-search" class="menu-link ${this.activeTab === 'search' ? 'active' : ''}">
                                <i class="fa-solid fa-magnifying-glass"></i> <span>Öğrenci Arama</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-t-analysis" class="menu-link ${this.activeTab === 'analysis' ? 'active' : ''}">
                                <i class="fa-solid fa-chart-line"></i> <span>Sınıf Analizi</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-t-homework" class="menu-link ${this.activeTab === 'homework' ? 'active' : ''}">
                                <i class="fa-solid fa-book-open"></i> <span>Ödev Yönetimi</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-t-messages" class="menu-link ${this.activeTab === 'messages' ? 'active' : ''}">
                                <i class="fa-solid fa-comments"></i> <span>Sohbetler</span>
                            </a>
                        </li>
                        <li class="menu-item">
                            <a id="link-t-password" class="menu-link ${this.activeTab === 'password' ? 'active' : ''}">
                                <i class="fa-solid fa-key"></i> <span>Şifre Değiştir</span>
                            </a>
                        </li>
                    </ul>
                    <div class="sidebar-footer">
                        <button id="btn-t-logout" class="logout-btn">
                            <i class="fa-solid fa-right-from-bracket"></i> <span>Çıkış Yap</span>
                        </button>
                    </div>
                </div>

                <!-- Sağ İçerik Alanı -->
                <div class="main-content">
                    <div class="content-header">
                        <div class="content-title">
                            <h1 id="panel-t-title">Öğretmen Paneli</h1>
                            <p id="panel-t-subtitle">Nobel Eğitim Kurumları YKS Eğitim Takip Portalı</p>
                        </div>
                        <div style="font-size: 0.85rem; color: var(--text-muted);">
                            <i class="fa-regular fa-calendar-check"></i> <span id="current-t-date-display">8 Temmuz 2026</span>
                        </div>
                    </div>
                    
                    <!-- Dinamik Değişecek Alan -->
                    <div id="teacher-dynamic-content"></div>
                </div>
            </div>
        `;

        // Tarihi Güncelle
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById("current-t-date-display").innerText = new Date().toLocaleDateString('tr-TR', options);

        this.setupNavigation(onLogout);
        this.loadActiveTab();
    },

    setupNavigation(onLogout) {
        const links = {
            students: document.getElementById("link-t-students"),
            search: document.getElementById("link-t-search"),
            analysis: document.getElementById("link-t-analysis"),
            homework: document.getElementById("link-t-homework"),
            messages: document.getElementById("link-t-messages"),
            password: document.getElementById("link-t-password")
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

        document.getElementById("btn-t-logout").addEventListener("click", () => {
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

        const dynamicContent = document.getElementById("teacher-dynamic-content");
        const title = document.getElementById("panel-t-title");
        const subtitle = document.getElementById("panel-t-subtitle");

        dynamicContent.innerHTML = `<div class="spinner" style="margin: 3rem auto;"></div>`;

        const allUsers = await dbService.getUsers();
        const allClasses = await dbService.getClasses();
        const allExams = await dbService.getExams();
        const allResults = await dbService.getExamResults();
        const studyLogs = await dbService.getStudyLogs();

        // Öğretmenin atandığı sınıfları bul
        const myClasses = allClasses.filter(c => c.teacherIds.includes(this.currentUser.id));

        switch (this.activeTab) {
            case 'students':
                title.innerText = "Sınıflarım & Öğrenciler";
                subtitle.innerText = "Derslerine girdiğiniz sınıfların öğrenci listelerini inceleyin";
                this.renderStudentsTab(dynamicContent, allUsers, myClasses);
                break;
            case 'search':
                title.innerText = "Öğrenci Arama";
                subtitle.innerText = "Kendi sınıflarınızdaki öğrencileri arayın ve detaylarını takip edin";
                this.renderSearchTab(dynamicContent, allUsers, myClasses, allExams, allResults, studyLogs);
                break;
            case 'analysis':
                title.innerText = "Sınığ Başarı Analizleri";
                subtitle.innerText = "Sorumlu olduğunuz sınıfların net ortalamalarını toplu görüntüleyin";
                this.renderAnalysisTab(dynamicContent, allUsers, myClasses, allResults);
                break;
            case 'homework':
                title.innerText = "Ödev Yönetimi";
                subtitle.innerText = "Sınıf veya tekil öğrenci bazında ödev verin ve teslim raporlarını görün";
                this.renderHomeworkTab(dynamicContent, allUsers, myClasses);
                break;
            case 'messages':
                title.innerText = "Sohbet Odaları";
                subtitle.innerText = "Yöneticiler, öğretmenler ve öğrenciler ile anlık mesajlaşın";
                ChatAreaComponent.render("teacher-dynamic-content", this.currentUser, allUsers);
                break;
            case 'password':
                title.innerText = "Şifre Güncelleme";
                subtitle.innerText = "Sistem giriş şifrenizi güncelleyin";
                this.renderPasswordTab(dynamicContent);
                break;
        }
    },

    // ============================================
    // 1. SINIFLARIM & ÖĞRENCİLER
    // ============================================
    renderStudentsTab(container, allUsers, myClasses) {
        if (myClasses.length === 0) {
            container.innerHTML = `
                <div class="card" style="text-align:center; color: var(--text-muted); padding: 2rem;">
                    <i class="fa-solid fa-circle-info" style="font-size: 2.5rem; margin-bottom: 1rem; color: var(--primary);"></i>
                    <p>Herhangi bir sınıfa henüz öğretmen olarak atanmamışsınız. Lütfen yöneticinizle iletişime geçin.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="form-grid" style="grid-template-columns: 1fr; margin-bottom: 1.5rem;">
                <div class="form-group">
                    <label class="input-label">Dersine Girdiğiniz Sınıfı Seçin</label>
                    <select id="select-teacher-class" class="form-select">
                        <option value="">-- Sınıf Seçin --</option>
                        ${myClasses.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                    </select>
                </div>
            </div>

            <div class="card" id="teacher-students-card" style="display: none;">
                <h4 id="teacher-class-title">Sınıf Öğrencileri</h4>
                <div class="table-responsive" style="margin-top: 1rem;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Ad Soyad</th>
                                <th>11 Haneli ID (Kullanıcı Adı)</th>
                            </tr>
                        </thead>
                        <tbody id="teacher-students-table-body">
                            <!-- JS ile dolacak -->
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        const selectClass = document.getElementById("select-teacher-class");
        const studentsCard = document.getElementById("teacher-students-card");
        const tbody = document.getElementById("teacher-students-table-body");
        const classTitle = document.getElementById("teacher-class-title");

        selectClass.addEventListener("change", (e) => {
            const classId = e.target.value;
            if (!classId) {
                studentsCard.style.display = "none";
                return;
            }

            studentsCard.style.display = "block";
            const selectedClass = myClasses.find(c => c.id === classId);
            classTitle.innerHTML = `<i class="fa-solid fa-school" style="color: var(--primary-glow);"></i> ${selectedClass.name} Öğrenci Listesi (${selectedClass.studentIds.length} Öğrenci)`;

            tbody.innerHTML = "";
            const classStudents = allUsers.filter(u => selectedClass.studentIds.includes(u.id));

            if (classStudents.length === 0) {
                tbody.innerHTML = `<tr><td colspan="2" style="text-align:center; color:var(--text-muted);">Sınıfa atanmış öğrenci bulunmuyor.</td></tr>`;
                return;
            }

            classStudents.forEach(s => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><strong>${s.name}</strong></td>
                    <td><code>${s.id}</code></td>
                `;
                tbody.appendChild(tr);
            });
        });
    },

    // ============================================
    // 2. ÖĞRENCİ ARAMA (Yönetici Paneliyle Aynı Raporlama)
    // ============================================
    renderSearchTab(container, allUsers, myClasses, allExams, allResults, studyLogs) {
        // Sadece öğretmenin dersine girdiği sınıflardaki öğrencileri filtrele
        const myStudentIds = new Set();
        myClasses.forEach(c => c.studentIds.forEach(id => myStudentIds.add(id)));
        const myStudents = allUsers.filter(u => myStudentIds.has(u.id));

        container.innerHTML = `
            <div class="search-container">
                <i class="fa-solid fa-magnifying-glass"></i>
                <input type="text" id="input-t-student-search" class="search-input" placeholder="Sınıflarınızdaki öğrencileri arayın...">
            </div>

            <div class="card" id="t-student-search-results-card" style="margin-bottom: 2rem;">
                <h4>Sınıflarınızdaki Öğrenciler</h4>
                <div class="table-responsive" style="margin-top: 1rem; border: none;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Öğrenci Adı</th>
                                <th>11 Haneli ID</th>
                                <th>Sınıfı</th>
                                <th style="text-align: right;">İşlem</th>
                            </tr>
                        </thead>
                        <tbody id="t-student-search-table-body">
                            <!-- JS ile süzülecektir -->
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Öğrenci Detay Rapor Alanı -->
            <div id="t-student-detail-tracking-area" style="display: none;">
                <!-- Dinamik Rapor Çizilecek -->
            </div>
        `;

        const searchBody = document.getElementById("t-student-search-table-body");
        const detailArea = document.getElementById("t-student-detail-tracking-area");

        const renderSearchResults = (query = "") => {
            searchBody.innerHTML = "";
            const filtered = myStudents.filter(s => s.name.toLowerCase().includes(query.toLowerCase()));

            if (filtered.length === 0) {
                searchBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">Öğrenci bulunamadı.</td></tr>`;
                return;
            }

            filtered.forEach(s => {
                const sClasses = myClasses.filter(c => c.studentIds.includes(s.id));
                const classNames = sClasses.map(c => c.name).join(', ') || 'Sınıfsız';

                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><strong>${s.name}</strong></td>
                    <td><code>${s.id}</code></td>
                    <td><span class="study-log-tag" style="background: rgba(255,255,255,0.05); color: var(--text-muted); font-size: 0.75rem;">${classNames}</span></td>
                    <td style="text-align: right;">
                        <button class="btn-primary btn-t-select-student" data-id="${s.id}" style="width: auto; padding: 0.4rem 1rem; font-size: 0.8rem;">
                            <i class="fa-solid fa-eye"></i> Raporu Gör
                        </button>
                    </td>
                `;

                tr.querySelector(".btn-t-select-student").addEventListener("click", () => {
                    this.showStudentDetailView(s.id, allUsers, myClasses, allExams, allResults, studyLogs);
                });

                searchBody.appendChild(tr);
            });
        };

        renderSearchResults();

        // Dinle
        document.getElementById("input-t-student-search").addEventListener("input", (e) => {
            renderSearchResults(e.target.value);
            detailArea.style.display = "none";
        });
    },

    async showStudentDetailView(studentId, allUsers, myClasses, allExams, allResults, studyLogs) {
        const student = allUsers.find(u => u.id === studentId);
        const detailArea = document.getElementById("t-student-detail-tracking-area");
        if (!student || !detailArea) return;

        detailArea.style.display = "block";
        detailArea.scrollIntoView({ behavior: 'smooth' });

        detailArea.innerHTML = `
            <div style="border-top: 2px solid var(--border); padding-top: 2rem; margin-top: 1rem;">
                <div style="display:flex; justify-content: space-between; align-items:center; margin-bottom: 1.5rem;">
                    <h3><i class="fa-solid fa-chart-line" style="color: var(--primary-glow);"></i> Öğrenci Rapor Kartı: ${student.name}</h3>
                    <button class="btn-secondary" onclick="document.getElementById('t-student-detail-tracking-area').style.display='none'"><i class="fa-solid fa-times"></i> Kapat</button>
                </div>

                <!-- Hedef vs Ortalama -->
                <div id="t-detail-student-target-card-container" style="margin-bottom: 2rem;"></div>

                <div class="card-grid" style="grid-template-columns: 1fr 1fr;">
                    <!-- Çalışma Günlüğü -->
                    <div class="card">
                        <h4><i class="fa-solid fa-clock-rotate-left"></i> Ders Çalışma Günlüğü</h4>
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
                                    ${studyLogs.filter(l => l.studentId === student.id).length === 0 ? `<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:1.5rem;">Çalışma kaydı bulunmuyor.</td></tr>` : ''}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Deneme Sonuçları -->
                    <div class="card">
                        <h4><i class="fa-solid fa-trophy"></i> Deneme Sınavı Netleri</h4>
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

                <!-- Ders Programı Görünümü -->
                <div id="t-detail-student-schedule-container" style="margin-top: 2rem;"></div>
            </div>
        `;

        // Hedef kartını çiz (Öğretmen hedefleri güncelleyemez, sadece okur)
        TargetCardComponent.render("t-detail-student-target-card-container", student, allResults);

        // Ders Programını Çiz
        const schedules = await dbService.getSchedules();
        let sData = schedules.find(s => s.assignee_type === 'student' && s.assignee_id === student.id);
        
        if (!sData) {
            const sClasses = myClasses.filter(c => c.studentIds.includes(student.id));
            if (sClasses.length > 0) {
                sData = schedules.find(s => s.assignee_type === 'class' && s.assignee_id === sClasses[0].id);
            }
        }

        CalendarGridComponent.render("t-detail-student-schedule-container", sData, false);
    },

    // ============================================
    // 3. SINIF BAŞARI ANALİZİ
    // ============================================
    renderAnalysisTab(container, allUsers, myClasses, allResults) {
        if (myClasses.length === 0) {
            container.innerHTML = `<div class="card" style="text-align:center; color: var(--text-muted); padding:2rem;">Sınıfınız bulunmuyor.</div>`;
            return;
        }

        container.innerHTML = `
            <div class="form-grid" style="grid-template-columns: 1fr; margin-bottom: 1.5rem;">
                <div class="form-group">
                    <label class="input-label">Sınıf Seçin</label>
                    <select id="select-t-analysis-class" class="form-select">
                        <option value="">-- Sınıf Seçin --</option>
                        ${myClasses.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                    </select>
                </div>
            </div>

            <div class="card" id="t-class-analysis-card" style="display: none;">
                <h4 id="t-class-analysis-title">Sınıf Ortalamaları</h4>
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
                        <tbody id="t-class-analysis-tbody">
                            <!-- JS ile dolacak -->
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        const selectClass = document.getElementById("select-t-analysis-class");
        const analysisCard = document.getElementById("t-class-analysis-card");
        const tbody = document.getElementById("t-class-analysis-tbody");
        const cardTitle = document.getElementById("t-class-analysis-title");

        selectClass.addEventListener("change", (e) => {
            const classId = e.target.value;
            if (!classId) {
                analysisCard.style.display = "none";
                return;
            }

            analysisCard.style.display = "block";
            const selectedClass = myClasses.find(c => c.id === classId);
            cardTitle.innerHTML = `<i class="fa-solid fa-chart-bar" style="color: var(--primary-glow);"></i> ${selectedClass.name} Ortalama Net Başarı Analizi`;

            tbody.innerHTML = "";
            const classStudents = allUsers.filter(u => selectedClass.studentIds.includes(u.id));

            if (classStudents.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:1.5rem;">Sınıfta öğrenci bulunmuyor.</td></tr>`;
                return;
            }

            classStudents.forEach(student => {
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
        });
    },

    // ============================================
    // 4. ÖDEV YÖNETİMİ
    // ============================================
    async renderHomeworkTab(container, allUsers, myClasses) {
        const homeworks = await dbService.getHomeworks();
        const submissions = await dbService.getHomeworkSubmissions();
        const students = allUsers.filter(u => u.role === 'student');

        // Sadece bu öğretmenin verdiği ödevleri filtrele
        const myHomeworks = homeworks.filter(h => h.assigned_by === this.currentUser.id);

        container.innerHTML = `
            <div class="card-grid">
                <!-- Sol: Yeni Ödev Ver -->
                <div class="card">
                    <h4><i class="fa-solid fa-pen-nib" style="color: var(--primary-glow);"></i> Yeni Ödev Atama</h4>
                    <form id="form-add-homework" style="margin-top: 1rem;">
                        <div class="form-group">
                            <label class="input-label">Ödev Başlığı</label>
                            <input type="text" id="hw-title-input" class="form-input" style="padding-left:1rem;" placeholder="Örn: Limit ve Süreklilik Karma Test" required>
                        </div>
                        <div class="form-group">
                            <label class="input-label">Ödev Detaylı Açıklaması</label>
                            <textarea id="hw-desc-input" rows="3" class="form-textarea" placeholder="Ödev içeriğini yazın..." required></textarea>
                        </div>
                        <div class="form-grid" style="grid-template-columns: 1fr 1fr;">
                            <div class="form-group">
                                <label class="input-label">Hedef Kitle Türü</label>
                                <select id="hw-assignee-type-select" class="form-select">
                                    <option value="class">Sınıf Bazında</option>
                                    <option value="student">Tekil Öğrenci</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="input-label">Son Teslim Tarihi</label>
                                <input type="date" id="hw-date-input" class="form-input" style="padding: 0.75rem;" required>
                            </div>
                        </div>

                        <!-- Dinamik Hedef Kitle Seçimi -->
                        <div class="form-group" id="hw-target-class-group">
                            <label class="input-label">Sınıf Seçin</label>
                            <select id="hw-target-class-select" class="form-select">
                                ${myClasses.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group" id="hw-target-student-group" style="display: none;">
                            <label class="input-label">Öğrenci Seçin</label>
                            <select id="hw-target-student-select" class="form-select">
                                <!-- JS ile dolacak -->
                            </select>
                        </div>

                        <button type="submit" class="btn-primary" style="margin-top: 0.5rem;">Ödevi Gönder</button>
                    </form>
                </div>

                <!-- Sağ: Atanan Ödevler ve Tamamlanma Raporu -->
                <div class="card" style="grid-column: span 2;">
                    <h4><i class="fa-solid fa-list-check"></i> Atadığınız Ödevler Listesi (${myHomeworks.length})</h4>
                    <p style="font-size:0.75rem; color:var(--text-muted); margin-bottom: 1rem;">Detaylı tamamlama raporu ve öğrenci notlarını görmek için ödeve tıklayın.</p>
                    <div class="table-responsive">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Ödev Başlığı</th>
                                    <th>Son Tarih</th>
                                    <th>Kime Atandı</th>
                                    <th style="text-align: center;">Teslim Durumu</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${myHomeworks.map(hw => {
                                    // Sorumlu olan toplam öğrenci sayısını bul
                                    let totalAssignees = 0;
                                    let completedCount = 0;

                                    hw.assignees.forEach(ass => {
                                        if (ass.type === 'class') {
                                            const cls = myClasses.find(c => c.id === ass.id);
                                            if (cls) {
                                                totalAssignees += cls.studentIds.length;
                                                // O sınıftaki öğrencilerden bu ödevi teslim edenler
                                                completedCount += submissions.filter(s => s.homeworkId === hw.id && cls.studentIds.includes(s.studentId)).length;
                                            }
                                        } else {
                                            totalAssignees += 1;
                                            completedCount += submissions.filter(s => s.homeworkId === hw.id && s.studentId === ass.id).length;
                                        }
                                    });

                                    const targetNames = hw.assignees.map(ass => {
                                        if (ass.type === 'class') {
                                            const cls = myClasses.find(c => c.id === ass.id);
                                            return cls ? cls.name : 'Sınıf';
                                        } else {
                                            const std = students.find(s => s.id === ass.id);
                                            return std ? std.name : 'Öğrenci';
                                        }
                                    }).join(', ');

                                    return `
                                        <tr>
                                            <td>
                                                <a class="btn-open-hw-report" data-id="${hw.id}" style="color: var(--primary-glow); font-weight:700; cursor:pointer; text-decoration: underline;">
                                                    ${hw.title}
                                                </a>
                                            </td>
                                            <td>${new Date(hw.due_date).toLocaleDateString('tr-TR')}</td>
                                            <td><span class="study-log-tag" style="background: rgba(255,255,255,0.05); color: var(--text-muted); font-size: 0.75rem;">${targetNames}</span></td>
                                            <td style="text-align: center;">
                                                <span class="study-log-tag" style="background: rgba(16, 185, 129, 0.15); color: var(--success);">
                                                    ${completedCount} / ${totalAssignees} Tamamlandı
                                                </span>
                                            </td>
                                        </tr>
                                    `;
                                }).join('')}
                                ${myHomeworks.length === 0 ? `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Henüz ödev atamamışsınız.</td></tr>` : ''}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        // Son teslim tarihini bugün + 3 gün yap varsayılan
        const dateInput = document.getElementById("hw-date-input");
        if (dateInput) {
            const threeDaysLater = new Date();
            threeDaysLater.setDate(threeDaysLater.getDate() + 3);
            dateInput.value = threeDaysLater.toISOString().split('T')[0];
        }

        // Öğretmenin sınıflarındaki öğrencileri seçme alanını doldur
        const myStudentIds = new Set();
        myClasses.forEach(c => c.studentIds.forEach(id => myStudentIds.add(id)));
        const myStudents = students.filter(s => myStudentIds.has(s.id));
        
        const studSelect = document.getElementById("hw-target-student-select");
        studSelect.innerHTML = myStudents.map(s => `<option value="${s.id}">${s.name}</option>`).join('');

        // Hedef kitle türü değişim dinle
        const assigneeType = document.getElementById("hw-assignee-type-select");
        const classGroup = document.getElementById("hw-target-class-group");
        const studentGroup = document.getElementById("hw-target-student-group");

        assigneeType.addEventListener("change", (e) => {
            if (e.target.value === 'class') {
                classGroup.style.display = "block";
                studentGroup.style.display = "none";
            } else {
                classGroup.style.display = "none";
                studentGroup.style.display = "block";
            }
        });

        // Ödev Ekle submit
        const addHwForm = document.getElementById("form-add-homework");
        addHwForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const title = document.getElementById("hw-title-input").value.trim();
            const description = document.getElementById("hw-desc-input").value.trim();
            const dueDate = document.getElementById("hw-date-input").value;
            const type = assigneeType.value;
            
            let targetId = "";
            if (type === 'class') {
                targetId = document.getElementById("hw-target-class-select").value;
            } else {
                targetId = document.getElementById("hw-target-student-select").value;
            }

            if (!targetId) {
                alert("Lütfen geçerli bir hedef kitle seçin.");
                return;
            }

            await dbService.addHomework(title, description, dueDate, this.currentUser.id, [{ type, id: targetId }]);
            alert("Ödev başarıyla atandı ve öğrenci ekranlarına bildirim gönderildi.");
            this.loadActiveTab();
        });

        // Ödev Rapor Modalı Aç
        container.querySelectorAll(".btn-open-hw-report").forEach(btn => {
            btn.addEventListener("click", () => {
                const hwId = btn.getAttribute("data-id");
                this.showHomeworkReportModal(hwId, myHomeworks, submissions, students, myClasses);
            });
        });
    },

    showHomeworkReportModal(hwId, myHomeworks, submissions, students, myClasses) {
        const hw = myHomeworks.find(h => h.id === hwId);
        if (!hw) return;

        let modal = document.getElementById("hw-report-modal");
        if (modal) modal.remove();

        modal = document.createElement("div");
        modal.id = "hw-report-modal";
        modal.className = "modal-overlay";
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 800px; width: 95%;">
                <div class="modal-header">
                    <div>
                        <h3 class="modal-title"><i class="fa-solid fa-list-check" style="color: var(--primary-glow);"></i> Ödev Tamamlanma Raporu</h3>
                        <p style="font-size:0.8rem; color:var(--text-muted); margin-top:0.2rem;">${hw.title}</p>
                    </div>
                    <button class="modal-close" onclick="document.getElementById('hw-report-modal').remove()">&times;</button>
                </div>
                
                <div class="table-responsive">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Öğrenci Adı</th>
                                <th>Sınıfı</th>
                                <th style="text-align: center;">Durum</th>
                                <th>Teslim Tarihi</th>
                                <th>Öğrenci Notu / Açıklaması</th>
                            </tr>
                        </thead>
                        <tbody id="hw-report-tbody">
                            <!-- JS ile dolacak -->
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Bu ödeve tabi olan öğrencileri listele
        const tbody = document.getElementById("hw-report-tbody");
        tbody.innerHTML = "";

        let assignedStudents = [];
        hw.assignees.forEach(ass => {
            if (ass.type === 'class') {
                const cls = myClasses.find(c => c.id === ass.id);
                if (cls) {
                    const clsStudents = students.filter(s => cls.studentIds.includes(s.id));
                    clsStudents.forEach(s => {
                        if (!assignedStudents.some(as => as.id === s.id)) {
                            assignedStudents.push({ ...s, className: cls.name });
                        }
                    });
                }
            } else {
                const std = students.find(s => s.id === ass.id);
                if (std && !assignedStudents.some(as => as.id === std.id)) {
                    assignedStudents.push({ ...std, className: 'Özel Atama' });
                }
            }
        });

        assignedStudents.forEach(student => {
            const sub = submissions.find(s => s.homeworkId === hw.id && s.studentId === student.id);
            const isCompleted = sub && sub.status === 'Completed';

            let statusDisplay = `<span class="study-log-tag" style="background:rgba(239,68,68,0.15); color:var(--error);">Yapılmadı</span>`;
            let dateDisplay = "-";
            let noteDisplay = "-";

            if (isCompleted) {
                statusDisplay = `<span class="study-log-tag" style="background:rgba(16,185,129,0.15); color:var(--success);">Tamamlandı</span>`;
                dateDisplay = new Date(sub.completion_date).toLocaleDateString('tr-TR');
                noteDisplay = sub.student_note || `<em style="color:var(--text-muted);">Açıklama girilmedi.</em>`;
            }

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${student.name}</strong></td>
                <td><span class="study-log-tag" style="background:rgba(255,255,255,0.05); color:var(--text-muted); font-size:0.75rem;">${student.className}</span></td>
                <td style="text-align: center;">${statusDisplay}</td>
                <td>${dateDisplay}</td>
                <td style="max-width: 250px; font-size: 0.8rem; word-break: break-word;">${noteDisplay}</td>
            `;
            tbody.appendChild(tr);
        });
    },

    // ============================================
    // 5. ŞİFRE DEĞİŞTİRME
    // ============================================
    renderPasswordTab(container) {
        container.innerHTML = `
            <div class="card" style="max-width: 500px; margin: 0 auto;">
                <h4><i class="fa-solid fa-key" style="color: var(--primary-glow);"></i> Şifre Değiştir</h4>
                <div id="pw-t-alert" class="alert-box success" style="display: none; margin-top: 1rem;"></div>
                <form id="form-teacher-change-password" style="margin-top: 1.5rem;">
                    <div class="form-group">
                        <label class="input-label">Mevcut Şifre</label>
                        <input type="password" id="pw-t-old" class="form-input" style="padding-left:1rem;" required>
                    </div>
                    <div class="form-group">
                        <label class="input-label">Yeni Şifre</label>
                        <input type="password" id="pw-t-new" class="form-input" style="padding-left:1rem;" required minlength="6">
                    </div>
                    <div class="form-group" style="margin-bottom: 1.5rem;">
                        <label class="input-label">Yeni Şifre (Tekrar)</label>
                        <input type="password" id="pw-t-new-confirm" class="form-input" style="padding-left:1rem;" required minlength="6">
                    </div>
                    <button type="submit" class="btn-primary">Şifreyi Güncelle</button>
                </form>
            </div>
        `;

        const form = document.getElementById("form-teacher-change-password");
        const alertBox = document.getElementById("pw-t-alert");

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            alertBox.style.display = "none";

            const oldPw = document.getElementById("pw-t-old").value;
            const newPw = document.getElementById("pw-t-new").value;
            const confirmPw = document.getElementById("pw-t-new-confirm").value;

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

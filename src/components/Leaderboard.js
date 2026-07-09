// Nobel Eğitim Kurumları - Ortak Deneme Sıralaması (Leaderboard) Modalı
const LeaderboardComponent = {
    show(examId, exams, results, users, classes) {
        const exam = exams.find(e => e.id === examId);
        if (!exam) return;

        // Arayüzde açık modal varsa kapat
        let modal = document.getElementById("leaderboard-modal");
        if (modal) modal.remove();

        modal = document.createElement("div");
        modal.id = "leaderboard-modal";
        modal.className = "modal-overlay";
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 900px; width: 95%;">
                <div class="modal-header">
                    <div>
                        <h3 class="modal-title"><i class="fa-solid fa-trophy" style="color: var(--warning);"></i> Deneme Sıralama Listesi</h3>
                        <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.2rem;">${exam.name} (${exam.date})</p>
                    </div>
                    <button class="modal-close" onclick="document.getElementById('leaderboard-modal').remove()">&times;</button>
                </div>
                
                <!-- Sıralama Türü Sekmeleri -->
                <div class="login-tabs" style="margin-bottom: 1.5rem; max-width: 500px;">
                    <button id="tab-lead-tyt" class="login-tab active">TYT</button>
                    <button id="tab-lead-say" class="login-tab">Sayısal</button>
                    <button id="tab-lead-ea" class="login-tab">Eşit Ağırlık</button>
                    <button id="tab-lead-soz" class="login-tab">Sözel</button>
                </div>

                <div class="table-responsive">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th style="width: 70px; text-align: center;">Sıra</th>
                                <th>Öğrenci Adı</th>
                                <th>Sınıfları</th>
                                <th style="text-align: center;" id="header-tyt-net">TYT Net</th>
                                <th style="text-align: center;" id="header-say-net">AYT Say</th>
                                <th style="text-align: center;" id="header-ea-net">AYT EA</th>
                                <th style="text-align: center;" id="header-soz-net">AYT Sözel</th>
                            </tr>
                        </thead>
                        <tbody id="leaderboard-table-body">
                            <!-- JS ile doldurulacaktır -->
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // 1. O Sınava Ait Sonuçları Filtrele
        const examResults = results.filter(r => r.examId === examId);

        // 2. Öğrencilerin Sınıflarını ve Bilgilerini Eşleştir
        const leaderboardData = examResults.map(r => {
            const student = users.find(u => u.id === r.studentId) || {};
            
            // Öğrencinin dahil olduğu sınıfları bul
            const studentClasses = classes.filter(c => c.studentIds.includes(r.studentId));
            const classNames = studentClasses.map(c => c.name).join(', ') || 'Sınıfsız';

            return {
                studentId: r.studentId,
                name: r.studentName || student.name || 'Bilinmeyen Öğrenci',
                classes: classNames,
                tyt: (r.tytNets && r.tytNets.total !== undefined) ? r.tytNets.total : 0,
                say: (r.aytNets && r.aytNets.say !== undefined) ? r.aytNets.say : 0,
                ea: (r.aytNets && r.aytNets.ea !== undefined) ? r.aytNets.ea : 0,
                soz: (r.aytNets && r.aytNets.soz !== undefined) ? r.aytNets.soz : 0
            };
        });

        let currentSortField = "tyt"; // Varsayılan sıralama türü: TYT

        const renderLeaderboard = () => {
            const tbody = document.getElementById("leaderboard-table-body");
            if (!tbody) return;

            tbody.innerHTML = "";

            if (leaderboardData.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color: var(--text-muted); padding: 2rem;">Bu deneme sınavı için henüz net girilmemiştir.</td></tr>`;
                return;
            }

            // Sırala (Büyükten küçüğe)
            leaderboardData.sort((a, b) => b[currentSortField] - a[currentSortField]);

            leaderboardData.forEach((row, index) => {
                const tr = document.createElement("tr");
                
                // İlk 3'e kupa/derece rengi ver
                let rankDisplay = index + 1;
                if (index === 0) rankDisplay = `<i class="fa-solid fa-medal" style="color: #FFD700; font-size:1.1rem;"></i>`;
                else if (index === 1) rankDisplay = `<i class="fa-solid fa-medal" style="color: #C0C0C0; font-size:1.1rem;"></i>`;
                else if (index === 2) rankDisplay = `<i class="fa-solid fa-medal" style="color: #CD7F32; font-size:1.1rem;"></i>`;

                // Aktif sıralama sütununu kalın yap
                const isTytActive = currentSortField === 'tyt' ? 'font-weight: bold; color: var(--primary-glow);' : '';
                const isSayActive = currentSortField === 'say' ? 'font-weight: bold; color: var(--primary-glow);' : '';
                const isEaActive = currentSortField === 'ea' ? 'font-weight: bold; color: var(--primary-glow);' : '';
                const isSozActive = currentSortField === 'soz' ? 'font-weight: bold; color: var(--primary-glow);' : '';

                tr.innerHTML = `
                    <td style="text-align: center;">${rankDisplay}</td>
                    <td><strong>${row.name}</strong></td>
                    <td><span class="study-log-tag" style="background: rgba(255,255,255,0.05); color: var(--text-muted); font-size: 0.75rem;">${row.classes}</span></td>
                    <td style="text-align: center; ${isTytActive}">${row.tyt.toFixed(2)}</td>
                    <td style="text-align: center; ${isSayActive}">${row.say.toFixed(2)}</td>
                    <td style="text-align: center; ${isEaActive}">${row.ea.toFixed(2)}</td>
                    <td style="text-align: center; ${isSozActive}">${row.soz.toFixed(2)}</td>
                `;
                tbody.appendChild(tr);
            });
        };

        renderLeaderboard();

        // Sekme Olay Dinleyicileri
        const tabs = {
            tyt: document.getElementById("tab-lead-tyt"),
            say: document.getElementById("tab-lead-say"),
            ea: document.getElementById("tab-lead-ea"),
            soz: document.getElementById("tab-lead-soz")
        };

        const deactivateAllTabs = () => {
            Object.values(tabs).forEach(t => {
                if (t) t.classList.remove("active");
            });
        };

        if (tabs.tyt) {
            tabs.tyt.addEventListener("click", () => {
                deactivateAllTabs();
                tabs.tyt.classList.add("active");
                currentSortField = "tyt";
                renderLeaderboard();
            });
        }
        if (tabs.say) {
            tabs.say.addEventListener("click", () => {
                deactivateAllTabs();
                tabs.say.classList.add("active");
                currentSortField = "say";
                renderLeaderboard();
            });
        }
        if (tabs.ea) {
            tabs.ea.addEventListener("click", () => {
                deactivateAllTabs();
                tabs.ea.classList.add("active");
                currentSortField = "ea";
                renderLeaderboard();
            });
        }
        if (tabs.soz) {
            tabs.soz.addEventListener("click", () => {
                deactivateAllTabs();
                tabs.soz.classList.add("active");
                currentSortField = "soz";
                renderLeaderboard();
            });
        }
    }
};

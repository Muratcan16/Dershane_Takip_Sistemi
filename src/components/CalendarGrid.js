// Nobel Eğitim Kurumları - Haftalık Ders Programı / Takvim Grid Bileşeni
const CalendarGridComponent = {
    standardHours: [
        "09:00 - 10:30",
        "11:00 - 12:30",
        "13:30 - 15:00",
        "15:30 - 17:00",
        "17:30 - 19:00"
    ],
    daysOfWeek: ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"],

    render(containerId, scheduleData = null, isAdminOrTeacher = false, onSaveCallback = null, assigneeId = null, assigneeType = null) {
        const container = document.getElementById(containerId);
        if (!container) return;

        // Program verisini harita biçimine getir
        const program = (scheduleData && scheduleData.program_data) ? scheduleData.program_data : {};

        let html = `
            <div class="card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                    <h3><i class="fa-solid fa-calendar-days" style="color: var(--primary-glow);"></i> Haftalık Ders Programı</h3>
                    ${(isAdminOrTeacher && onSaveCallback) ? `
                        <button id="btn-edit-schedule" class="btn-primary" style="padding: 0.5rem 1rem; font-size: 0.85rem; width: auto;">
                            <i class="fa-solid fa-calendar-plus"></i> Programı Düzenle
                        </button>
                    ` : ''}
                </div>
                <div class="calendar-wrapper">
                    <!-- Takvim Başlığı (Günler) -->
                    <div class="calendar-header">
                        <div class="calendar-day-label" style="background: rgba(10, 128, 150, 0.1); color: var(--primary-glow);">Saat</div>
                        ${this.daysOfWeek.map(day => `<div class="calendar-day-label">${day}</div>`).join('')}
                    </div>
                    <!-- Takvim Gövdesi (Saatler ve Hücreler) -->
                    <div class="calendar-body">
                        ${this.standardHours.map(hour => {
                            return `
                                <div class="calendar-row">
                                    <div class="calendar-hour-cell">${hour}</div>
                                    ${this.daysOfWeek.map(day => {
                                        // Bu gün ve saatte ders var mı bul
                                        const dayLessons = program[day] || [];
                                        const lessonObj = dayLessons.find(l => l.time === hour);
                                        
                                        return `
                                            <div class="calendar-cell">
                                                ${lessonObj ? `
                                                    <div class="schedule-item">
                                                        <div class="schedule-item-title">${lessonObj.lesson}</div>
                                                        <div class="schedule-item-detail"><i class="fa-solid fa-chalkboard-user"></i> ${lessonObj.teacher}</div>
                                                    </div>
                                                ` : '<div style="color: rgba(255,255,255,0.05); text-align:center; font-size:0.75rem; margin:auto;">Boş</div>'}
                                            </div>
                                        `;
                                    }).join('')}
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;

        // Olay Dinleyicisi (Yönetici/Öğretmen Düzenleme Modalı)
        if (isAdminOrTeacher && onSaveCallback && btnEdit) {
            const btnEdit = document.getElementById("btn-edit-schedule");
            if (btnEdit) {
                btnEdit.addEventListener("click", () => {
                    this.showEditModal(program, onSaveCallback, assigneeId, assigneeType);
                });
            }
        }
    },

    showEditModal(currentProgram, onSaveCallback, assigneeId, assigneeType) {
        let modal = document.getElementById("schedule-edit-modal");
        if (modal) modal.remove();

        modal = document.createElement("div");
        modal.id = "schedule-edit-modal";
        modal.className = "modal-overlay";
        
        let selectHourOptions = this.standardHours.map(h => `<option value="${h}">${h}</option>`).join('');
        let selectDayOptions = this.daysOfWeek.map(d => `<option value="${d}">${d}</option>`).join('');

        modal.innerHTML = `
            <div class="modal-content" style="max-width: 700px;">
                <div class="modal-header">
                    <h3 class="modal-title">Haftalık Ders Programını Düzenle</h3>
                    <button class="modal-close" onclick="document.getElementById('schedule-edit-modal').remove()">&times;</button>
                </div>
                
                <div class="card" style="margin-bottom: 1.5rem; background: rgba(0,0,0,0.2);">
                    <h4>Yeni Ders Girişi Ekle</h4>
                    <form id="form-add-schedule-cell" style="margin-top: 1rem;">
                        <div class="form-grid" style="grid-template-columns: repeat(2, 1fr);">
                            <div class="form-group">
                                <label class="input-label">Gün</label>
                                <select id="sched-day" class="form-select" required>${selectDayOptions}</select>
                            </div>
                            <div class="form-group">
                                <label class="input-label">Saat Aralığı</label>
                                <select id="sched-hour" class="form-select" required>${selectHourOptions}</select>
                            </div>
                            <div class="form-group">
                                <label class="input-label">Ders Adı</label>
                                <input type="text" id="sched-lesson" class="form-input" style="padding-left:1rem;" placeholder="Örn: Limit ve Süreklilik" required>
                            </div>
                            <div class="form-group">
                                <label class="input-label">Öğretmen Adı</label>
                                <input type="text" id="sched-teacher" class="form-input" style="padding-left:1rem;" placeholder="Örn: Hakan Yılmaz" required>
                            </div>
                        </div>
                        <button type="submit" class="btn-primary" style="width: auto; padding: 0.6rem 1.5rem; margin-top: 0.5rem;">Dersi Programa Ekle</button>
                    </form>
                </div>

                <div class="card" style="background: rgba(0,0,0,0.1);">
                    <h4>Programa Eklenen Dersler Listesi</h4>
                    <div class="table-responsive" style="max-height: 250px;">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Gün</th>
                                    <th>Saat</th>
                                    <th>Ders</th>
                                    <th>Öğretmen</th>
                                    <th style="text-align: right;">İşlem</th>
                                </tr>
                            </thead>
                            <tbody id="schedule-edit-list-body">
                                <!-- JS ile doldurulacaktır -->
                            </tbody>
                        </table>
                    </div>
                </div>

                <div style="display:flex; justify-content: flex-end; gap: 1rem; margin-top: 1.5rem;">
                    <button class="btn-secondary" onclick="document.getElementById('schedule-edit-modal').remove()">İptal</button>
                    <button id="btn-save-all-schedule" class="btn-primary" style="width: auto; padding: 0.6rem 2rem;">Tümünü Değişiklikleri Kaydet</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Klon program kopyası oluştur
        let tempProgram = JSON.parse(JSON.stringify(currentProgram));

        const renderTempList = () => {
            const tbody = document.getElementById("schedule-edit-list-body");
            tbody.innerHTML = "";
            let rows = [];

            this.daysOfWeek.forEach(day => {
                const dayLessons = tempProgram[day] || [];
                dayLessons.forEach((lesson, index) => {
                    rows.push({
                        day,
                        index,
                        ...lesson
                    });
                });
            });

            if (rows.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-muted);">Henüz eklenmiş bir ders bulunmuyor.</td></tr>`;
                return;
            }

            rows.sort((a, b) => this.daysOfWeek.indexOf(a.day) - this.daysOfWeek.indexOf(b.day));

            rows.forEach(r => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><strong>${r.day}</strong></td>
                    <td>${r.time}</td>
                    <td>${r.lesson}</td>
                    <td>${r.teacher}</td>
                    <td style="text-align: right;">
                        <button class="btn-secondary btn-delete-sched-row" data-day="${r.day}" data-idx="${r.index}" style="padding: 0.3rem 0.6rem; color: var(--error); border-color: rgba(239, 68, 68, 0.2);">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });

            // Silme olay dinleyicileri
            tbody.querySelectorAll(".btn-delete-sched-row").forEach(btn => {
                btn.addEventListener("click", (e) => {
                    const day = btn.getAttribute("data-day");
                    const idx = parseInt(btn.getAttribute("data-idx"));
                    tempProgram[day].splice(idx, 1);
                    if (tempProgram[day].length === 0) delete tempProgram[day];
                    renderTempList();
                });
            });
        };

        renderTempList();

        // Ekleme formu submit
        const addForm = document.getElementById("form-add-schedule-cell");
        addForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const day = document.getElementById("sched-day").value;
            const hour = document.getElementById("sched-hour").value;
            const lesson = document.getElementById("sched-lesson").value;
            const teacher = document.getElementById("sched-teacher").value;

            if (!tempProgram[day]) tempProgram[day] = [];
            
            // Eğer aynı gün ve saatte ders varsa üzerine yaz/değiştir
            const existingIdx = tempProgram[day].findIndex(l => l.time === hour);
            if (existingIdx !== -1) {
                tempProgram[day][existingIdx] = { time: hour, lesson, teacher };
            } else {
                tempProgram[day].push({ time: hour, lesson, teacher });
            }

            // Formu temizle
            document.getElementById("sched-lesson").value = "";
            document.getElementById("sched-teacher").value = "";

            renderTempList();
        });

        // Tümünü kaydet butonu
        const btnSaveAll = document.getElementById("btn-save-all-schedule");
        btnSaveAll.addEventListener("click", async () => {
            await onSaveCallback(assigneeType, assigneeId, tempProgram);
            modal.remove();
        });
    }
};

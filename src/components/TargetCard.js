// Nobel Eğitim Kurumları - Hedef Netler & Son 5 Deneme Ortalama Karşılaştırma Bileşeni
const TargetCardComponent = {
    render(containerId, student, results, onUpdateCallback = null) {
        const container = document.getElementById(containerId);
        if (!container) return;

        // 1. Öğrencinin Son 5 Deneme Netlerini Hesapla
        const studentResults = results
            .filter(r => r.studentId === student.id)
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 5); // Son 5 deneme

        // Ortalamaları hesapla
        let totalTyt = 0, countTyt = 0;
        let totalSay = 0, countSay = 0;
        let totalEa = 0, countEa = 0;
        let totalSoz = 0, countSoz = 0;

        studentResults.forEach(r => {
            if (r.tytNets && r.tytNets.total > 0) {
                totalTyt += r.tytNets.total;
                countTyt++;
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

        // Hedefler (varsayılan 0)
        const t_tyt = student.target_tyt || 0;
        const t_say = student.target_say || 0;
        const t_ea = student.target_ea || 0;
        const t_soz = student.target_soz || 0;

        // Farklar (Ortalama - Hedef)
        const diffTyt = avgTyt - t_tyt;
        const diffSay = avgSay - t_say;
        const diffEa = avgEa - t_ea;
        const diffSoz = avgSoz - t_soz;

        function getDiffBadge(diff, target) {
            if (target === 0) return `<span class="target-diff" style="color: var(--text-muted);">Hedef Girilmemiş</span>`;
            const sign = diff >= 0 ? "+" : "";
            const className = diff >= 0 ? "positive" : "negative";
            return `<span class="target-diff ${className}">${sign}${diff.toFixed(2)} Net</span>`;
        }

        container.innerHTML = `
            <div class="card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <h3><i class="fa-solid fa-bullseye" style="color: var(--primary-glow);"></i> Hedef vs. Son 5 Deneme Ortalaması</h3>
                    ${onUpdateCallback ? `<button id="btn-update-targets" class="btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;"><i class="fa-solid fa-edit"></i> Hedefleri Güncelle</button>` : ''}
                </div>
                <div class="target-comparison-grid">
                    <!-- TYT -->
                    <div class="target-item-card">
                        <div class="target-title">TYT Toplam</div>
                        <div class="target-value-group">
                            <div>
                                <div style="font-size: 0.75rem; color: var(--text-muted);">Hedef</div>
                                <div class="target-net">${t_tyt.toFixed(1)}</div>
                            </div>
                            <div style="text-align: right;">
                                <div style="font-size: 0.75rem; color: var(--text-muted);">Son 5 Ort.</div>
                                <div class="target-average">${avgTyt.toFixed(2)}</div>
                            </div>
                        </div>
                        <div style="margin-top: 0.5rem; text-align: center;">
                            ${getDiffBadge(diffTyt, t_tyt)}
                        </div>
                    </div>

                    <!-- SAYISAL -->
                    <div class="target-item-card">
                        <div class="target-title">AYT Sayısal</div>
                        <div class="target-value-group">
                            <div>
                                <div style="font-size: 0.75rem; color: var(--text-muted);">Hedef</div>
                                <div class="target-net">${t_say.toFixed(1)}</div>
                            </div>
                            <div style="text-align: right;">
                                <div style="font-size: 0.75rem; color: var(--text-muted);">Son 5 Ort.</div>
                                <div class="target-average">${avgSay.toFixed(2)}</div>
                            </div>
                        </div>
                        <div style="margin-top: 0.5rem; text-align: center;">
                            ${getDiffBadge(diffSay, t_say)}
                        </div>
                    </div>

                    <!-- EŞİT AĞIRLIK -->
                    <div class="target-item-card">
                        <div class="target-title">AYT Eşit Ağırlık</div>
                        <div class="target-value-group">
                            <div>
                                <div style="font-size: 0.75rem; color: var(--text-muted);">Hedef</div>
                                <div class="target-net">${t_ea.toFixed(1)}</div>
                            </div>
                            <div style="text-align: right;">
                                <div style="font-size: 0.75rem; color: var(--text-muted);">Son 5 Ort.</div>
                                <div class="target-average">${avgEa.toFixed(2)}</div>
                            </div>
                        </div>
                        <div style="margin-top: 0.5rem; text-align: center;">
                            ${getDiffBadge(diffEa, t_ea)}
                        </div>
                    </div>

                    <!-- SÖZEL -->
                    <div class="target-item-card">
                        <div class="target-title">AYT Sözel</div>
                        <div class="target-value-group">
                            <div>
                                <div style="font-size: 0.75rem; color: var(--text-muted);">Hedef</div>
                                <div class="target-net">${t_soz.toFixed(1)}</div>
                            </div>
                            <div style="text-align: right;">
                                <div style="font-size: 0.75rem; color: var(--text-muted);">Son 5 Ort.</div>
                                <div class="target-average">${avgSoz.toFixed(2)}</div>
                            </div>
                        </div>
                        <div style="margin-top: 0.5rem; text-align: center;">
                            ${getDiffBadge(diffSoz, t_soz)}
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Olay dinleyicisi ekle
        if (onUpdateCallback) {
            const btn = document.getElementById("btn-update-targets");
            if (btn) {
                btn.addEventListener("click", () => {
                    this.showUpdateModal(student, onUpdateCallback);
                });
            }
        }
    },

    showUpdateModal(student, onUpdateCallback) {
        // Modalın arayüzde zaten açık olup olmadığını kontrol et
        let modal = document.getElementById("target-modal");
        if (modal) modal.remove();

        modal = document.createElement("div");
        modal.id = "target-modal";
        modal.className = "modal-overlay";
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3 class="modal-title">YKS Hedef Netlerini Güncelle</h3>
                    <button class="modal-close" onclick="document.getElementById('target-modal').remove()">&times;</button>
                </div>
                <form id="form-update-targets">
                    <div class="form-grid" style="grid-template-columns: 1fr 1fr;">
                        <div class="form-group">
                            <label class="input-label">Hedef TYT Toplam Net</label>
                            <input type="number" step="0.25" class="form-input" id="tgt-tyt" value="${student.target_tyt || 0}" style="padding-left: 1rem;" required min="0" max="120">
                        </div>
                        <div class="form-group">
                            <label class="input-label">Hedef AYT Sayısal Net</label>
                            <input type="number" step="0.25" class="form-input" id="tgt-say" value="${student.target_say || 0}" style="padding-left: 1rem;" required min="0" max="80">
                        </div>
                        <div class="form-group">
                            <label class="input-label">Hedef AYT Eşit Ağırlık Net</label>
                            <input type="number" step="0.25" class="form-input" id="tgt-ea" value="${student.target_ea || 0}" style="padding-left: 1rem;" required min="0" max="80">
                        </div>
                        <div class="form-group">
                            <label class="input-label">Hedef AYT Sözel Net</label>
                            <input type="number" step="0.25" class="form-input" id="tgt-soz" value="${student.target_soz || 0}" style="padding-left: 1rem;" required min="0" max="80">
                        </div>
                    </div>
                    <button type="submit" class="btn-primary" style="margin-top: 1rem;">Kaydet</button>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        const form = document.getElementById("form-update-targets");
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const targets = {
                tyt: parseFloat(document.getElementById("tgt-tyt").value) || 0,
                say: parseFloat(document.getElementById("tgt-say").value) || 0,
                ea: parseFloat(document.getElementById("tgt-ea").value) || 0,
                soz: parseFloat(document.getElementById("tgt-soz").value) || 0
            };

            await dbService.saveTargetNets(student.id, targets);
            modal.remove();
            
            if (onUpdateCallback) {
                // Verileri yenile
                onUpdateCallback();
            }
        });
    }
};

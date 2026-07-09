// Nobel Eğitim Kurumları - Multimedya Destekli Duyuru Kartı Bileşeni
const AnnouncementCardComponent = {
    renderList(containerId, announcements, isAdmin = false, onDeleteCallback = null) {
        const container = document.getElementById(containerId);
        if (!container) return;

        if (announcements.length === 0) {
            container.innerHTML = `
                <div class="card" style="text-align: center; color: var(--text-muted); padding: 2rem;">
                    <i class="fa-solid fa-bullhorn" style="font-size: 2.5rem; margin-bottom: 1rem; color: var(--primary);"></i>
                    <p>Yayınlanmış herhangi bir duyuru bulunmuyor.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="announcement-container">
                ${announcements.map(ann => {
                    let mediaHtml = "";
                    
                    if (ann.file_url) {
                        const fileType = ann.file_type || "";
                        if (fileType.startsWith("image/") || fileType === "image") {
                            mediaHtml = `
                                <div class="announcement-media">
                                    <img src="${ann.file_url}" alt="Duyuru Görseli">
                                </div>
                            `;
                        } else if (fileType.startsWith("video/") || fileType === "video") {
                            mediaHtml = `
                                <div class="announcement-media">
                                    <video src="${ann.file_url}" controls preload="metadata"></video>
                                </div>
                            `;
                        } else {
                            // Belge / PDF / Word vb.
                            mediaHtml = `
                                <a href="${ann.file_url}" target="_blank" class="announcement-attachment-btn">
                                    <i class="fa-solid fa-file-arrow-down"></i> ${ann.file_name || 'Ekli Belgeyi İndir'}
                                </a>
                            `;
                        }
                    }

                    let dateStr = "";
                    try {
                        const dateObj = new Date(ann.created_at);
                        dateStr = dateObj.toLocaleDateString("tr-TR") + " " + String(dateObj.getHours()).padStart(2, '0') + ":" + String(dateObj.getMinutes()).padStart(2, '0');
                    } catch(e) {}

                    return `
                        <div class="announcement-card" id="ann-card-${ann.id}">
                            <div class="announcement-meta">
                                <span><i class="fa-regular fa-clock"></i> ${dateStr}</span>
                                ${isAdmin && onDeleteCallback ? `
                                    <button class="btn-secondary btn-delete-ann" data-id="${ann.id}" style="padding: 0.2rem 0.5rem; color: var(--error); border-color: rgba(239, 68, 68, 0.2);">
                                        <i class="fa-solid fa-trash-can"></i> Sil
                                    </button>
                                ` : ''}
                            </div>
                            <div class="announcement-title">${ann.title}</div>
                            <div style="font-size: 0.9rem; line-height: 1.5; color: var(--text-muted); white-space: pre-line;">${ann.content}</div>
                            ${mediaHtml}
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        // Silme Buton Olay Dinleyicileri
        if (isAdmin && onDeleteCallback) {
            container.querySelectorAll(".btn-delete-ann").forEach(btn => {
                btn.addEventListener("click", async () => {
                    const id = btn.getAttribute("data-id");
                    if (confirm("Bu duyuruyu silmek istediğinize emin misiniz?")) {
                        await onDeleteCallback(id);
                    }
                });
            });
        }
    }
};

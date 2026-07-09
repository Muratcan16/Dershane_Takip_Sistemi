// Nobel Eğitim Kurumları - YKS Geri Sayım Sayacı Bileşeni
const CountdownComponent = {
    render(containerId, examDateStr = "2027-06-19T10:15:00") {
        const container = document.getElementById(containerId);
        if (!container) return null;

        container.innerHTML = `
            <div class="card countdown-card">
                <h3 style="margin-bottom: 0.5rem;"><i class="fa-solid fa-hourglass-half"></i> YKS 2027 Geri Sayım</h3>
                <div class="countdown-flex">
                    <div class="countdown-item">
                        <div id="cd-days" class="countdown-value">00</div>
                        <div class="countdown-label">Gün</div>
                    </div>
                    <div class="countdown-item">
                        <div id="cd-hours" class="countdown-value">00</div>
                        <div class="countdown-label">Saat</div>
                    </div>
                    <div class="countdown-item">
                        <div id="cd-mins" class="countdown-value">00</div>
                        <div class="countdown-label">Dakika</div>
                    </div>
                </div>
            </div>
        `;

        function updateCountdown() {
            const now = new Date().getTime();
            const target = new Date(examDateStr).getTime();
            const diff = target - now;

            const daysEl = document.getElementById("cd-days");
            const hoursEl = document.getElementById("cd-hours");
            const minsEl = document.getElementById("cd-mins");

            if (diff <= 0) {
                const flexEl = container.querySelector(".countdown-flex");
                if (flexEl) {
                    flexEl.innerHTML = `<div class="countdown-value" style="font-size: 1.5rem;">Sınav Başladı! Başarılar Dileriz.</div>`;
                }
                return;
            }

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

            if (daysEl) daysEl.innerText = String(days).padStart(2, '0');
            if (hoursEl) hoursEl.innerText = String(hours).padStart(2, '0');
            if (minsEl) minsEl.innerText = String(mins).padStart(2, '0');
        }

        updateCountdown();
        const intervalId = setInterval(updateCountdown, 10000); // 10 saniyede bir güncelle
        
        // Temizlik için intervalId döndürülür
        return intervalId;
    }
};

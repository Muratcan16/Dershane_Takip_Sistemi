// Nobel Eğitim Kurumları - Giriş Sayfası Modülü
const LoginPage = {
    activeRole: 'student', // Varsayılan giriş sekmesi öğrenci

    render(containerId, onLoginSuccess) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = `
            <div class="login-container">
                <div class="login-card">
                    <!-- Nobel Logo -->
                    <div class="login-header">
                        <svg viewBox="0 0 100 100" class="nobel-svg-logo" style="width: 80px; height: 80px;">
                            <circle cx="50" cy="50" r="45" fill="none" stroke="#0A8096" stroke-width="4"/>
                            <path d="M50 20 L25 55 L35 55 L35 75 L65 75 L65 55 L75 55 Z" fill="#0A8096" stroke="#00ADB5" stroke-width="2"/>
                            <text x="50" y="47" font-family="'Outfit', sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF" text-anchor="middle">N</text>
                        </svg>
                        <h2 style="font-size: 1.6rem; letter-spacing: 2px; font-weight: 700; margin-top: 0.5rem;">NOBEL KURUMLARI</h2>
                        <p style="font-size: 0.75rem; letter-spacing: 4px; color: var(--primary-glow); text-transform: uppercase;">YKS Takip Portalı</p>
                    </div>

                    <!-- Giriş Rol Sekmeleri -->
                    <div class="login-tabs">
                        <button id="tab-student" class="login-tab ${this.activeRole === 'student' ? 'active' : ''}">Öğrenci</button>
                        <button id="tab-teacher" class="login-tab ${this.activeRole === 'teacher' ? 'active' : ''}">Öğretmen</button>
                        <button id="tab-admin" class="login-tab ${this.activeRole === 'admin' ? 'active' : ''}">Yönetici</button>
                    </div>

                    <!-- Alert Kutusu (Hatalar için) -->
                    <div id="login-alert" class="alert-box error" style="display: none;"></div>

                    <!-- Giriş Formu -->
                    <form id="form-login">
                        <!-- ID Numarası -->
                        <div class="form-group">
                            <i class="fa-solid fa-id-card"></i>
                            <input type="text" id="login-id" class="form-input" placeholder="11 Haneli ID Numarası" maxlength="11" minlength="11" required pattern="[0-9]{11}">
                        </div>

                        <!-- Şifre -->
                        <div class="form-group">
                            <i class="fa-solid fa-lock"></i>
                            <input type="password" id="login-password" class="form-input" placeholder="Şifre" required>
                        </div>

                        <!-- Yönetici Güvenlik Anahtarı (Sadece Yönetici Sekmesinde Görünür) -->
                        <div class="form-group" id="group-admin-key" style="display: ${this.activeRole === 'admin' ? 'block' : 'none'};">
                            <i class="fa-solid fa-key"></i>
                            <input type="password" id="login-admin-key" class="form-input" placeholder="Yönetici Giriş Anahtarı" ${this.activeRole === 'admin' ? 'required' : ''}>
                        </div>

                        <button type="submit" class="btn-primary" style="margin-top: 1rem;">
                            <i class="fa-solid fa-right-to-bracket"></i> Giriş Yap
                        </button>
                    </form>
                </div>
            </div>
        `;

        this.setupEvents(onLoginSuccess);
    },

    setupEvents(onLoginSuccess) {
        const tabs = {
            student: document.getElementById("tab-student"),
            teacher: document.getElementById("tab-teacher"),
            admin: document.getElementById("tab-admin")
        };

        const keyGroup = document.getElementById("group-admin-key");
        const keyInput = document.getElementById("login-admin-key");
        const alertBox = document.getElementById("login-alert");
        const form = document.getElementById("form-login");

        const switchTab = (role) => {
            this.activeRole = role;
            
            // Sekme Tasarımlarını Güncelle
            Object.keys(tabs).forEach(k => {
                if (k === role) tabs[k].classList.add("active");
                else tabs[k].classList.remove("active");
            });

            // Güvenlik Anahtarı Görünürlüğü
            if (role === 'admin') {
                keyGroup.style.display = "block";
                keyInput.setAttribute("required", "required");
            } else {
                keyGroup.style.display = "none";
                keyInput.removeAttribute("required");
                keyInput.value = "";
            }
            alertBox.style.display = "none";
        };

        tabs.student.addEventListener("click", () => switchTab('student'));
        tabs.teacher.addEventListener("click", () => switchTab('teacher'));
        tabs.admin.addEventListener("click", () => switchTab('admin'));

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            alertBox.style.display = "none";

            const id = document.getElementById("login-id").value.trim();
            const password = document.getElementById("login-password").value;
            const key = keyInput ? keyInput.value.trim() : "";

            if (id.length !== 11 || isNaN(id)) {
                alertBox.innerText = "Kimlik ID numarası 11 haneli bir sayı olmalıdır!";
                alertBox.style.display = "flex";
                return;
            }

            const response = await dbService.login(id, password, key);
            
            if (response.success) {
                // Rol doğrulaması yap (Eğer dbService.login rolü kontrol etmediyse)
                if (response.user.role !== this.activeRole) {
                    alertBox.innerText = `Bu hesap bir ${this.activeRole === 'student' ? 'öğrenci' : this.activeRole === 'teacher' ? 'öğretmen' : 'yönetici'} hesabı değildir!`;
                    alertBox.style.display = "flex";
                    return;
                }
                
                // Başarılı Giriş Callback'ini Tetikle
                onLoginSuccess(response.user);
            } else {
                alertBox.innerText = response.message || "Giriş başarısız. Bilgilerinizi kontrol edin.";
                alertBox.style.display = "flex";
            }
        });
    }
};

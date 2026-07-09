// Nobel Eğitim Kurumları - Ana Uygulama Sürücüsü (Driver)
const App = {
    currentUser: null,

    async init() {
        console.log("Nobel YKS Takip Sistemi başlatılıyor...");

        // Sayfa ilk yüklendiğinde kısa bir bekleme (yüklenme efekti için)
        setTimeout(async () => {
            let savedUser = null;
            try {
                // Oturum durumunu localStorage'dan kontrol et
                savedUser = localStorage.getItem("nobel_yks_session");
            } catch (e) {
                console.warn("Tarayıcı güvenliği localStorage erişimine izin vermedi. Geçici oturum modu aktif.", e);
            }
            
            if (savedUser) {
                try {
                    this.currentUser = JSON.parse(savedUser);
                    console.log("Kayıtlı oturum bulundu:", this.currentUser.name);
                    this.renderPanel();
                    return;
                } catch (err) {
                    console.error("Kayıtlı oturum çözümlenemedi:", err);
                }
            }
            
            console.log("Aktif oturum yok. Giriş ekranına yönlendiriliyor.");
            this.renderLogin();
        }, 1200); // 1.2 saniye yüklenme spineri gösterilir
    },

    renderLogin() {
        LoginPage.render("app", (user) => {
            // Başarılı Giriş Callback'i
            this.currentUser = user;
            try {
                // Oturumu kaydet (Böylece sayfa yenilense de açık kalır)
                localStorage.setItem("nobel_yks_session", JSON.stringify(user));
            } catch (e) {
                console.warn("Tarayıcı güvenliği nedeniyle oturum kaydedilemedi.", e);
            }
            this.renderPanel();
        });
    },

    renderPanel() {
        const onLogout = () => {
            // Çıkış yapıldığında sohbet poller'ını temizle
            if (typeof ChatAreaComponent !== 'undefined') {
                ChatAreaComponent.destroy();
            }
            this.currentUser = null;
            try {
                localStorage.removeItem("nobel_yks_session");
            } catch (e) {
                console.warn("Oturum silinemedi:", e);
            }
            this.renderLogin();
        };

        if (this.currentUser.role === 'admin') {
            AdminPanelPage.render("app", this.currentUser, onLogout);
        } else if (this.currentUser.role === 'teacher') {
            TeacherPanelPage.render("app", this.currentUser, onLogout);
        } else if (this.currentUser.role === 'student') {
            StudentPanelPage.render("app", this.currentUser, onLogout);
        }
    }
};

// Tarayıcı hazır olduğunda uygulamayı başlat
window.addEventListener("DOMContentLoaded", () => {
    App.init();
});

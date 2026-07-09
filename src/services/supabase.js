// Nobel Eğitim Kurumları - Supabase Servis Katmanı ve Çevrimdışı/Demo Veritabanı Motoru

// 1. SUPABASE YAPILANDIRMASI
// Canlıya alırken supabaseUrl ve supabaseKey değerlerini kendi Supabase projenizden alıp buraya yapıştırın.
const supabaseUrl = 'https://YOUR_PROJECT_ID.supabase.co';
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY';

let supabaseClient = null;
let isOfflineMode = true; // Varsayılan olarak Çevrimdışı (Demo) Modda başlar.

try {
    // Supabase kütüphanesi yüklenmiş mi ve yapılandırma girilmiş mi kontrol et
    if (typeof supabase !== 'undefined' && supabaseUrl && !supabaseUrl.includes('YOUR_PROJECT_ID')) {
        supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);
        isOfflineMode = false;
        console.log("Supabase Veritabanına Başarıyla Bağlanıldı!");
    } else {
        console.log("Supabase Yapılandırması bulunamadı veya geçersiz. Çevrimdışı (Demo) Mod aktif.");
    }
} catch (e) {
    console.error("Supabase başlatılamadı. Çevrimdışı (Demo) Moda geçiliyor.", e);
}

// 2. ÇEVRİMDIŞI (DEMO) VERİ YAPILARI (localStorage tabanlı)
// Sistemin ilk açılışta boş görünmemesi için zengin örnek veriler tanımlıyoruz.
const INITIAL_DEMO_DATA = {
    users: [
        { id: "11111111111", name: "Nobel Yönetici", role: "admin", password: "admin123", key: "YKS_SECURE_2026" },
        { id: "22222222222", name: "Hakan Yılmaz (Öğretmen)", role: "teacher", password: "teacher123", branch: "Matematik", classIds: [] },
        { id: "33333333333", name: "Elif Kaya (Öğretmen)", role: "teacher", password: "teacher123", branch: "Türkçe", classIds: [] },
        { id: "44444444444", name: "Murat Can", role: "student", password: "student123", classIds: [], target_tyt: 100, target_say: 70, target_ea: 60, target_soz: 50 },
        { id: "55555555555", name: "Merve Demir", role: "student", password: "student123", classIds: [], target_tyt: 90, target_say: 50, target_ea: 65, target_soz: 55 },
        { id: "66666666666", name: "Arda Şahin", role: "student", password: "student123", classIds: [], target_tyt: 85, target_say: 40, target_ea: 50, target_soz: 60 }
    ],
    classes: [
        { id: "c1", name: "12-Sayısal-A", teacherIds: ["22222222222"], studentIds: ["44444444444"] },
        { id: "c2", name: "12-EşitAğırlık-B", teacherIds: ["22222222222", "33333333333"], studentIds: ["55555555555", "66666666666"] }
    ],
    exams: [
        { id: "e1", name: "Özdebir Türkiye Geneli - 1", type: "TYT+AYT", date: "2026-06-15", status: "active" },
        { id: "e2", name: "TÖDER TYT Denemesi - 2", type: "TYT", date: "2026-06-28", status: "active" },
        { id: "e3", name: "Nobel Akademi Özel Sınavı", type: "TYT+AYT", date: "2026-07-02", status: "active" }
    ],
    examResults: [
        // Murat Can Netleri
        { 
            studentId: "44444444444", examId: "e1", studentName: "Murat Can",
            tytNets: { turkce: 32.5, tarih: 4.0, cografya: 4.25, felsefe: 3.75, din: 5.0, mat: 35.0, fizik: 6.0, kimya: 5.5, biyoloji: 4.75, total: 100.75 },
            aytNets: { mat: 34.0, fizik: 12.0, kimya: 11.5, biyoloji: 10.25, edebiyat: 0, tarih1: 0, cog1: 0, tarih2: 0, cog2: 0, felsGrup: 0, din: 0, say: 67.75, ea: 34.0, soz: 0 },
            created_at: "2026-06-15T18:00:00.000Z"
        },
        { 
            studentId: "44444444444", examId: "e2", studentName: "Murat Can",
            tytNets: { turkce: 34.0, tarih: 3.75, cografya: 5.0, felsefe: 4.0, din: 4.75, mat: 36.5, fizik: 6.25, kimya: 5.75, biyoloji: 5.0, total: 105.0 },
            aytNets: { mat: 0, fizik: 0, kimya: 0, biyoloji: 0, edebiyat: 0, tarih1: 0, cog1: 0, tarih2: 0, cog2: 0, felsGrup: 0, din: 0, say: 0, ea: 0, soz: 0 },
            created_at: "2026-06-28T18:00:00.000Z"
        },
        { 
            studentId: "44444444444", examId: "e3", studentName: "Murat Can",
            tytNets: { turkce: 31.25, tarih: 4.5, cografya: 4.0, felsefe: 3.5, din: 4.25, mat: 38.0, fizik: 7.0, kimya: 6.25, biyoloji: 5.5, total: 104.25 },
            aytNets: { mat: 36.75, fizik: 13.0, kimya: 12.25, biyoloji: 11.5, edebiyat: 0, tarih1: 0, cog1: 0, tarih2: 0, cog2: 0, felsGrup: 0, din: 0, say: 73.5, ea: 36.75, soz: 0 },
            created_at: "2026-07-02T18:00:00.000Z"
        },
        // Merve Demir Netleri
        { 
            studentId: "55555555555", examId: "e1", studentName: "Merve Demir",
            tytNets: { turkce: 35.0, tarih: 4.25, cografya: 3.75, felsefe: 4.5, din: 4.75, mat: 28.5, fizik: 2.0, kimya: 1.5, biyoloji: 2.25, total: 86.5 },
            aytNets: { mat: 29.0, fizik: 0, kimya: 0, biyoloji: 0, edebiyat: 20.5, tarih1: 7.25, cog1: 4.5, tarih2: 0, cog2: 0, felsGrup: 0, din: 0, say: 29.0, ea: 61.25, soz: 32.25 },
            created_at: "2026-06-15T18:00:00.000Z"
        },
        { 
            studentId: "55555555555", examId: "e3", studentName: "Merve Demir",
            tytNets: { turkce: 36.5, tarih: 5.0, cografya: 4.5, felsefe: 4.0, din: 5.0, mat: 31.0, fizik: 1.25, kimya: 2.5, biyoloji: 1.75, total: 91.5 },
            aytNets: { mat: 32.0, fizik: 0, kimya: 0, biyoloji: 0, edebiyat: 22.0, tarih1: 8.5, cog1: 5.0, tarih2: 0, cog2: 0, felsGrup: 0, din: 0, say: 32.0, ea: 67.5, soz: 35.5 },
            created_at: "2026-07-02T18:00:00.000Z"
        }
    ],
    studyLogs: [
        { id: "sl1", studentId: "44444444444", studentName: "Murat Can", date: "2026-07-06", lesson: "Temel Matematik", topic: "Üslü Sayılar Soru Çözümü", total: 100, correct: 85, wrong: 10, empty: 5 },
        { id: "sl2", studentId: "44444444444", studentName: "Murat Can", date: "2026-07-07", lesson: "Fizik (AYT)", topic: "Vektörler ve Bağıl Hareket", total: 60, correct: 48, wrong: 8, empty: 4 },
        { id: "sl3", studentId: "55555555555", studentName: "Merve Demir", date: "2026-07-07", lesson: "Türkçe", topic: "Paragrafta Anlam ve Yardımcı Düşünceler", total: 80, correct: 72, wrong: 6, empty: 2 }
    ],
    homeworks: [
        { id: "hw1", title: "Matematik Türev Fasikülü", description: "Türev alma kuralları test 1-5 arası çözülüp teslim edilecektir.", due_date: "2026-07-12", assigned_by: "22222222222", assignees: [{ type: "class", id: "c1" }] },
        { id: "hw2", title: "Paragraf Günlük Kampı", description: "Hergün 30 paragraf sorusu çözülecek.", due_date: "2026-07-15", assigned_by: "33333333333", assignees: [{ type: "student", id: "55555555555" }, { type: "student", id: "66666666666" }] }
    ],
    homeworkSubmissions: [
        { studentId: "44444444444", homeworkId: "hw1", status: "Completed", completion_date: "2026-07-07T12:00:00.000Z", student_note: "Hocam 5 testi de bitirdim, yapamadığım 3 soruyu yarın size soracağım." }
    ],
    chats: [
        { id: "ch1", type: "direct", name: "Özel Sohbet", memberIds: ["44444444444", "22222222222"], lastMessage: "Tamamdır Murat, yarın ders çıkışında inceleyelim.", lastMessageTime: "2026-07-07T13:00:00.000Z" },
        { id: "ch2", type: "group", name: "12-Sayısal-A Grubu", memberIds: ["44444444444", "22222222222", "11111111111"], lastMessage: "Arkadaşlar yeni ödev yükledim, kontrol edin.", lastMessageTime: "2026-07-07T10:00:00.000Z" }
    ],
    messages: [
        { id: "m1", chat_id: "ch1", sender_id: "44444444444", sender_name: "Murat Can", text: "Hocam, matematikte çözemediğim bir limit sorusu var, yarın bakabilir miyiz?", created_at: "2026-07-07T12:58:00.000Z" },
        { id: "m2", chat_id: "ch1", sender_id: "22222222222", sender_name: "Hakan Yılmaz (Öğretmen)", text: "Tamamdır Murat, yarın ders çıkışında inceleyelim.", created_at: "2026-07-07T13:00:00.000Z" },
        { id: "m3", chat_id: "ch2", sender_id: "22222222222", sender_name: "Hakan Yılmaz (Öğretmen)", text: "Arkadaşlar yeni ödev yükledim, kontrol edin.", created_at: "2026-07-07T10:00:00.000Z" }
    ],
    schedules: [
        { 
            id: "s1", assignee_type: "class", assignee_id: "c1",
            program_data: {
                "Pazartesi": [
                    { time: "09:00 - 10:30", lesson: "Temel Matematik", teacher: "Hakan Yılmaz" },
                    { time: "11:00 - 12:30", lesson: "Türkçe", teacher: "Elif Kaya" }
                ],
                "Salı": [
                    { time: "13:30 - 15:00", lesson: "Fizik (AYT)", teacher: "Ahmet Hoca" }
                ],
                "Çarşamba": [
                    { time: "09:00 - 10:30", lesson: "Kimya (AYT)", teacher: "Sibel Hoca" }
                ],
                "Perşembe": [
                    { time: "11:00 - 12:30", lesson: "Temel Matematik", teacher: "Hakan Yılmaz" }
                ],
                "Cuma": [
                    { time: "14:00 - 15:30", lesson: "Rehberlik / Koçluk", teacher: "Hakan Yılmaz" }
                ]
            }
        }
    ],
    announcements: [
        {
            id: "a1", title: "Yaz Kampı Programı Hakkında",
            content: "Değerli öğrencilerimiz, 10 Temmuz itibariyle YKS Hızlandırma Yaz Kampımız başlayacaktır. Kamp programı detayları ektedir. Tüm öğrencilerimizin katılımı zorunludur.",
            file_url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
            file_name: "YKS_Kamp_Programi_2026.pdf",
            file_type: "document",
            created_at: "2026-07-05T09:00:00.000Z"
        },
        {
            id: "a2", title: "Nobel Başarı Hikayeleri & Motivasyon Videosu",
            content: "Geçen yıl dereceye giren öğrencilerimizin hazırladığı motivasyon videosunu mutlaka izleyin!",
            file_url: "https://www.w3.org/2010/05/video/media_files/trailer.mp4",
            file_name: "nobel_motivasyon.mp4",
            file_type: "video",
            created_at: "2026-07-07T15:00:00.000Z"
        }
    ]
};

// LocalStorage başlatma ve veri çekme
let inMemoryLocalData = null;

function getLocalData() {
    try {
        let data = localStorage.getItem("nobel_yks_data");
        if (!data) {
            localStorage.setItem("nobel_yks_data", JSON.stringify(INITIAL_DEMO_DATA));
            return INITIAL_DEMO_DATA;
        }
        return JSON.parse(data);
    } catch (e) {
        console.warn("Tarayıcı güvenliği localStorage erişimine izin vermedi. Geçici bellek modu aktif.", e);
        if (!inMemoryLocalData) {
            inMemoryLocalData = JSON.parse(JSON.stringify(INITIAL_DEMO_DATA));
        }
        return inMemoryLocalData;
    }
}

function saveLocalData(data) {
    try {
        localStorage.setItem("nobel_yks_data", JSON.stringify(data));
    } catch (e) {
        console.warn("Tarayıcı güvenliği nedeniyle veriler kaydedilemedi, geçici bellekte tutuluyor.", e);
        inMemoryLocalData = data;
    }
}

// 3. GENEL VERİTABANI SERVİSLERİ (SQL SIMULASYONU & CANLI ENTEGRASYON)
const dbService = {
    // 3.1. KULLANICI İŞLEMLERİ (Giriş, Ekleme, Şifre Değiştirme)
    async login(id, password, key = "") {
        if (!isOfflineMode) {
            try {
                // Canlı Supabase Giriş Sistemi
                const { data, error } = await supabaseClient
                    .from('users')
                    .select('*')
                    .eq('id', id)
                    .single();
                if (error || !data) return { success: false, message: "Kullanıcı bulunamadı." };
                if (data.password !== password) return { success: false, message: "Hatalı şifre." };
                if (data.role === 'admin' && data.key !== key) return { success: false, message: "Hatalı yönetici güvenlik anahtarı." };
                return { success: true, user: data };
            } catch (e) {
                console.error("Supabase login hatası, offline'a geçiliyor.", e);
            }
        }
        
        // Çevrimdışı/Demo Giriş
        const data = getLocalData();
        const user = data.users.find(u => u.id === id);
        if (!user) return { success: false, message: "Kullanıcı bulunamadı." };
        if (user.password !== password) return { success: false, message: "Hatalı şifre." };
        if (user.role === 'admin' && user.key !== key) return { success: false, message: "Hatalı yönetici güvenlik anahtarı." };
        return { success: true, user };
    },

    async changePassword(userId, oldPassword, newPassword) {
        if (!isOfflineMode) {
            try {
                const { data: user } = await supabaseClient.from('users').select('*').eq('id', userId).single();
                if (user.password !== oldPassword) return { success: false, message: "Eski şifre hatalı." };
                
                const { error } = await supabaseClient
                    .from('users')
                    .update({ password: newPassword })
                    .eq('id', userId);
                if (error) throw error;
                return { success: true };
            } catch (e) {
                console.error(e);
            }
        }
        
        const data = getLocalData();
        const userIndex = data.users.findIndex(u => u.id === userId);
        if (userIndex === -1) return { success: false, message: "Kullanıcı bulunamadı." };
        if (data.users[userIndex].password !== oldPassword) return { success: false, message: "Eski şifre hatalı." };
        data.users[userIndex].password = newPassword;
        saveLocalData(data);
        return { success: true };
    },

    // 3.2. YÖNETİCİ KULLANICI YÖNETİMİ & CASCADING DELETE (ZİNCİRLEME SİLME)
    async addUser(userObj) {
        if (!isOfflineMode) {
            try {
                const { data, error } = await supabaseClient.from('users').insert([userObj]).select();
                if (error) throw error;
                return { success: true, user: data[0] };
            } catch (e) {
                console.error(e);
                return { success: false, message: e.message };
            }
        }
        
        const data = getLocalData();
        if (data.users.some(u => u.id === userObj.id)) return { success: false, message: "Bu ID ile kayıtlı bir kullanıcı zaten var." };
        data.users.push(userObj);
        saveLocalData(data);
        return { success: true, user: userObj };
    },

    async deleteUser(userId) {
        if (!isOfflineMode) {
            try {
                // SQL yapısında ON DELETE CASCADE kuralı olduğu için, 
                // users tablosundan silindiğinde tüm ilişkili tabloları Supabase otomatik siler.
                const { error } = await supabaseClient.from('users').delete().eq('id', userId);
                if (error) throw error;
                return { success: true };
            } catch (e) {
                console.error(e);
                return { success: false, message: e.message };
            }
        }
        
        // ÇEVRİMDİŞİ ZİNCİRLEME SİLME (CASCADING DELETE SIMÜLASYONU)
        const data = getLocalData();
        data.users = data.users.filter(u => u.id !== userId);
        // Sınıflardan sil
        data.classes.forEach(c => {
            c.teacherIds = c.teacherIds.filter(id => id !== userId);
            c.studentIds = c.studentIds.filter(id => id !== userId);
        });
        // Sınav sonuçlarını temizle
        data.examResults = data.examResults.filter(r => r.studentId !== userId);
        // Ders çalışma günlüklerini temizle
        data.studyLogs = data.studyLogs.filter(l => l.studentId !== userId);
        // Ödev teslimlerini temizle
        data.homeworkSubmissions = data.homeworkSubmissions.filter(s => s.studentId !== userId);
        // Sohbetleri ve mesajları temizle
        data.chats = data.chats.filter(ch => ch.memberIds.includes(userId) === false);
        data.messages = data.messages.filter(m => m.sender_id !== userId);
        // Ders programlarını temizle
        data.schedules = data.schedules.filter(s => s.assignee_id !== userId);
        
        saveLocalData(data);
        return { success: true };
    },

    async getUsers() {
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('users').select('*');
            return data || [];
        }
        return getLocalData().users;
    },

    // 3.3. SINIF İŞLEMLERİ
    async addClass(name) {
        const newClass = { id: 'c_' + Date.now(), name, teacherIds: [], studentIds: [] };
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('classes').insert([newClass]).select();
            return data ? data[0] : null;
        }
        const data = getLocalData();
        data.classes.push(newClass);
        saveLocalData(data);
        return newClass;
    },

    async deleteClass(classId) {
        if (!isOfflineMode) {
            await supabaseClient.from('classes').delete().eq('id', classId);
            return { success: true };
        }
        const data = getLocalData();
        data.classes = data.classes.filter(c => c.id !== classId);
        data.schedules = data.schedules.filter(s => s.assignee_id !== classId);
        saveLocalData(data);
        return { success: true };
    },

    async getClasses() {
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('classes').select('*');
            return data || [];
        }
        return getLocalData().classes;
    },

    async assignToClass(classId, userIds, role) {
        if (!isOfflineMode) {
            // Canlı modda sınıf eşleştirmesini güncelle
            const { data: cls } = await supabaseClient.from('classes').select('*').eq('id', classId).single();
            if (role === 'teacher') {
                await supabaseClient.from('classes').update({ teacherIds: userIds }).eq('id', classId);
            } else {
                await supabaseClient.from('classes').update({ studentIds: userIds }).eq('id', classId);
            }
            return { success: true };
        }
        const data = getLocalData();
        const classIndex = data.classes.findIndex(c => c.id === classId);
        if (classIndex !== -1) {
            if (role === 'teacher') {
                data.classes[classIndex].teacherIds = userIds;
            } else {
                data.classes[classIndex].studentIds = userIds;
            }
            saveLocalData(data);
        }
        return { success: true };
    },

    // 3.4. DENEME SINAVI İŞLEMLERİ
    async addExam(name, type, date) {
        const newExam = { id: 'e_' + Date.now(), name, type, date, status: 'active' };
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('exams').insert([newExam]).select();
            return data ? data[0] : null;
        }
        const data = getLocalData();
        data.exams.push(newExam);
        saveLocalData(data);
        return newExam;
    },

    async deleteExam(examId) {
        if (!isOfflineMode) {
            await supabaseClient.from('exams').delete().eq('id', examId);
            return { success: true };
        }
        const data = getLocalData();
        data.exams = data.exams.filter(e => e.id !== examId);
        data.examResults = data.examResults.filter(r => r.examId !== examId);
        saveLocalData(data);
        return { success: true };
    },

    async getExams() {
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('exams').select('*').order('date', { ascending: false });
            return data || [];
        }
        return getLocalData().exams.sort((a, b) => new Date(b.date) - new Date(a.date));
    },

    // 3.5. SINAV NET SONUÇLARI (Hesapla ve Kaydet Akışı)
    async saveExamResults(resultObj) {
        if (!isOfflineMode) {
            const { error } = await supabaseClient.from('exam_results').upsert(resultObj);
            if (error) return { success: false, message: error.message };
            return { success: true };
        }
        const data = getLocalData();
        const index = data.examResults.findIndex(r => r.studentId === resultObj.studentId && r.examId === resultObj.examId);
        if (index !== -1) {
            data.examResults[index] = { ...data.examResults[index], ...resultObj, created_at: new Date().toISOString() };
        } else {
            data.examResults.push({ ...resultObj, created_at: new Date().toISOString() });
        }
        saveLocalData(data);
        return { success: true };
    },

    async getExamResults() {
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('exam_results').select('*');
            return data || [];
        }
        return getLocalData().examResults;
    },

    // 3.6. DERS ÇALIŞMA GÜNLÜĞÜ (Ders Takip)
    async addStudyLog(logObj) {
        const newLog = { id: 'sl_' + Date.now(), ...logObj };
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('study_logs').insert([newLog]).select();
            return data ? data[0] : null;
        }
        const data = getLocalData();
        data.studyLogs.push(newLog);
        saveLocalData(data);
        return newLog;
    },

    async getStudyLogs() {
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('study_logs').select('*').order('date', { ascending: false });
            return data || [];
        }
        return getLocalData().studyLogs.sort((a, b) => new Date(b.date) - new Date(a.date));
    },

    // 3.7. DERS PROGRAMI (Takvim)
    async saveSchedule(assigneeType, assigneeId, programData) {
        const scheduleObj = { id: 's_' + Date.now(), assignee_type: assigneeType, assignee_id: assigneeId, program_data: programData };
        if (!isOfflineMode) {
            await supabaseClient.from('schedules').upsert(scheduleObj);
            return { success: true };
        }
        const data = getLocalData();
        const index = data.schedules.findIndex(s => s.assignee_id === assigneeId);
        if (index !== -1) {
            data.schedules[index].program_data = programData;
        } else {
            data.schedules.push(scheduleObj);
        }
        saveLocalData(data);
        return { success: true };
    },

    async getSchedules() {
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('schedules').select('*');
            return data || [];
        }
        return getLocalData().schedules;
    },

    // 3.8. DUYURU SİSTEMİ (Video, Resim, PDF Destekli)
    async addAnnouncement(title, content, fileObj = null) {
        let fileUrl = "";
        let fileName = "";
        let fileType = "";

        if (fileObj) {
            fileName = fileObj.name;
            fileType = fileObj.type;
            
            if (!isOfflineMode) {
                // Supabase Storage üzerine dosya yükleme
                const filePath = `announcements/${Date.now()}_${fileName}`;
                const { data: uploadData, error: uploadError } = await supabaseClient.storage
                    .from('nobel-media')
                    .upload(filePath, fileObj.file);
                if (uploadError) throw uploadError;
                
                const { data: publicUrlData } = supabaseClient.storage
                    .from('nobel-media')
                    .getPublicUrl(filePath);
                fileUrl = publicUrlData.publicUrl;
            } else {
                // Çevrimdışı modda görsel Base64 simülasyonu veya mock link
                fileUrl = fileObj.mockUrl || "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500";
            }
        }

        const newAnn = {
            id: 'a_' + Date.now(),
            title,
            content,
            file_url: fileUrl,
            file_name: fileName,
            file_type: fileType,
            created_at: new Date().toISOString()
        };

        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('announcements').insert([newAnn]).select();
            return data ? data[0] : null;
        }

        const data = getLocalData();
        data.announcements.unshift(newAnn);
        saveLocalData(data);
        return newAnn;
    },

    async deleteAnnouncement(annId) {
        if (!isOfflineMode) {
            await supabaseClient.from('announcements').delete().eq('id', annId);
            return { success: true };
        }
        const data = getLocalData();
        data.announcements = data.announcements.filter(a => a.id !== annId);
        saveLocalData(data);
        return { success: true };
    },

    async getAnnouncements() {
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('announcements').select('*').order('created_at', { ascending: false });
            return data || [];
        }
        return getLocalData().announcements.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    },

    // 3.9. SOHBET & GRUP SİSTEMİ (Yalnızca Yazılı Mesajlar)
    async addChat(type, name, memberIds) {
        const newChat = {
            id: 'ch_' + Date.now(),
            type,
            name: type === 'group' ? name : "Özel Sohbet",
            memberIds,
            lastMessage: "",
            lastMessageTime: new Date().toISOString()
        };

        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('chats').insert([newChat]).select();
            // Chat üyelerini ekle
            const chatMembers = memberIds.map(uid => ({ chat_id: data[0].id, user_id: uid }));
            await supabaseClient.from('chat_members').insert(chatMembers);
            return data ? data[0] : null;
        }

        const data = getLocalData();
        data.chats.push(newChat);
        saveLocalData(data);
        return newChat;
    },

    async getChats() {
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('chats').select('*');
            return data || [];
        }
        return getLocalData().chats;
    },

    async getMessages(chatId) {
        if (!isOfflineMode) {
            const { data } = await supabaseClient
                .from('messages')
                .select('*')
                .eq('chat_id', chatId)
                .order('created_at', { ascending: true });
            return data || [];
        }
        const data = getLocalData();
        return data.messages.filter(m => m.chat_id === chatId).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    },

    async sendMessage(chatId, senderId, senderName, text) {
        const newMsg = {
            id: 'm_' + Date.now(),
            chat_id: chatId,
            sender_id: senderId,
            sender_name: senderName,
            text,
            created_at: new Date().toISOString()
        };

        if (!isOfflineMode) {
            await supabaseClient.from('messages').insert([newMsg]);
            await supabaseClient.from('chats').update({ lastMessage: text, lastMessageTime: newMsg.created_at }).eq('id', chatId);
            return newMsg;
        }

        const data = getLocalData();
        data.messages.push(newMsg);
        // Chat son mesaj güncelle
        const chatIndex = data.chats.findIndex(c => c.id === chatId);
        if (chatIndex !== -1) {
            data.chats[chatIndex].lastMessage = text;
            data.chats[chatIndex].lastMessageTime = newMsg.created_at;
        }
        saveLocalData(data);
        return newMsg;
    },

    // 3.10. ÖDEV İŞLEMLERİ
    async addHomework(title, description, dueDate, assignedBy, assignees) {
        const newHw = {
            id: 'hw_' + Date.now(),
            title,
            description,
            due_date: dueDate,
            assigned_by: assignedBy,
            assignees // [{type: 'class'/'student', id: 'c1'/'studentId'}]
        };

        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('homeworks').insert([newHw]).select();
            // Eşleştirmeleri yap
            const hAssignees = assignees.map(a => ({ homework_id: data[0].id, assignee_type: a.type, assignee_id: a.id }));
            await supabaseClient.from('homework_assignees').insert(hAssignees);
            return data ? data[0] : null;
        }

        const data = getLocalData();
        data.homeworks.push(newHw);
        saveLocalData(data);
        return newHw;
    },

    async getHomeworks() {
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('homeworks').select('*');
            return data || [];
        }
        return getLocalData().homeworks;
    },

    async submitHomework(studentId, homeworkId, note) {
        const submission = {
            studentId,
            homeworkId,
            status: "Completed",
            completion_date: new Date().toISOString(),
            student_note: note
        };

        if (!isOfflineMode) {
            await supabaseClient.from('homework_submissions').upsert(submission);
            return { success: true };
        }

        const data = getLocalData();
        const index = data.homeworkSubmissions.findIndex(s => s.studentId === studentId && s.homeworkId === homeworkId);
        if (index !== -1) {
            data.homeworkSubmissions[index] = submission;
        } else {
            data.homeworkSubmissions.push(submission);
        }
        saveLocalData(data);
        return { success: true };
    },

    async getHomeworkSubmissions() {
        if (!isOfflineMode) {
            const { data } = await supabaseClient.from('homework_submissions').select('*');
            return data || [];
        }
        return getLocalData().homeworkSubmissions;
    },

    // 3.11. HEDEF NETLER
    async saveTargetNets(studentId, targetObj) {
        if (!isOfflineMode) {
            await supabaseClient.from('users').update({
                target_tyt: targetObj.tyt,
                target_say: targetObj.say,
                target_ea: targetObj.ea,
                target_soz: targetObj.soz
            }).eq('id', studentId);
            return { success: true };
        }
        const data = getLocalData();
        const index = data.users.findIndex(u => u.id === studentId);
        if (index !== -1) {
            data.users[index].target_tyt = targetObj.tyt;
            data.users[index].target_say = targetObj.say;
            data.users[index].target_ea = targetObj.ea;
            data.users[index].target_soz = targetObj.soz;
            saveLocalData(data);
        }
        return { success: true };
    }
};

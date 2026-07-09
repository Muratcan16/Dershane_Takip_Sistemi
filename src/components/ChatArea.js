// Nobel Eğitim Kurumları - Anlık Yazılı Sohbet ve Grup Sistemi Bileşeni
const ChatAreaComponent = {
    activeChatId: null,
    pollIntervalId: null,

    render(containerId, currentUser, allUsers) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = `
            <div class="chat-layout">
                <!-- Sol Kısım: Sohbet Listesi -->
                <div class="chat-sidebar">
                    <div class="chat-sidebar-header">
                        <h4>Mesajlarım</h4>
                        <button id="btn-new-chat" class="btn-primary" style="width: auto; padding: 0.5rem; border-radius: 50%;">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                    <div id="chat-list-container" class="chat-rooms-list">
                        <!-- Sohbetler buraya yüklenecek -->
                    </div>
                </div>

                <!-- Sağ Kısım: Sohbet Penceresi -->
                <div class="chat-main">
                    <div id="chat-header-container" class="chat-header">
                        <div class="chat-room-avatar"><i class="fa-solid fa-comments"></i></div>
                        <div>
                            <div class="chat-room-name">Sohbet Seçin</div>
                            <div class="chat-room-preview">Mesajlaşmaya başlamak için soldan bir kişi veya grup seçin.</div>
                        </div>
                    </div>
                    
                    <div id="chat-messages-area" class="chat-messages-area">
                        <div style="text-align: center; color: var(--text-muted); margin: auto;">
                            <i class="fa-regular fa-comment-dots" style="font-size: 3rem; margin-bottom: 1rem; display: block; color: var(--primary);"></i>
                            Bir sohbet odası seçin
                        </div>
                    </div>

                    <div class="chat-input-area" style="display: none;" id="chat-input-row">
                        <input type="text" id="chat-text-input" class="chat-input" placeholder="Bir mesaj yazın...">
                        <button id="chat-send-btn" class="chat-send-btn">
                            <i class="fa-solid fa-paper-plane"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        this.loadChatList(currentUser, allUsers);

        // Yeni Mesaj/Grup Butonu
        const btnNew = document.getElementById("btn-new-chat");
        btnNew.addEventListener("click", () => {
            this.showNewChatModal(currentUser, allUsers);
        });

        // Mesaj gönderme butonu ve enter tuşu
        const sendBtn = document.getElementById("chat-send-btn");
        const chatInput = document.getElementById("chat-text-input");

        const triggerSend = async () => {
            const text = chatInput.value.trim();
            if (!text || !this.activeChatId) return;
            
            chatInput.value = "";
            await dbService.sendMessage(this.activeChatId, currentUser.id, currentUser.name, text);
            this.loadMessages(this.activeChatId, currentUser.id);
            this.loadChatList(currentUser, allUsers); // Son mesaj önizlemesini güncelle
        };

        sendBtn.addEventListener("click", triggerSend);
        chatInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                triggerSend();
            }
        });
    },

    async loadChatList(currentUser, allUsers) {
        const chats = await dbService.getChats();
        const listContainer = document.getElementById("chat-list-container");
        if (!listContainer) return;

        listContainer.innerHTML = "";

        // Sadece kullanıcının dahil olduğu sohbetleri getir
        const myChats = chats.filter(c => c.memberIds.includes(currentUser.id));

        if (myChats.length === 0) {
            listContainer.innerHTML = `<div style="text-align:center; font-size:0.8rem; color: var(--text-muted); padding: 1.5rem;">Sohbet bulunmuyor. Yeni sohbet başlatmak için + butonuna basın.</div>`;
            return;
        }

        // Son mesaja göre sırala (en yeni en üstte)
        myChats.sort((a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime));

        myChats.forEach(chat => {
            let chatName = chat.name;
            let avatarHtml = `<i class="fa-solid fa-users" style="color: var(--primary-glow);"></i>`;

            // Eğer birebir mesaj ise, karşıdakinin adını göster
            if (chat.type === 'direct') {
                const recipientId = chat.memberIds.find(id => id !== currentUser.id);
                const recipient = allUsers.find(u => u.id === recipientId);
                chatName = recipient ? recipient.name : "Bilinmeyen Kullanıcı";
                avatarHtml = `<i class="fa-solid fa-user" style="color: var(--primary-glow);"></i>`;
            }

            const item = document.createElement("div");
            item.className = `chat-room-item ${this.activeChatId === chat.id ? 'active' : ''}`;
            item.innerHTML = `
                <div class="chat-room-avatar">${avatarHtml}</div>
                <div class="chat-room-info">
                    <div class="chat-room-name">${chatName}</div>
                    <div class="chat-room-preview">${chat.lastMessage || 'Henüz mesaj yok...'}</div>
                </div>
            `;

            item.addEventListener("click", () => {
                // Aktif sohbeti değiştir
                const prevActive = listContainer.querySelector(".chat-room-item.active");
                if (prevActive) prevActive.classList.remove("active");
                item.classList.add("active");
                
                this.openChatRoom(chat.id, chatName, avatarHtml, currentUser);
            });

            listContainer.appendChild(item);
        });
    },

    openChatRoom(chatId, chatName, avatarHtml, currentUser) {
        this.activeChatId = chatId;
        
        // Başlığı Güncelle
        const header = document.getElementById("chat-header-container");
        header.innerHTML = `
            <div class="chat-room-avatar">${avatarHtml}</div>
            <div>
                <div class="chat-room-name">${chatName}</div>
                <div class="chat-room-preview">Aktif Sohbet Odası</div>
            </div>
        `;

        // Giriş satırını göster
        const inputRow = document.getElementById("chat-input-row");
        inputRow.style.display = "flex";

        // Mesajları yükle ve poller'ı başlat
        this.loadMessages(chatId, currentUser.id);

        if (this.pollIntervalId) clearInterval(this.pollIntervalId);
        // Her 2 saniyede bir yeni mesajları kontrol et (anlık mesajlaşma hissi)
        this.pollIntervalId = setInterval(() => {
            this.loadMessages(chatId, currentUser.id);
        }, 2000);
    },

    async loadMessages(chatId, currentUserId) {
        const messages = await dbService.getMessages(chatId);
        const area = document.getElementById("chat-messages-area");
        if (!area || this.activeChatId !== chatId) return;

        // Mevcut kaydırma konumunu kaydet (en alttaysa otomatik kaydıracağız)
        const isScrolledToBottom = area.scrollHeight - area.clientHeight <= area.scrollTop + 50;

        let messageHtml = "";
        if (messages.length === 0) {
            messageHtml = `<div style="text-align: center; color: var(--text-muted); margin: auto;">Henüz mesaj yok. İlk mesajı yazın!</div>`;
        } else {
            messages.forEach(msg => {
                const isSent = msg.sender_id === currentUserId;
                const bubbleClass = isSent ? "sent" : "received";
                
                let timeStr = "";
                try {
                    const dateObj = new Date(msg.created_at);
                    timeStr = String(dateObj.getHours()).padStart(2, '0') + ":" + String(dateObj.getMinutes()).padStart(2, '0');
                } catch(e) {}

                messageHtml += `
                    <div class="message-bubble ${bubbleClass}">
                        ${!isSent ? `<div class="message-sender">${msg.sender_name}</div>` : ''}
                        <div>${msg.text}</div>
                        <div class="message-time">${timeStr}</div>
                    </div>
                `;
            });
        }

        area.innerHTML = messageHtml;

        // Kullanıcı önceden en alttaysa veya yeni oda açıldıysa en alta kaydır
        if (isScrolledToBottom || area.getAttribute("data-loaded") !== chatId) {
            area.scrollTop = area.scrollHeight;
            area.setAttribute("data-loaded", chatId);
        }
    },

    showNewChatModal(currentUser, allUsers) {
        let modal = document.getElementById("new-chat-modal");
        if (modal) modal.remove();

        modal = document.createElement("div");
        modal.id = "new-chat-modal";
        modal.className = "modal-overlay";

        // Sohbet başlatılabilecek diğer kullanıcılar listesi
        const otherUsers = allUsers.filter(u => u.id !== currentUser.id && u.role !== 'admin');

        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3 class="modal-title">Yeni Sohbet / Grup</h3>
                    <button class="modal-close" onclick="document.getElementById('new-chat-modal').remove()">&times;</button>
                </div>
                
                <div class="login-tabs" style="margin-bottom: 1.5rem;">
                    <button id="tab-new-direct" class="login-tab active">Birebir Sohbet</button>
                    <button id="tab-new-group" class="login-tab">Grup Sohbeti</button>
                </div>

                <!-- Birebir Sohbet Paneli -->
                <div id="panel-new-direct" class="new-chat-panel">
                    <div class="search-container">
                        <i class="fa-solid fa-magnifying-glass"></i>
                        <input type="text" id="input-search-direct" class="search-input" placeholder="Kullanıcı ara...">
                    </div>
                    <div class="table-responsive" style="max-height: 250px; border: none;">
                        <ul id="direct-users-list" style="list-style: none;">
                            <!-- JS ile doldurulacak -->
                        </ul>
                    </div>
                </div>

                <!-- Grup Sohbeti Paneli -->
                <div id="panel-new-group" class="new-chat-panel" style="display: none;">
                    <div class="form-group">
                        <label class="input-label">Grup Adı</label>
                        <input type="text" id="input-group-name" class="form-input" style="padding-left:1rem;" placeholder="Örn: 12-A Soru Paylaşım">
                    </div>
                    <label class="input-label">Üye Seçin</label>
                    <div class="table-responsive" style="max-height: 200px; border: 1px solid var(--border); padding: 0.5rem; margin-bottom: 1rem;">
                        <ul id="group-users-list" style="list-style: none;">
                            <!-- JS ile doldurulacak -->
                        </ul>
                    </div>
                    <button id="btn-create-group-submit" class="btn-primary">Grup Oluştur</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Birebir listesini çiz
        const renderDirectList = (searchQuery = "") => {
            const list = document.getElementById("direct-users-list");
            list.innerHTML = "";
            
            const filtered = otherUsers.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()));

            if (filtered.length === 0) {
                list.innerHTML = `<li style="padding: 1rem; text-align:center; color: var(--text-muted);">Kullanıcı bulunamadı.</li>`;
                return;
            }

            filtered.forEach(u => {
                const li = document.createElement("li");
                li.style.display = "flex";
                li.style.justify = "space-between";
                li.style.alignItems = "center";
                li.style.padding = "0.7rem 0.5rem";
                li.style.borderBottom = "1px solid var(--border)";
                li.style.cursor = "pointer";
                li.innerHTML = `
                    <div>
                        <div style="font-weight: 600; font-size: 0.9rem;">${u.name}</div>
                        <div style="font-size: 0.75rem; color: var(--primary-glow);">${u.role === 'teacher' ? 'Öğretmen' : 'Öğrenci'}</div>
                    </div>
                    <button class="btn-secondary" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;"><i class="fa-regular fa-comment"></i> Mesaj At</button>
                `;

                li.addEventListener("click", async () => {
                    // Zaten bu kişiyle chat var mı kontrol et
                    const chats = await dbService.getChats();
                    let existing = chats.find(c => c.type === 'direct' && c.memberIds.includes(currentUser.id) && c.memberIds.includes(u.id));
                    
                    if (!existing) {
                        // Yeni birebir sohbet oluştur
                        existing = await dbService.addChat('direct', '', [currentUser.id, u.id]);
                    }
                    modal.remove();
                    this.loadChatList(currentUser, allUsers);
                    this.openChatRoom(existing.id, u.name, `<i class="fa-solid fa-user" style="color: var(--primary-glow);"></i>`, currentUser);
                });

                list.appendChild(li);
            });
        };

        // Grup listesini çiz (Checklist şeklinde)
        const renderGroupList = () => {
            const list = document.getElementById("group-users-list");
            list.innerHTML = "";

            otherUsers.forEach(u => {
                const li = document.createElement("li");
                li.style.display = "flex";
                li.style.alignItems = "center";
                li.style.gap = "0.8rem";
                li.style.padding = "0.5rem";
                li.innerHTML = `
                    <input type="checkbox" value="${u.id}" class="group-member-checkbox" style="width: 16px; height: 16px; accent-color: var(--primary);">
                    <div>
                        <span style="font-weight:600; font-size:0.85rem;">${u.name}</span>
                        <span style="font-size:0.7rem; color: var(--text-muted); margin-left: 0.5rem;">(${u.role === 'teacher' ? 'Öğretmen' : 'Öğrenci'})</span>
                    </div>
                `;
                list.appendChild(li);
            });
        };

        renderDirectList();
        renderGroupList();

        // Sekme geçişleri
        const tabDirect = document.getElementById("tab-new-direct");
        const tabGroup = document.getElementById("tab-new-group");
        const panelDirect = document.getElementById("panel-new-direct");
        const panelGroup = document.getElementById("panel-new-group");

        tabDirect.addEventListener("click", () => {
            tabDirect.classList.add("active");
            tabGroup.classList.remove("active");
            panelDirect.style.display = "block";
            panelGroup.style.display = "none";
        });

        tabGroup.addEventListener("click", () => {
            tabGroup.classList.add("active");
            tabDirect.classList.remove("active");
            panelGroup.style.display = "block";
            panelDirect.style.display = "none";
        });

        // Arama kutusu
        const searchInput = document.getElementById("input-search-direct");
        searchInput.addEventListener("input", (e) => {
            renderDirectList(e.target.value);
        });

        // Grup oluştur submit
        const btnCreateGroup = document.getElementById("btn-create-group-submit");
        btnCreateGroup.addEventListener("click", async () => {
            const groupName = document.getElementById("input-group-name").value.trim();
            if (!groupName) {
                alert("Lütfen grup adını girin.");
                return;
            }

            const checkedBoxes = document.querySelectorAll(".group-member-checkbox:checked");
            const memberIds = [currentUser.id];
            checkedBoxes.forEach(cb => memberIds.push(cb.value));

            if (memberIds.length < 2) {
                alert("Gruba en az 1 kişi eklemelisiniz.");
                return;
            }

            const newGroup = await dbService.addChat('group', groupName, memberIds);
            modal.remove();
            this.loadChatList(currentUser, allUsers);
            this.openChatRoom(newGroup.id, groupName, `<i class="fa-solid fa-users" style="color: var(--primary-glow);"></i>`, currentUser);
        });
    },

    destroy() {
        if (this.pollIntervalId) {
            clearInterval(this.pollIntervalId);
            this.pollIntervalId = null;
        }
        this.activeChatId = null;
    }
};

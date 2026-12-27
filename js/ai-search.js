let currentConversationId = null;

// Batas waktu per permintaan AI. Tanpa ini, satu permintaan yang menggantung
// membuat indikator "Sedang mengetik..." tampil selamanya dan tombol kirim mati.
const AI_REQUEST_TIMEOUT_MS = 60000;
const AI_LIST_TIMEOUT_MS = 15000;

async function fetchAiWithTimeout(url, options = {}, timeoutMs = AI_REQUEST_TIMEOUT_MS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
}

function getSanitizedMediaUrl(url) {
    if (!url || typeof url !== "string") return null;
    try {
        const parsed = new URL(url, window.location.href);
        if (parsed.protocol !== "https:" && parsed.origin !== window.location.origin) return null;
        return parsed.href;
    } catch (e) {
        return null;
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    if (!isLoggedIn()) {
        showMessageModal(
            "Login Diperlukan",
            "Silakan masuk atau daftar akun terlebih dahulu untuk menggunakan Smart Search AI."
        );
        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);
        return;
    }

    const chatMessages = document.getElementById("chatMessages");
    const chatInput = document.getElementById("chatInput");
    const sendBtn = document.getElementById("sendChatBtn");
    const newChatBtn = document.getElementById("newChatBtn");
    const advancedToggle = document.getElementById("aiAdvancedToggle");
    const sidebar = document.getElementById("conversationsSidebar");
    const toggleSidebarBtn = document.getElementById("toggleSidebarBtn");
    const closeSidebarBtn = document.getElementById("closeSidebarBtn");

    const deleteConfirmModal = document.getElementById("deleteConfirmModal");
    const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
    const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
    const deleteConfirmBody = document.getElementById("deleteConfirmBody");

    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const closeLightbox = document.getElementById("closeLightbox");

    function openImagePreview(url) {
        const safeUrl = getSanitizedMediaUrl(url);
        if (!safeUrl || !lightbox || !lightboxImg) return;
        lightboxImg.src = safeUrl;
        lightbox.classList.add("open");
    }

    function closeImagePreview() {
        if (!lightbox || !lightboxImg) return;
        lightbox.classList.remove("open");
        lightboxImg.src = "";
    }

    closeLightbox?.addEventListener("click", closeImagePreview);

    lightbox?.addEventListener("click", (e) => {
        if (e.target === lightbox) closeImagePreview();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightbox?.classList.contains("open")) {
            closeImagePreview();
        }
    });

    let deleteConfirmationResolver = null;

    if (typeof isAdvancedModeActive === "function" && advancedToggle) {
        advancedToggle.checked = isAdvancedModeActive();
    }

    advancedToggle?.addEventListener("change", () => {
        if (
            advancedToggle.checked &&
            typeof isAdvancedModeActive === "function" &&
            !isAdvancedModeActive()
        ) {
            advancedToggle.checked = false;

            showMessageModal(
                "Advanced Search Belum Aktif",
                "Aktifkan Advanced Search terlebih dahulu lewat menu di halaman utama (☰ > Advanced Search) sebelum menyertakannya di sini."
            );
        }
    });

    toggleSidebarBtn?.addEventListener("click", () => {
        sidebar.classList.add("open");
    });

    closeSidebarBtn?.addEventListener("click", () => {
        sidebar.classList.remove("open");
    });

    function showDeleteConfirmation(title) {
        return new Promise(resolve => {
            deleteConfirmationResolver = resolve;

            const safeTitle = title || "percakapan ini";

            deleteConfirmBody.textContent = `“${safeTitle}” akan dihapus dan tidak dapat dipulihkan.`;

            deleteConfirmModal.classList.add("open");
            deleteConfirmModal.setAttribute("aria-hidden", "false");

            requestAnimationFrame(() => {
                confirmDeleteBtn.focus();
            });
        });
    }

    function closeDeleteConfirmation(result) {
        if (!deleteConfirmationResolver) return;

        const resolve = deleteConfirmationResolver;

        deleteConfirmationResolver = null;

        deleteConfirmModal.classList.remove("open");
        deleteConfirmModal.setAttribute("aria-hidden", "true");

        resolve(result);
    }

    cancelDeleteBtn?.addEventListener("click", () => {
        closeDeleteConfirmation(false);
    });

    confirmDeleteBtn?.addEventListener("click", () => {
        closeDeleteConfirmation(true);
    });

    deleteConfirmModal?.addEventListener("click", e => {
        if (e.target === deleteConfirmModal) {
            closeDeleteConfirmation(false);
        }
    });

    document.addEventListener("keydown", e => {
        if (
            e.key === "Escape" &&
            deleteConfirmModal?.classList.contains("open")
        ) {
            closeDeleteConfirmation(false);
        }
    });

    async function loadConversations() {
        try {
            const response = await fetchAiWithTimeout(
                `${WORKER_BASE_URL}/ai/conversations`,
                {
                    headers: {
                        Authorization: `Bearer ${getAccessToken()}`
                    }
                },
                AI_LIST_TIMEOUT_MS
            );

            const data = await parseWorkerResponse(response);

            renderConversationsList(data.conversations || []);
        } catch (err) {
            console.error("Gagal memuat daftar percakapan:", err);
        }
    }

    function renderConversationsList(conversations) {
        const list = document.getElementById("conversationsList");

        list.innerHTML = "";

        if (conversations.length === 0) {
            list.innerHTML = `
                <p class="ai-empty-note">
                    Belum ada percakapan.
                </p>
            `;

            return;
        }

        conversations.forEach(conv => {
            const item = document.createElement("div");

            item.className = "ai-conversation-item";

            if (conv.id === currentConversationId) {
                item.classList.add("active");
            }

            item.innerHTML = `
                <span class="ai-conv-title">
                    ${escapeHtml(conv.title)}
                </span>

                <span
                    class="ai-conv-delete"
                    title="Hapus"
                >
                    🗑️
                </span>
            `;

            item.querySelector(".ai-conv-title").addEventListener(
                "click",
                () => {
                    openConversation(conv.id);

                    sidebar.classList.remove("open");
                }
            );

            item.querySelector(".ai-conv-delete").addEventListener(
                "click",
                async e => {
                    e.stopPropagation();

                    const confirmed = await showDeleteConfirmation(conv.title);

                    if (confirmed) {
                        await deleteConversation(conv.id);
                    }
                }
            );

            list.appendChild(item);
        });
    }

    async function deleteConversation(conversationId) {
        try {
            const response = await fetchAiWithTimeout(
                `${WORKER_BASE_URL}/ai/conversations?conversationId=${encodeURIComponent(conversationId)}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${getAccessToken()}`
                    }
                }
            );

            const data = await parseWorkerResponse(response);

            if (!response.ok || !data?.success) {
                throw new Error(data?.message || "Gagal menghapus percakapan.");
            }

            if (conversationId === currentConversationId) {
                currentConversationId = null;
                resetChatView();
            }

            await loadConversations();
        } catch (err) {
            console.error("Gagal menghapus percakapan:", err);

            showMessageModal(
                "Gagal",
                err.message || "Tidak dapat menghapus percakapan. Coba lagi."
            );
        }
    }

    async function openConversation(conversationId) {
        currentConversationId = conversationId;

        chatMessages.innerHTML = "";

        try {
            const response = await fetchAiWithTimeout(
                `${WORKER_BASE_URL}/ai/messages?conversationId=${encodeURIComponent(conversationId)}`,
                {
                    headers: {
                        Authorization: `Bearer ${getAccessToken()}`
                    }
                }
            );

            const data = await parseWorkerResponse(response);

            (data.messages || []).forEach(msg => {
                renderMessage(msg.role, msg.content, msg.images || null);
            });

            scrollChatToBottom();

            await loadConversations();
        } catch (err) {
            showMessageModal("Gagal", "Tidak dapat memuat riwayat percakapan.");
        }
    }

    function resetChatView() {
        chatMessages.innerHTML = `
            <div class="ai-welcome-message">

                <h2>
                    👋 Halo! Aku Smart Search AI
                </h2>

                <p>
                    Ceritakan gambar seperti apa yang kamu cari,
                    atau ajak aku ngobrol santai.
                </p>

            </div>
        `;
    }

    newChatBtn.addEventListener("click", async () => {
        try {
            const response = await fetchAiWithTimeout(
                `${WORKER_BASE_URL}/ai/conversations`,
                {
                    method: "POST",

                    headers: {
                        Authorization: `Bearer ${getAccessToken()}`
                    }
                }
            );

            const data = await parseWorkerResponse(response);

            if (data.success && data.conversation) {
                currentConversationId = data.conversation.id;

                resetChatView();

                await loadConversations();

                sidebar.classList.remove("open");
            } else if (data.message) {
                showMessageModal("Gagal", data.message);
            }
        } catch (err) {
            showMessageModal("Gagal", "Tidak dapat membuat percakapan baru.");
        }
    });

    async function sendMessage() {
        const message = chatInput.value.trim();

        if (!message) return;

        if (!currentConversationId) {
            try {
                const response = await fetchAiWithTimeout(
                    `${WORKER_BASE_URL}/ai/conversations`,
                    {
                        method: "POST",

                        headers: {
                            Authorization: `Bearer ${getAccessToken()}`
                        }
                    }
                );

                const data = await parseWorkerResponse(response);

                if (data.success && data.conversation) {
                    currentConversationId = data.conversation.id;

                    resetChatView();
                } else {
                    showMessageModal("Gagal", data.message || "Tidak dapat memulai percakapan.");
                    return;
                }
            } catch (err) {
                showMessageModal("Gagal", "Tidak dapat memulai percakapan.");

                return;
            }
        }

        chatInput.value = "";

        chatInput.style.height = "auto";

        sendBtn.disabled = true;

        renderMessage("user", message, null);

        scrollChatToBottom();

        const typingEl = renderTypingIndicator();

        try {
            const historyPayload = collectHistoryForContext();

            const response = await fetchAiWithTimeout(`${WORKER_BASE_URL}/ai/chat`, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",

                    Authorization: `Bearer ${getAccessToken()}`
                },

                body: JSON.stringify({
                    conversationId: currentConversationId,

                    message,

                    history: historyPayload,

                    advanced: advancedToggle.checked
                })
            });

            const data = await parseWorkerResponse(response);

            typingEl.remove();

            if (!data.success) {
                renderMessage(
                    "assistant",

                    data.message || "Maaf, terjadi kesalahan. Coba lagi.",

                    null
                );
            } else {
                renderMessage(
                    "assistant",

                    data.reply,

                    data.searchResults || null
                );
            }

            scrollChatToBottom();

            // Muat ulang daftar di latar belakang; jangan tahan tombol kirim.
            loadConversations();
        } catch (err) {
            typingEl.remove();

            renderMessage(
                "assistant",

                err && err.name === "AbortError"
                    ? "Server terlalu lama merespons. Coba kirim lagi."
                    : "Tidak bisa terhubung ke server. Periksa koneksi internet kamu.",

                null
            );
        } finally {
            sendBtn.disabled = false;
        }
    }

    sendBtn.addEventListener("click", sendMessage);

    chatInput.addEventListener("keydown", e => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();

            sendMessage();
        }
    });

    chatInput.addEventListener("input", () => {
        chatInput.style.height = "auto";

        chatInput.style.height = `${chatInput.scrollHeight}px`;
    });

    function renderMessage(role, content, images) {
        const welcome = chatMessages.querySelector(".ai-welcome-message");

        if (welcome) {
            welcome.remove();
        }

        const wrapper = document.createElement("div");

        wrapper.className = `ai-message ${role}`;

        const bubble = document.createElement("div");

        bubble.className = "ai-message-bubble";

        bubble.textContent = content;

        wrapper.appendChild(bubble);

        if (role === "assistant" && images && images.length > 0) {
            const toggleBtn = document.createElement("button");

            toggleBtn.className = "ai-image-drawer-toggle";

            toggleBtn.textContent = `🖼️ Lihat ${images.length} gambar hasil pencarian`;

            const drawer = document.createElement("div");

            drawer.className = "ai-image-drawer";

            images.slice(0, 10).forEach(img => {
                const card = document.createElement("div");

                card.className = "ai-drawer-card";

                const safeThumbUrl = getSanitizedMediaUrl(img.medium);

                card.innerHTML = `
                        <img
                            src="${escapeHtml(safeThumbUrl || "")}"
                            alt="${escapeHtml(img.alt || "Hasil pencarian")}"
                            loading="lazy"
                            decoding="async"
                            referrerpolicy="no-referrer"
                            class="lazy-photo-img"
                        >

                        <span class="ai-drawer-provider">
                            ${escapeHtml(img.provider || "")}
                        </span>
                    `;

                card.addEventListener("click", () => {
                    openImagePreview(img.large || img.medium);
                });

                drawer.appendChild(card);
            });

            toggleBtn.addEventListener("click", () => {
                const isOpen = drawer.classList.toggle("open");

                toggleBtn.textContent = isOpen
                    ? "🔼 Sembunyikan gambar"
                    : `🖼️ Lihat ${images.length} gambar hasil pencarian`;
            });

            wrapper.appendChild(toggleBtn);

            wrapper.appendChild(drawer);
        }

        chatMessages.appendChild(wrapper);

        wrapper.querySelectorAll(".lazy-photo-img").forEach(img => {
            img.addEventListener(
                "error",

                function onImgError() {
                    this.removeEventListener("error", onImgError);

                    this.src = "assets/no-image.jpg";
                }
            );
        });
    }

    function renderTypingIndicator() {
        const el = document.createElement("div");

        el.className = "ai-typing-indicator";

        el.textContent = "Sedang mengetik...";

        chatMessages.appendChild(el);

        scrollChatToBottom();

        return el;
    }

    function collectHistoryForContext() {
        const bubbles = Array.from(
            chatMessages.querySelectorAll(".ai-message")
        );

        return bubbles.slice(-6).map(el => ({
            role: el.classList.contains("user") ? "user" : "assistant",

            content: el.querySelector(".ai-message-bubble").textContent.slice(0, 1000)
        }));
    }

    function scrollChatToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function escapeHtml(str) {
        if (str === null || str === undefined) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    await loadConversations();
});
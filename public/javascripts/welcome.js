let user = null;
let current = null;

async function loadUserData() {

    const token = localStorage.getItem("chat-token");

    if (!token) {
        window.location.href = "/pages/index.html";
        return;
    }

    try {

        // Fetch user + chats in parallel
        const [userRes, chatRes] = await Promise.all([
            fetch("/api/v1/user/me", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            }),
            fetch("/api/v1/chat/get", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            })
        ]);

        const userResult = await userRes.json();
        const chatResult = await chatRes.json();

        if (!userRes.ok) {
            window.location.href = "/pages/index.html";
            return;
        }

        if (!chatRes.ok) {
            alert(chatResult.message);
            return;
        }

        user = userResult.data;

        document.getElementById("show-name").innerText =
            `${user.firstName} ${user.lastName}`;

        const chats = chatResult.data;

        if (!chats.length) return;

        chatList.innerHTML = "";

        // Use fragment for better DOM performance
        const fragment = document.createDocumentFragment();

        chats.forEach(chat => {

            const participant = chat.participants.find(p => p._id !== user._id);

            const item = document.createElement("div");
            item.className = "chat-item";
            item.setAttribute("user", participant._id);

            const unread = chat.unreadCount?.[user._id] || 0;

            item.innerHTML = `
                <div class="chat-info">
                    <div class="chat-name">${participant.firstName} ${participant.lastName}</div>
                    <div class="chat-last">${chat.lastMessage?.text || ""}</div>
                </div>

                <div class="chat-meta">
                    ${unread > 0 ? `<div class="message-badge">${unread}</div>` : ""}
                    <span class="online-dot"></span>
                </div>
            `;

            fragment.appendChild(item);
        });

        chatList.appendChild(fragment);

        socket.emit("send-chat", chats);

    } catch (err) {
        console.error("Load error:", err);
    }
}

loadUserData();


// SOCKET CONNECTION
const socket = io("https://zr2nmq8h-8000.inc1.devtunnels.ms/chat", {
    auth: { token: localStorage.getItem("chat-token") }
});


// UI ELEMENTS
const mainTab = document.querySelector(".main");
const onlineUsersList = document.querySelector(".online-users .list");
const chatContainer = document.querySelector(".chat-container");
const chatUserName = document.getElementById("chat-user");

const backBtn = document.getElementById("backBtn");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const messages = document.getElementById("messages");
const chatTab = document.getElementById("chatTab");
const chatList = document.querySelector(".conversations .list");

// ==========================
// ONLINE USERS LIST
// ==========================

socket.on("online-users", (users) => {

    console.log("Online users:", users);

    if (!users.length) return;

    onlineUsersList.innerHTML = "";

    users.forEach((user) => {

        const item = document.createElement("div");

        item.className = "item";

        item.setAttribute("online-user", user._id);

        item.innerHTML = `
        ${user.firstName} ${user.lastName}
        <span class="status">● online</span>
        `;

        onlineUsersList.appendChild(item);

        const chat = document.querySelector(`.chat-item[user="${user._id}"]`);
        if (chat) chat.classList.add("online");
    });

});


// ==========================
// NEW USER JOINED
// ==========================

socket.on("user-joined", (user) => {

    console.log("New user joined:", user);

    let empty = onlineUsersList.querySelector(".no-online");
    if (empty) empty.remove();

    if (onlineUsersList.querySelector(`[online-user="${user._id}"]`)) return;

    const item = document.createElement("div");

    item.className = "item";

    item.setAttribute("online-user", user._id);

    item.innerHTML = `
        ${user.firstName} ${user.lastName}
        <span class="status">● online</span>
    `;

    onlineUsersList.appendChild(item);

    const chat = document.querySelector(`.chat-item[user="${user._id}"]`);
    if (chat) chat.classList.add("online");

});


// ==========================
// USER LEFT
// ==========================

socket.on("user-left", (userId) => {

    let userElement = onlineUsersList.querySelector(`[online-user="${userId}"]`);

    if (userElement) userElement.remove();

    if (!onlineUsersList.querySelector(".item")) onlineUsersList.innerHTML = `<div class="no-online">🔴 No Active Users</div>`;

    let chat = document.querySelector(`.chat-item[user="${userId}"]`);
    if (chat) chat.classList.remove("online");

});


// ==========================
// CLICK ONLINE USER
// ==========================

onlineUsersList.addEventListener("click", async (e) => {

    const userItem = e.target.closest(".item");

    if (!userItem) return;

    let userId = userItem.getAttribute("online-user");

    current = userId;
    console.log("Opening chat with:", userId);

    let userName = userItem.innerText.replace("● online", "").trim();

    chatUserName.innerText = userName;

    // hide online users
    mainTab.classList.add("hidden");

    // show chat
    chatContainer.classList.remove("hidden");

    let token = localStorage.getItem("chat-token");

    if (!token) {
        window.location.href = "/pages/index.html";
        return;
    };

    if (!current) return;

    await seen();
    await chatSeenOnUI();

    const response = await fetch("/api/v1/message/get", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            user_id: current
        })
    });

    const result = await response.json();
    console.log(result);

    if (!response.ok) {
        alert(result.message);
        return;
    };

    console.log(result);

    if (!result.data.length) return;

    messages.innerHTML = "";

    result.data.forEach((m) => {

        let message = document.createElement("div");

        if (m.sender == user._id) {
            message.className = "message me";
        } else {
            message.className = "message other";
        }
        message.innerText = m.text;

        messages.appendChild(message);

        // scroll to latest message
        messages.scrollTop = messages.scrollHeight;

    });

});


// ==========================
// BACK BUTTON
// ==========================

backBtn.addEventListener("click", () => {

    current = null;

    chatContainer.classList.add("hidden");

    mainTab.classList.remove("hidden");

});


sendBtn.addEventListener("click", sendMessage);


messageInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
});

async function sendMessage() {

    let token = localStorage.getItem("chat-token");

    if (!token) {
        window.location.href = "/pages/index.html";
        return;
    };

    let text = messageInput.value.trim();
    if (!text || !current) return;

    addMyMessage(text);
    messageInput.value = "";

    const chat = document.querySelector(`.chat-item[user="${current}"]`);
    if (chat) chat.querySelector(".chat-last").innerText = text;

    const response = await fetch("/api/v1/message/create", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            to: current,
            message: text
        })
    });

    const result = await response.json();
    console.log(result);

    if (!response.ok) {
        alert(result.message);
        return;
    };

    if (!chat) {
        // remove "No Chats Found" message if it exists
        let empty = chatList.querySelector(".no-chat");
        if (empty) empty.remove();

        let fragment = document.createDocumentFragment();
        let item = document.createElement("div");
        let participant = result.data.chat.participants.find((item) => item._id !== user._id);

        item.className = "chat-item";
        item.setAttribute("user", participant._id);

        item.innerHTML = `
                <div class="chat-info">
                    <div class="chat-name">${participant.firstName} ${participant.lastName}</div>
                    <div class="chat-last">${result.data.chat?.lastMessage?.text || ""}</div>
                </div>

                <div class="chat-meta">
                    <span class="online-dot"></span>
                </div>
            `;

        fragment.appendChild(item);
        chatList.appendChild(fragment);

        socket.emit("send-chat", [result.data.chat]);
    }

    socket.emit("send-message", result.data);
}

function addMyMessage(text) {

    let message = document.createElement("div");
    message.className = "message me";
    message.innerText = text;

    let empty = messages.querySelector(".no-message");
    if (empty) empty.remove();

    messages.appendChild(message);

    // scroll to latest message
    messages.scrollTop = messages.scrollHeight;
}

socket.on("receive-message", async (data) => {

    console.log("New messsage received:", data);

    hideTyping();

    const chat = document.querySelector(`.chat-item[user="${data.message.sender}"]`);

    if (chat) {

        chat.querySelector(".chat-last").innerText = data.chat.lastMessage.text;

        if (current === data.message.sender) {
            let message = document.createElement("div");
            message.className = "message other";
            message.innerText = data.message.text;

            let empty = messages.querySelector(".no-message");
            if (empty) empty.remove();
            
            messages.appendChild(message);

            // scroll to latest message
            messages.scrollTop = messages.scrollHeight;

            await seen();
        } else {
            let unread = data.chat.unreadCount[user._id];
            let badge = chat.querySelector(".message-badge");

            if (unread > 0) {
                if (!badge) {
                    badge = document.createElement("div");
                    badge.className = "message-badge";
                    chat.querySelector(".chat-meta").prepend(badge);
                }

                badge.innerText = unread;
            }
        }
    } else {

        // remove "No Chats Found" message if it exists
        let empty = chatList.querySelector(".no-chat");
        if (empty) empty.remove();

        if (current === data.message.sender) {

            let fragment = document.createDocumentFragment();
            let item = document.createElement("div");
            let participant = data.chat.participants.find((item) => item._id !== user._id);

            item.className = "chat-item";
            item.setAttribute("user", participant._id);

            item.innerHTML = `
                <div class="chat-info">
                    <div class="chat-name">${participant.firstName} ${participant.lastName}</div>
                    <div class="chat-last">${data.chat?.lastMessage?.text || ""}</div>
                </div>

                <div class="chat-meta">
                    <span class="online-dot"></span>
                </div>
            `;

            fragment.appendChild(item);
            chatList.appendChild(fragment);

            let message = document.createElement("div");
            message.className = "message other";
            message.innerText = data.message.text;

            let empty = messages.querySelector(".no-message");
            if (empty) empty.remove();

            messages.appendChild(message);

            // scroll to latest message
            messages.scrollTop = messages.scrollHeight;

            await seen();

        } else {

            let fragment = document.createDocumentFragment();
            let item = document.createElement("div");
            let participant = data.chat.participants.find((item) => item._id !== user._id);

            item.className = "chat-item";
            item.setAttribute("user", participant._id);

            let unread = data.chat.unreadCount[user._id];

            item.innerHTML = `
                <div class="chat-info">
                    <div class="chat-name">${participant.firstName} ${participant.lastName}</div>
                    <div class="chat-last">${data.chat?.lastMessage?.text || ""}</div>
                </div>

                <div class="chat-meta">
                    ${unread > 0 ? `<div class="message-badge">${unread}</div>` : ""}
                    <span class="online-dot"></span>
                </div>
            `;

            fragment.appendChild(item);
            chatList.appendChild(fragment);
        }

        socket.emit("send-chat", [data.chat]);
    }

});


socket.on("get-online-chat", (data) => {
    if (data.length) {
        document.querySelectorAll(".chat-item").forEach((chat) => {
            if (data.includes(chat.getAttribute("user"))) chat.classList.add("online");
        });
    }

});


chatList.addEventListener("click", async (e) => {

    let userItem = e.target.closest(".chat-item");

    if (!userItem) return;

    let userId = userItem.getAttribute("user");

    current = userId;
    console.log("Opening chat with:", userId);

    await seen();
    await chatSeenOnUI();

    let userName = userItem.querySelector(".chat-name").innerText;

    chatUserName.innerText = userName;

    // hide online users
    mainTab.classList.add("hidden");

    // show chat
    chatContainer.classList.remove("hidden");

    let token = localStorage.getItem("chat-token");

    if (!token) {
        window.location.href = "/pages/index.html";
        return;
    };

    if (!current) return;

    const response = await fetch("/api/v1/message/get", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            user_id: current
        })
    });

    const result = await response.json();
    console.log(result);

    if (!response.ok) {
        alert(result.message);
        return;
    };

    console.log(result);

    if (!result.data.length) return;

    messages.innerHTML = "";

    result.data.forEach((m) => {

        let message = document.createElement("div");

        if (m.sender == user._id) {
            message.className = "message me";
        } else {
            message.className = "message other";
        }
        message.innerText = m.text;

        messages.appendChild(message);

        // scroll to latest message
        messages.scrollTop = messages.scrollHeight;

    });

});


async function seen() {

    let token = localStorage.getItem("chat-token");

    if (!token) {
        window.location.href = "/pages/index.html";
        return;
    };

    const response = await fetch("/api/v1/chat/seen", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ user_id: current })
    });

    const result = await response.json();
    console.log(result);

    return true;
}

async function chatSeenOnUI() {
    let chat = document.querySelector(`.chat-item[user="${current}"]`);
    if (chat) {
        let badge = chat.querySelector(".message-badge");
        if (badge) badge.remove();
    }
    return true;
}

let typingTimeout = null;
let typingEl = null;

messageInput.addEventListener("input", () => {

    if (!current) return;

    socket.emit("typing", current);

    clearTimeout(typingTimeout);

    typingTimeout = setTimeout(() => {
        socket.emit("stop-typing", current);
    }, 1000);

});

function showTyping() {

    if (!typingEl) {
        typingEl = document.createElement("div");
        typingEl.className = "message other typing";

        typingEl.innerHTML = `
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        `;
    }

    messages.appendChild(typingEl); // always place after last message
    messages.scrollTop = messages.scrollHeight;
};

function hideTyping() {
    if (typingEl && typingEl.parentNode) typingEl.remove();
};

socket.on("start-typing", (data) => {
    if(current === data) showTyping();
});

socket.on("typing-end", (data) => {
    if(current === data) hideTyping();
});
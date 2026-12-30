// نموذج التواصل وسجل الرسائل (localStorage)
const KEY = "contact-messages";
const form = document.getElementById("contact-form");
const list = document.getElementById("messages-list");
const count = document.getElementById("msg-count");
const empty = document.getElementById("no-messages");
const clearButton = document.getElementById("clear-all");
const status = document.getElementById("form-status");

function loadMessages() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveMessages(messages) {
  try {
    localStorage.setItem(KEY, JSON.stringify(messages));
    return true;
  } catch {
    return false;
  }
}

// textContent يمنع حقن أكواد HTML
function element(tag, text, className) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function renderMessages() {
  const messages = loadMessages();
  list.replaceChildren();
  count.textContent = messages.length;
  empty.hidden = messages.length > 0;
  clearButton.hidden = messages.length === 0;

  messages.forEach((msg) => {
    const card = element("article", "", "message");
    const remove = element("button", "حذف", "delete-btn");
    remove.type = "button";
    remove.addEventListener("click", () => {
      saveMessages(loadMessages().filter((m) => m.id !== msg.id));
      renderMessages();
    });

    card.append(
      element("h4", `${msg.subject} — ${msg.name}`),
      element("small", `${msg.phone}${msg.email ? " | " + msg.email : ""} | ${msg.date}`),
      element("p", msg.message),
      remove,
    );
    list.append(card);
  });
}

// رقم الهاتف: أرقام فقط، 10 خانات
const phoneInput = document.getElementById("phone");
phoneInput.addEventListener("input", () => {
  phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 10);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  Object.keys(data).forEach((key) => (data[key] = data[key].trim()));

  if (!data.name || !data.phone || !data.subject || !data.message) {
    status.textContent = "يرجى تعبئة الاسم ورقم الهاتف والموضوع والرسالة.";
    return;
  }

  if (!/^\d{10}$/.test(data.phone)) {
    status.textContent = "يجب أن يتكون رقم الهاتف من 10 أرقام.";
    return;
  }

  const saved = saveMessages([
    { id: Date.now(), date: new Date().toLocaleString("ar-LY"), ...data },
    ...loadMessages(),
  ]);
  status.textContent = saved ? "تم حفظ رسالتك بنجاح ✅" : "تعذّر حفظ الرسالة، يرجى المحاولة مرة أخرى.";
  if (saved) form.reset();
  renderMessages();
});

clearButton.addEventListener("click", () => {
  if (!confirm("هل تريد حذف جميع الرسائل؟")) return;
  saveMessages([]);
  renderMessages();
});

renderMessages();

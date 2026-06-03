// Supabase istemcisi
const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* ============================================================
   ELEMANLAR
============================================================ */
const authView = document.getElementById("auth-view");
const appView = document.getElementById("app-view");

// Auth
const tabs = document.querySelectorAll(".tab");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const otpForm = document.getElementById("otp-form");
const authMsg = document.getElementById("auth-msg");
const otpEmailEl = document.getElementById("otp-email");
const otpResend = document.getElementById("otp-resend");
const otpBack = document.getElementById("otp-back");
const userEmailEl = document.getElementById("user-email");
const logoutBtn = document.getElementById("logout-btn");

// Todo
const todoForm = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const count = document.getElementById("count");
const clearDone = document.getElementById("clear-done");
const filterBtns = document.querySelectorAll(".filter");

let todos = [];
let filter = "all";
let pendingEmail = null; // OTP bekleyen e-posta

/* ============================================================
   YARDIMCILAR
============================================================ */
function setMsg(text, type = "") {
  authMsg.textContent = text;
  authMsg.className = "auth-msg" + (type ? " " + type : "");
}

function showAuthForm(name) {
  loginForm.hidden = name !== "login";
  registerForm.hidden = name !== "register";
  otpForm.hidden = name !== "otp";
  // OTP ekranında sekmeleri gizle
  document.querySelector(".tabs").style.display = name === "otp" ? "none" : "flex";
  if (name !== "otp") {
    tabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  }
  setMsg("");
}

/* ============================================================
   OTURUM YÖNETİMİ
============================================================ */
function updateView(session) {
  if (session) {
    authView.hidden = true;
    appView.hidden = false;
    userEmailEl.textContent = session.user.email;
    load();
  } else {
    appView.hidden = true;
    authView.hidden = false;
    showAuthForm("login");
  }
}

db.auth.onAuthStateChange((_event, session) => updateView(session));

async function initSession() {
  const { data } = await db.auth.getSession();
  updateView(data.session);
}

/* ============================================================
   AUTH: SEKME GEÇİŞİ
============================================================ */
tabs.forEach((tab) => {
  tab.addEventListener("click", () => showAuthForm(tab.dataset.tab));
});

/* ============================================================
   AUTH: KAYIT
============================================================ */
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("register-email").value.trim();
  const password = document.getElementById("register-password").value;
  const btn = registerForm.querySelector("button[type=submit]");

  btn.disabled = true;
  setMsg("Kayıt yapılıyor...");
  const { data, error } = await db.auth.signUp({ email, password });
  btn.disabled = false;

  if (error) return setMsg(error.message, "error");

  // E-posta onayı açık → henüz oturum yok, OTP gönderildi
  pendingEmail = email;
  otpEmailEl.textContent = email;
  showAuthForm("otp");
  setMsg("6 haneli kod e-postana gönderildi.", "success");
});

/* ============================================================
   AUTH: GİRİŞ
============================================================ */
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const btn = loginForm.querySelector("button[type=submit]");

  btn.disabled = true;
  setMsg("Giriş yapılıyor...");
  const { error } = await db.auth.signInWithPassword({ email, password });
  btn.disabled = false;

  if (!error) return; // onAuthStateChange uygulamayı açar

  // E-posta henüz doğrulanmadıysa OTP adımına geç
  if (/confirm/i.test(error.message)) {
    pendingEmail = email;
    otpEmailEl.textContent = email;
    await db.auth.resend({ type: "signup", email });
    showAuthForm("otp");
    setMsg("Hesabın henüz doğrulanmamış. Yeni bir kod gönderdik.", "success");
    return;
  }
  setMsg(error.message, "error");
});

/* ============================================================
   AUTH: OTP DOĞRULAMA
============================================================ */
otpForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const token = document.getElementById("otp-code").value.trim();
  const btn = otpForm.querySelector("button[type=submit]");

  btn.disabled = true;
  setMsg("Kod doğrulanıyor...");
  const { error } = await db.auth.verifyOtp({
    email: pendingEmail,
    token,
    type: "signup",
  });
  btn.disabled = false;

  if (error) return setMsg("Kod hatalı veya süresi dolmuş.", "error");
  // Başarılı → onAuthStateChange oturumu açar
});

otpResend.addEventListener("click", async () => {
  if (!pendingEmail) return;
  setMsg("Kod tekrar gönderiliyor...");
  const { error } = await db.auth.resend({ type: "signup", email: pendingEmail });
  setMsg(error ? error.message : "Yeni kod gönderildi.", error ? "error" : "success");
});

otpBack.addEventListener("click", () => showAuthForm("login"));

/* ============================================================
   AUTH: ÇIKIŞ
============================================================ */
logoutBtn.addEventListener("click", async () => {
  await db.auth.signOut();
  todos = [];
});

/* ============================================================
   TODO İŞLEMLERİ
============================================================ */
function showError(msg, err) {
  console.error(msg, err);
  alert(msg + (err?.message ? "\n\n" + err.message : ""));
}

async function load() {
  const { data, error } = await db
    .from("todos")
    .select("*")
    .order("inserted_at", { ascending: true });
  if (error) return showError("Görevler yüklenemedi.", error);
  todos = data;
  render();
}

function render() {
  list.innerHTML = "";

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  if (filtered.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "Henüz görev yok 🎉";
    list.appendChild(li);
  }

  filtered.forEach((todo) => {
    const li = document.createElement("li");
    if (todo.done) li.classList.add("done");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.addEventListener("change", () => toggle(todo));

    const span = document.createElement("span");
    span.className = "text";
    span.textContent = todo.text;

    const del = document.createElement("button");
    del.className = "delete";
    del.innerHTML = "&times;";
    del.addEventListener("click", () => remove(todo.id));

    li.append(checkbox, span, del);
    list.appendChild(li);
  });

  const remaining = todos.filter((t) => !t.done).length;
  count.textContent = `${remaining} görev kaldı`;
}

async function add(text) {
  const { data, error } = await db
    .from("todos")
    .insert({ text })
    .select()
    .single();
  if (error) return showError("Görev eklenemedi.", error);
  todos.push(data);
  render();
}

async function toggle(todo) {
  const { data, error } = await db
    .from("todos")
    .update({ done: !todo.done })
    .eq("id", todo.id)
    .select()
    .single();
  if (error) return showError("Görev güncellenemedi.", error);
  todos = todos.map((t) => (t.id === data.id ? data : t));
  render();
}

async function remove(id) {
  const { error } = await db.from("todos").delete().eq("id", id);
  if (error) return showError("Görev silinemedi.", error);
  todos = todos.filter((t) => t.id !== id);
  render();
}

todoForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  input.focus();
  await add(text);
});

clearDone.addEventListener("click", async () => {
  const { error } = await db.from("todos").delete().eq("done", true);
  if (error) return showError("Tamamlananlar silinemedi.", error);
  todos = todos.filter((t) => !t.done);
  render();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    render();
  });
});

/* ============================================================
   BAŞLANGIÇ
============================================================ */
initSession();

// Supabase istemcisi
const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Durum
let todos = [];
let filter = "all";

// Elemanlar
const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const count = document.getElementById("count");
const clearDone = document.getElementById("clear-done");
const filterBtns = document.querySelectorAll(".filter");

// Hata göster (basit)
function showError(msg, err) {
  console.error(msg, err);
  alert(msg + (err?.message ? "\n\n" + err.message : ""));
}

// Verileri çek
async function load() {
  const { data, error } = await db
    .from("todos")
    .select("*")
    .order("inserted_at", { ascending: true });

  if (error) return showError("Görevler yüklenemedi.", error);
  todos = data;
  render();
}

// Ekrana çiz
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

// Ekle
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

// Tamamla / geri al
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

// Sil
async function remove(id) {
  const { error } = await db.from("todos").delete().eq("id", id);
  if (error) return showError("Görev silinemedi.", error);
  todos = todos.filter((t) => t.id !== id);
  render();
}

// Olaylar
form.addEventListener("submit", async (e) => {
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

// Başlangıç
load();

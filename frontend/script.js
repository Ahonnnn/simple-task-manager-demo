const API_BASE = "https://simple-task-manager-api.onrender.com";
const list = document.querySelector("#tasks");
const form = document.querySelector("#taskForm");
const title = document.querySelector("#title");
const status = document.querySelector("#status");
 
async function api(path, options = {}) {
  const res = await fetch(API_BASE + path, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}
 
function json(method, data) {
  return { method, headers: { "Content-Type": "application/json" },
           body: JSON.stringify(data) };
}
 
async function run(action) {
  try { await action(); status.textContent = ""; }
  catch (err) { status.textContent = "Gagal: " + err.message; }
}
 
async function load() {
  const tasks = await api("/api/tasks");
  list.replaceChildren();
  for (const task of tasks) {
    const li = document.createElement("li");
    const check = document.createElement("input");
    check.type = "checkbox"; check.checked = task.completed;
    check.setAttribute("aria-label", "Status tugas");
    check.onchange = () => run(async () => {
      try { await api(`/api/tasks/${task.id}`,
        json("PATCH", { completed: check.checked })); }
      catch (err) { check.checked = task.completed; throw err; }
      await load();
    });
    const text = document.createElement("span"); text.textContent = task.title;
    if (task.completed) text.className = "done";
    const del = document.createElement("button"); del.textContent = "Hapus";
    del.onclick = () => run(async () => {
      await api(`/api/tasks/${task.id}`, { method: "DELETE" });
      await load();
    });
    li.append(check, text, del); list.append(li);
  }
}
 
form.onsubmit = (e) => {
  e.preventDefault();
  run(async () => {
    await api("/api/tasks", json("POST", { title: title.value.trim() }));
    form.reset(); await load();
  });
};
 
run(load);

const library = new Library();
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

function createRow(book) {
  const row = document.createElement("tr"); row.className = "book";
  row.dataset.id = book.id; row.dataset.genre = book.genre; row.dataset.available = book.available;
  [book.title, book.author, book.year, book.genre, book.rating].forEach(value => { const td = document.createElement("td"); td.textContent = value; row.append(td); });
  const td = document.createElement("td"), button = document.createElement("button");
  button.type = "button"; button.className = "take"; button.disabled = !book.available; button.textContent = book.available ? "Взять" : "Выдана";
  td.append(button); row.append(td); return row;
}
function renderCatalog(list) { document.querySelector("#books tbody").replaceChildren(...list.map(createRow)); }
function refresh() { renderCatalog(library.find(state)); }
function showMessage(text) { document.querySelector("#message").textContent = text; }
function renderAuth() {
  const auth = document.querySelector("#auth"); auth.replaceChildren();
  const text = document.createElement("span"); text.textContent = library.currentUser ? `${library.currentUser.name}. ` : "Гость. "; auth.append(text);
  const button = document.createElement("button"); button.type = "button";
  button.id = library.currentUser ? "logout-btn" : "login-btn"; button.textContent = library.currentUser ? "Выйти" : "Войти"; auth.append(button);
}
function renderMyBooks() {
  const list = document.querySelector("#my-list"); list.replaceChildren();
  if (!library.currentUser) return;
  library.getActiveLoans(library.currentUser.id).forEach(loan => {
    const book = library.books.find(item => item.id === loan.bookId); if (!book) return;
    const li = document.createElement("li"); li.dataset.loanId = loan.id; li.append(document.createTextNode(`${book.title} — взята ${loan.takenAt} `));
    const button = document.createElement("button"); button.className = "return"; button.type = "button"; button.textContent = "Вернуть"; li.append(button); list.append(li);
  });
  const history = document.querySelector("#history"); history.replaceChildren();
  library.getHistory(library.currentUser.id).forEach(loan => {
    const book = library.books.find(item => item.id === loan.bookId); if (!book) return;
    const li = document.createElement("li"); li.dataset.loanId = loan.id;
    li.append(document.createTextNode(`${book.title} — ${loan.rating ? `${"★ ".repeat(loan.rating)}${"☆ ".repeat(5 - loan.rating)}` : "Оценка не поставлена"} `));
    if (loan.rating == null) {
      const select = document.createElement("select"); select.className = "rate";
      const empty = document.createElement("option"); empty.value = ""; empty.textContent = "Оценить"; select.append(empty);
      for (let score = 1; score <= 5; score++) { const option = document.createElement("option"); option.value = score; option.textContent = "★ ".repeat(score); select.append(option); }
      li.append(select);
    }
    history.append(li);
  });
}
function act(action) { try { action(); showMessage(""); } catch (error) { showMessage(error.message); } refresh(); renderMyBooks(); }
function initHistory() {
  if (document.querySelector("#history")) return;
  const heading = document.createElement("h3"); heading.textContent = "История";
  const list = document.createElement("ul"); list.id = "history"; document.querySelector("#my-list").after(heading, list);
}

document.querySelector("#search-form").addEventListener("submit", event => event.preventDefault());
document.querySelector('#search-form [name="q"]').addEventListener("input", event => { state.query = event.currentTarget.value; refresh(); });
document.querySelector('#search-form [name="genre"]').addEventListener("change", event => { state.genre = event.currentTarget.value; refresh(); });
document.querySelector("#books thead").addEventListener("click", event => {
  const th = event.target.closest("th[data-sort]"); if (!th) return;
  state.sortDir = state.sortKey === th.dataset.sort ? -state.sortDir : 1; state.sortKey = th.dataset.sort; refresh();
});
document.querySelector("#books tbody").addEventListener("click", event => { const button = event.target.closest(".take"); if (button) act(() => library.takeBook(button.closest("tr").dataset.id)); });
document.querySelector("#auth").addEventListener("click", event => {
  if (event.target.id === "login-btn") {
    const form = document.querySelector("#login"); form.classList.toggle("hidden");
    event.target.textContent = form.classList.contains("hidden") ? "Войти" : "Закрыть";
  }
  if (event.target.id === "logout-btn") act(() => { library.logout(); renderAuth(); });
});
document.querySelector("#login-form").addEventListener("submit", event => {
  event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget));
  try { library.login(data.login, data.password); document.querySelector("#login-error").textContent = ""; document.querySelector("#login").classList.add("hidden"); event.currentTarget.reset(); renderAuth(); renderMyBooks(); }
  catch (error) { document.querySelector("#login-error").textContent = error.message; }
});
document.addEventListener("keydown", event => { if (event.key === "Escape") document.querySelector("#login").classList.add("hidden"); });
document.querySelector("#my-list").addEventListener("click", event => { const button = event.target.closest(".return"); if (button) act(() => library.returnBook(button.closest("li").dataset.loanId)); });
document.querySelector("#my").addEventListener("change", event => { if (event.target.matches(".rate")) act(() => library.rateLoan(event.target.closest("li").dataset.loanId, event.target.value)); });
document.querySelector("#add-form").addEventListener("submit", event => {
  event.preventDefault(); const form = event.currentTarget, data = Object.fromEntries(new FormData(form)); data.available = form.elements.available.checked;
  try { library.addBook(data); document.querySelector("#add-error").textContent = ""; form.reset(); refresh(); }
  catch (error) { document.querySelector("#add-error").textContent = error.message; }
});
const originalTitle = document.title;
window.addEventListener("resize", () => console.log(window.innerWidth));
document.addEventListener("visibilitychange", () => { document.title = document.hidden ? "Вернись" : originalTitle; });
async function init() {
  try { await library.load(); initHistory(); renderAuth(); refresh(); renderMyBooks(); }
  catch (error) { showMessage(`Не удалось загрузить данные: ${error.message}`); }
}
init();

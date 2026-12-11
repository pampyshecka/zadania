const library = new Library({ books, users, loans });
library.currentUser = users[0]; // В работе 4 автоматический вход будет убран.
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

function createRow(book) {
  const row = document.createElement("tr");
  row.className = "book";
  row.dataset.id = book.id; row.dataset.genre = book.genre; row.dataset.available = book.available;
  [book.title, book.author, book.year, book.genre, book.rating].forEach(value => {
    const cell = document.createElement("td"); cell.textContent = value; row.append(cell);
  });
  const action = document.createElement("td");
  const button = document.createElement("button");
  button.className = "take"; button.type = "button";
  button.disabled = !book.available; button.textContent = book.available ? "Взять" : "Выдана";
  action.append(button); row.append(action);
  return row;
}

function renderCatalog(list) {
  const body = document.querySelector("#books tbody");
  body.replaceChildren(...list.map(createRow));
}

function renderMyBooks() {
  const list = document.querySelector("#my-list"); list.replaceChildren();
  library.getActiveLoans(library.currentUser.id).forEach(loan => {
    const book = books.find(item => item.id === loan.bookId);
    if (!book) return;
    const item = document.createElement("li");
    item.textContent = `${book.title} — взята ${loan.takenAt}`;
    list.append(item);
  });
}

function refresh() { renderCatalog(library.find(state)); }
function take(button) {
  try { library.takeBook(button.closest("tr").dataset.id); document.querySelector("#message").textContent = ""; }
  catch (error) { document.querySelector("#message").textContent = error.message; }
  refresh(); renderMyBooks();
}

document.querySelector("#search-form").addEventListener("submit", event => event.preventDefault());
document.querySelector('#search-form [name="q"]').addEventListener("input", event => {
  state.query = event.currentTarget.value; refresh();
});
document.querySelector('#search-form [name="genre"]').addEventListener("change", event => {
  state.genre = event.currentTarget.value; refresh();
});
document.querySelector("#books thead").addEventListener("click", event => {
  const heading = event.target.closest("th[data-sort]");
  if (!heading) return;
  const key = heading.dataset.sort;
  state.sortDir = state.sortKey === key ? -state.sortDir : 1;
  state.sortKey = key; refresh();
});
document.querySelector("#books tbody").addEventListener("click", event => {
  const button = event.target.closest("button.take");
  if (button) take(button);
});
refresh(); renderMyBooks();

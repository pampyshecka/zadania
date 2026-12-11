const library = new Library();
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

function createRow(book) {
  const $row = $("<tr>", { class: "book" }).attr({
    "data-id": book.id, "data-genre": book.genre, "data-available": book.available
  });
  const $rating = $("<td>", { class: "rating" }).attr("data-value", book.rating || 0);
  $rating.text(book.rating ? `${"★ ".repeat(Math.floor(book.rating))}${"☆ ".repeat(5 - Math.floor(book.rating))}`.trim() : "—");
  $row.append($("<td>", { class: "title" }).text(book.title));
  $row.append($("<td>", { class: "author" }).text(book.author));
  $row.append($("<td>", { class: "year" }).text(book.year));
  $row.append($("<td>", { class: "genre" }).text(book.genre));
  if (Number(book.rating) >= 4.7) $rating.addClass("top");
  $row.append($rating);
  const $button = $("<button>", { class: "take", type: "button" }).text(book.available ? "Взять" : "Выдана");
  $button.prop("disabled", !book.available).attr("title", book.available ? "Взять книгу" : "Книга выдана");
  $row.append($("<td>").append($button));
  return $row;
}

function renderCatalog(list) {
  const $body = $("#books tbody").empty();
  list.forEach(book => $body.append(createRow(book)));
}

function refresh() { renderCatalog(library.find(state)); }

function renderAuth() {
  const $auth = $("#auth").empty();
  if (library.currentUser) {
    $auth.append($("<span>").text(`${library.currentUser.name}. `));
    $auth.append($("<button>", { id: "logout-btn", type: "button" }).text("Выйти"));
  } else {
    $auth.append($("<span>").text("Гость. "));
    $auth.append($("<button>", { id: "login-btn", type: "button" }).text("Войти"));
  }
}

function showMessage(text) { $("#message").text(text); }

function renderMyBooks() {
  const $list = $("#my-list").empty();
  if (!library.currentUser) return;
  library.getActiveLoans(library.currentUser.id).forEach(loan => {
    const book = library.books.find(item => item.id === loan.bookId);
    if (!book) return;
    const $item = $("<li>").text(`${book.title} — взята ${loan.takenAt} `).attr("data-loan-id", loan.id);
    $item.append($("<button>", { class: "return", type: "button" }).text("Вернуть"));
    $list.append($item);
  });
  const $history = $("#history").empty();
  library.getHistory(library.currentUser.id).forEach(loan => {
    const book = library.books.find(item => item.id === loan.bookId);
    if (!book) return;
    const stars = loan.rating ? `${"★ ".repeat(loan.rating)}${"☆ ".repeat(5 - loan.rating)}`.trim() : "Оценка не поставлена";
    const $item = $("<li>").attr("data-loan-id", loan.id).text(`${book.title} — ${stars} `);
    if (loan.rating == null) {
      const $select = $("<select>", { class: "rate", "aria-label": `Оценка: ${book.title}` }).append($("<option>", { value: "" }).text("Оценить"));
      for (let score = 1; score <= 5; score++) $select.append($("<option>", { value: score }).text("★ ".repeat(score).trim()));
      $item.append($select);
    }
    $history.append($item);
  });
}

function act(action) {
  try { action(); showMessage(""); }
  catch (error) { showMessage(error.message); }
  refresh(); renderMyBooks();
}

function initHistory() {
  if (!$("#history").length) $("#my-list").after($("<h3>").text("История"), $("<ul>", { id: "history" }));
}

async function init() {
  try {
    await library.load();
    initHistory(); renderAuth(); refresh(); renderMyBooks();
    $("#year").text(new Date().getFullYear());
  } catch (error) {
    showMessage(`Не удалось загрузить данные: ${error.message}`);
  }
}

$("#search-form").on("submit", event => event.preventDefault());
$("#search-form [name=q]").on("input", event => { state.query = $(event.currentTarget).val(); refresh(); });
$("#search-form [name=genre]").on("change", event => { state.genre = $(event.currentTarget).val(); refresh(); });
$("#books thead").on("click", "th[data-sort]", event => {
  const key = $(event.currentTarget).closest("th[data-sort]").data("sort");
  if (!key) return;
  state.sortDir = state.sortKey === key ? -state.sortDir : 1;
  state.sortKey = key;
  refresh();
});

$("#auth").on("click", "#login-btn", event => {
  $("#login").toggleClass("hidden");
  $(event.currentTarget).text($("#login").hasClass("hidden") ? "Войти" : "Закрыть");
});
$("#auth").on("click", "#logout-btn", () => act(() => { library.logout(); renderAuth(); renderMyBooks(); }));
$("#login-form").on("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  try {
    library.login(data.login, data.password);
    $("#login-error").text(""); $("#login").addClass("hidden"); event.currentTarget.reset();
    renderAuth(); renderMyBooks(); showMessage("");
  } catch (error) { $("#login-error").text(error.message); }
});
$(document).on("keydown", event => {
  if (event.key === "Escape") { $("#login").addClass("hidden"); $("#login-btn").text("Войти"); }
});

$("#books tbody").on("click", ".take", event => {
  const id = $(event.currentTarget).closest("tr").data("id");
  act(() => library.takeBook(id));
});
$("#my-list").on("click", ".return", event => {
  const id = $(event.currentTarget).closest("li").data("loan-id");
  act(() => library.returnBook(id));
});
$("#my").on("change", ".rate", event => {
  const $item = $(event.currentTarget).closest("li");
  act(() => library.rateLoan($item.data("loan-id"), $(event.currentTarget).val()));
});

$("#add-form").on("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  data.available = $(form).find("[name=available]").prop("checked");
  try {
    library.addBook(data); $("#add-error").text(""); form.reset(); refresh();
  } catch (error) { $("#add-error").text(error.message); }
});

const originalTitle = document.title;
$(document).on("visibilitychange", () => { document.title = document.hidden ? "Вернись" : originalTitle; });
$(window).on("resize", () => console.log(window.innerWidth));

init();

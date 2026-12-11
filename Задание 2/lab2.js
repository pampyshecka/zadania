// 2.1
document.querySelector("h1").textContent = "Библиотека колледжа";
document.querySelector("#year").textContent = new Date().getFullYear();
const auth = document.querySelector("#auth");
auth.textContent = "Здравствуйте, Анна!";
auth.insertAdjacentHTML("beforeend", ' <a href="#">Выйти</a>');
auth.textContent = "Здравствуйте, <b>Анна</b>!"; // textContent показывает теги как обычный текст.
auth.innerHTML = "Здравствуйте, <b>Анна</b>!"; // innerHTML создаёт элемент b.

// 2.2
console.log([...document.querySelectorAll("th[data-sort]")].map(th => th.dataset.sort));
document.querySelectorAll(".take").forEach(button => button.title = button.disabled ? "Книга выдана" : "Взять книгу");
const book6 = document.querySelector('tr.book[data-id="6"]');
book6.dataset.available = "true";
book6.querySelector(".take").disabled = false;
book6.querySelector(".take").textContent = "Взять";
const typedData = row => Object.fromEntries(Object.entries({ ...row.dataset }).map(([key, value]) =>
  [key, value === "true" ? true : value !== "" && !Number.isNaN(Number(value)) ? Number(value) : value]));
console.log(typedData(book6));

// 2.3
document.querySelectorAll("tr.book").forEach(row => {
  if (Number(row.querySelector(".rating").textContent) >= 4.5) row.classList.add("highlight");
});
const login = document.querySelector("#login");
login.classList.remove("hidden"); login.classList.add("hidden");
const firstBook = document.querySelector("tr.book");
console.log(firstBook.classList.contains("highlight"), firstBook.className);
document.querySelectorAll('tr.book[data-available="false"]').forEach(row => row.style.opacity = "0.5");
document.querySelectorAll('tr.book[data-available="false"]').forEach(row => row.style.removeProperty("opacity"));
const stripeStyle = document.createElement("style");
stripeStyle.textContent = ".odd { background: #f4f4f4; }";
document.head.append(stripeStyle);
document.querySelectorAll("#books tbody tr").forEach((row, index) => { if (index % 2 === 0) row.classList.add("odd"); });

// 2.4. Выполняйте пункты отдельно, после изменения списка обновите страницу.
const myBooks = document.querySelector("#my-list");
const makeItem = title => { const li = document.createElement("li"); li.textContent = title; return li; };
myBooks.append(makeItem("Гиперион"));
myBooks.prepend(makeItem("Война и мир"));
myBooks.firstElementChild.after(makeItem("Собачье сердце"));
myBooks.lastElementChild.remove();
myBooks.children[1].replaceWith(makeItem("Солярис"));
const copy = document.querySelector("#books tbody tr").cloneNode(true);
copy.dataset.id = "7"; copy.querySelector(".title").textContent = "Копия";
document.querySelector("#books tbody").append(copy);
myBooks.insertAdjacentHTML("beforebegin", "<li>Перед списком</li>");
myBooks.insertAdjacentHTML("afterbegin", "<li>В начале</li>");
myBooks.insertAdjacentHTML("beforeend", "<li>В конце</li>");
myBooks.insertAdjacentHTML("afterend", "<p>После списка</p>");

// 2.5
function createRow(book) {
  const tr = document.createElement("tr");
  [book.title, book.author, book.year, book.genre].forEach(value => {
    const td = document.createElement("td"); td.textContent = value; tr.append(td);
  });
  const rating = document.createElement("td");
  rating.textContent = `${"★ ".repeat(Math.floor(book.rating))}${"☆ ".repeat(5 - Math.floor(book.rating))}`.trim();
  rating.dataset.value = book.rating;
  if (book.rating >= 4.7) rating.classList.add("top");
  tr.append(rating);
  const action = document.createElement("td");
  const button = document.createElement("button");
  button.type = "button"; button.className = "take";
  button.textContent = book.available ? "Взять" : "Выдана"; button.disabled = !book.available;
  action.append(button); tr.append(action);
  tr.dataset.id = book.id; tr.dataset.genre = book.genre; tr.dataset.available = book.available;
  return tr;
}
function renderCatalog(list) {
  const tbody = document.querySelector("#books tbody");
  tbody.replaceChildren(...list.map(createRow));
}
renderCatalog(books);
renderCatalog(books.filter(book => book.available));
renderCatalog(books.filter(book => book.genre === "Роман"));
renderCatalog([...books].sort((a, b) => b.year - a.year));
renderCatalog([]);
renderCatalog([{ id: 7, title: "<i>Тест</i>", author: "Автор", year: 2026, genre: "Роман", rating: 5 }]);

// 2.6
function renderMyBooks(userId) {
  const list = document.querySelector("#my-list");
  list.replaceChildren();
  loans.filter(loan => loan.userId === userId && !loan.returnedAt).forEach(loan => {
    const book = books.find(item => item.id === loan.bookId);
    if (book) { const li = document.createElement("li"); li.textContent = `${book.title} — взята ${loan.takenAt}`; list.append(li); }
  });
}
renderMyBooks(1); renderMyBooks(2); renderMyBooks(99);
const historyTitle = document.createElement("h3"); historyTitle.textContent = "История";
const historyList = document.createElement("ul"); historyList.id = "history";
document.querySelector("#my-list").after(historyTitle, historyList);
loans.filter(loan => loan.userId === 1 && loan.returnedAt).forEach(loan => {
  const book = books.find(item => item.id === loan.bookId);
  if (book) { const li = document.createElement("li"); li.textContent = `${book.title} — ${"★ ".repeat(loan.rating)}${"☆ ".repeat(5 - loan.rating)}`.trim(); historyList.append(li); }
});

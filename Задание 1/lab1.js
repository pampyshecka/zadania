// 1.1
console.log(location.href, location.pathname.split("/").pop(), navigator.language,
  window.innerWidth, window.innerHeight, navigator.onLine);
const visitorName = prompt("Как вас зовут?");
console.log(visitorName === null ? "Аноним" : visitorName);
setTimeout(() => { location.hash = "my"; setTimeout(() => { location.hash = "catalog"; }, 3000); }, 3000);
let seconds = 0;
const timer = setInterval(() => {
  seconds++;
  console.log(`Вы на странице ${seconds} с`);
  if (seconds === 10) clearInterval(timer);
}, 1000);

// 1.2
const nav = document.querySelector("nav");
console.log(nav.childNodes.length, nav.children.length);
[document.querySelector("#my-list"), document.querySelector("#my"), document.querySelector("main")]
  .forEach(node => console.log(node.id || node.tagName, node.childNodes.length, node.children.length));
// childNodes включает текст и переносы строк, а children — только HTML-элементы.
const myList = document.querySelector("#my-list");
console.log(myList.firstChild.nodeType, myList.lastChild.nodeType);
function countNodes(node) {
  const counts = { 1: 0, 3: 0 };
  if (node.nodeType === 1 || node.nodeType === 3) counts[node.nodeType]++;
  node.childNodes.forEach(child => {
    const sub = countNodes(child); counts[1] += sub[1]; counts[3] += sub[3];
  });
  return counts;
}
console.log(countNodes(myList));

// 1.3. Здесь запрещены querySelector и getElementsBy*.
const table = document.getElementById("books");
const headings = Array.from(table.tHead.rows[0].cells, cell => cell.textContent);
console.log(headings, table.tBodies[0].rows[2].cells[1].textContent);
Array.from(table.tBodies[0].rows).forEach(row => console.log(`${row.cells[0].textContent} — ${row.cells[2].textContent}`));
console.log(table.tBodies[0].lastElementChild.cells[0].textContent);
let row = table.tBodies[0].firstElementChild;
while (row) { console.log(row.dataset.id); row = row.nextElementSibling; }
const oldest = Array.from(table.tBodies[0].rows).reduce((min, item) =>
  Number(item.cells[2].textContent) < Number(min.cells[2].textContent) ? item : min);
console.log(`${oldest.cells[0].textContent} (${oldest.cells[2].textContent})`);

// 1.4
const titles = [...document.querySelectorAll(".book .title")].map(cell => cell.textContent);
console.log(titles);
console.log(document.querySelectorAll('.book[data-available="true"]').length);
console.log([...document.querySelectorAll('.book[data-available="false"] .title')].map(cell => cell.textContent));
console.log([...document.querySelectorAll('.book[data-genre="Фантастика"] .title')].map(cell => cell.textContent));
console.log([...document.querySelectorAll(".book")].filter(item => item.querySelector(".author").textContent.includes("Булгаков"))
  .map(item => item.querySelector(".title").textContent));
console.log(document.querySelector("#books tbody tr:last-child"));
console.log(document.querySelectorAll("#books tbody tr:nth-child(even)"));
console.log(document.querySelectorAll("th[data-sort]"), document.querySelectorAll('a[href^="#"]'));
console.log(document.querySelectorAll("#add-form [required]"));
function titlesByGenre(genre) {
  return [...document.querySelectorAll(".book")].filter(item => item.dataset.genre === genre)
    .map(item => item.querySelector(".title").textContent);
}
["Роман", "Фантастика", "Повесть"].forEach(genre => console.log(genre, titlesByGenre(genre)));

// 1.5. Выполните один способ, затем обновите страницу и проверьте второй.
// Способ 1: document.querySelector("#books tbody").replaceChildren();
// Способ 2: document.querySelectorAll("#books tbody tr.book").forEach(item => item.remove());
// После любого способа: console.log(document.getElementsByClassName("book").length); // 0

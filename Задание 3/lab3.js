// 3.1. Выполнять в консоли на чистой странице.
const tbody = document.querySelector("#books tbody");
tbody.prepend(tbody.lastElementChild);
Array.from(tbody.rows).sort((a, b) => a.querySelector(".title").textContent.localeCompare(b.querySelector(".title").textContent, "ru"))
  .forEach(row => tbody.append(row));
const itemTemplate = document.createElement("template");
itemTemplate.innerHTML = '<li><span class="title"></span></li>';
["Новая книга 1", "Новая книга 2"].forEach(title => {
  const fragment = itemTemplate.content.cloneNode(true);
  fragment.querySelector(".title").textContent = title;
  document.querySelector("#my-list").append(fragment);
});

// 3.2. Переключение формы и кнопки.
const loginButton = document.querySelector("#login-btn");
const loginForm = document.querySelector("#login");
function toggleLogin() {
  loginForm.classList.toggle("hidden");
  loginButton.textContent = loginForm.classList.contains("hidden") ? "Войти" : "Закрыть";
}
loginButton.addEventListener("click", toggleLogin);
function closeOnEscape(event) { if (event.key === "Escape") loginForm.classList.add("hidden"); }
document.addEventListener("keydown", closeOnEscape);
const heading = document.querySelector("h1");
function firstClick() { console.log("Первый обработчик"); }
function secondClick() { console.log("Второй обработчик"); }
heading.addEventListener("click", firstClick);
heading.addEventListener("click", secondClick);
heading.removeEventListener("click", secondClick);
document.addEventListener("click", event => console.log(event.type, event.target.tagName, event.clientX, event.clientY));

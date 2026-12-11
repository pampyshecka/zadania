// 4.1. Запускайте пункты отдельно в консоли.
document.body.addEventListener("click", () => console.log("BODY"));
document.querySelector("#books").addEventListener("click", () => console.log("books"));
document.querySelector("#books tbody").addEventListener("click", () => console.log("TBODY"));
document.querySelector("#catalog").addEventListener("click", () => console.log("catalog"));
document.querySelector("#catalog").addEventListener("click", () => console.log("catalog capture"), true);
// После обновления страницы проверьте остановку всплытия:
// document.body.addEventListener("click", () => console.log("BODY"));
// document.querySelector("#books tbody").addEventListener("click", event => event.stopPropagation());

// 4.2. В app.js делегированный обработчик расположен на #books thead.

// 5.1. На странице order.html сначала выполнится order.js, затем order2.js.
// 5.2. Запускать в консоли страницы library.html через Live Server.
fetch("seed.json").then(async response => {
  const data = await response.json();
  console.log(response.status, response.ok, data.books.length, data.users.map(user => user.login));
});
fetch("nothing.json").then(response => console.log(response.status, response.ok));
(async () => {
  try { await fetch("http://localhost:9/x.json"); }
  catch (error) { console.log(error.name); }
})();

function getBookRows() { return $("tr.book").toArray(); }
function getRowByBookId(id) { return $("tr.book").filter((_, row) => String($(row).data("id")) === String(id)).get(0) || null; }
function getAvailableTitles() {
  return $("tr.book").filter((_, row) => $(row).data("available") === true)
    .map((_, row) => $(row).find(".title").text()).get();
}
function findByAuthor(text) {
  const query = text.toLowerCase();
  return $("tr.book").filter((_, row) => $(row).find(".author").text().toLowerCase().includes(query))
    .map((_, row) => $(row).find(".title").text()).get();
}
function getRowFromButton(button) { return $(button).closest("tr.book").get(0) || null; }
function readBooks() {
  return $("tr.book").map((_, row) => {
    const $row = $(row);
    return { id: Number($row.data("id")), title: $row.find(".title").text(),
      author: $row.find(".author").text(), year: Number($row.find(".year").text()),
      genre: $row.data("genre"), available: $row.data("available") === true,
      rating: Number($row.find(".rating").data("value") || $row.find(".rating").text()) || 0 };
  }).get();
}
function getMyBookIds() { return $("#my-list [data-book-id]").map((_, item) => Number($(item).data("book-id"))).get(); }

class Library {
  constructor({ books, users, loans }) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
    const text = query.toLowerCase();
    const result = this.books.filter(book =>
      (!text || book.title.toLowerCase().includes(text) || book.author.toLowerCase().includes(text)) &&
      (!genre || book.genre === genre));
    if (sortKey) result.sort((a, b) => {
      const x = a[sortKey], y = b[sortKey];
      return (typeof x === "number" ? x - y : String(x).localeCompare(String(y), "ru")) * sortDir;
    });
    return result;
  }

  takeBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу");
    const book = this.books.find(item => item.id === Number(bookId));
    if (!book) throw new Error("Книга не найдена");
    if (!book.available) throw new Error("Книга уже выдана");
    const id = Math.max(0, ...this.loans.map(loan => loan.id)) + 1;
    this.loans.push({ id, userId: this.currentUser.id, bookId: book.id,
      takenAt: new Date().toISOString().slice(0, 10), returnedAt: null, rating: null });
    book.available = false;
  }

  getActiveLoans(userId) {
    return this.loans.filter(loan => loan.userId === Number(userId) && !loan.returnedAt);
  }
}

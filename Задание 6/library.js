class Library {
  constructor({ books = [], users = [], loans = [] } = {}) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  async load() {
    const saved = localStorage.getItem("library");
    if (saved) {
      const data = JSON.parse(saved);
      this.books = data.books || [];
      this.users = data.users || [];
      this.loans = data.loans || [];
      this.currentUser = this.users.find(user => user.id === data.currentUserId) || null;
      return;
    }
    const response = await fetch("seed.json");
    if (!response.ok) throw new Error(`Ошибка загрузки: ${response.status}`);
    const data = await response.json();
    this.books = data.books;
    this.users = data.users;
    this.loans = data.loans;
  }

  save() {
    localStorage.setItem("library", JSON.stringify({
      books: this.books, users: this.users, loans: this.loans,
      currentUserId: this.currentUser ? this.currentUser.id : null
    }));
  }

  find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
    const q = query.toLowerCase();
    const result = this.books.filter(book =>
      (!q || book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q)) &&
      (!genre || book.genre === genre)
    );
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
    this.save();
  }

  getActiveLoans(userId) {
    return this.loans.filter(loan => loan.userId === Number(userId) && !loan.returnedAt);
  }

  login(login, password) {
    const user = this.users.find(item => item.login === login && item.password === password);
    if (!user) throw new Error("Неверный логин или пароль");
    this.currentUser = user;
    this.save();
  }

  logout() { this.currentUser = null; this.save(); }

  addBook(data) {
    const title = String(data.title || "").trim();
    const author = String(data.author || "").trim();
    const year = Number(data.year);
    const genres = ["Роман", "Фантастика", "Повесть"];
    if (title.length < 2) throw new Error("Название должно содержать не менее 2 символов");
    if (!author) throw new Error("Укажите автора");
    if (!Number.isInteger(year) || year < 1450 || year > 2026) throw new Error("Год должен быть целым числом от 1450 до 2026");
    if (!genres.includes(data.genre)) throw new Error("Выберите жанр из списка");
    const book = { id: Math.max(0, ...this.books.map(item => item.id)) + 1,
      title, author, year, genre: data.genre, available: Boolean(data.available), rating: 0 };
    this.books.push(book);
    this.save();
    return book;
  }

  getHistory(userId) { return this.loans.filter(loan => loan.userId === Number(userId) && loan.returnedAt); }

  returnBook(loanId) {
    const loan = this.loans.find(item => item.id === Number(loanId) && !item.returnedAt);
    if (!loan) throw new Error("Выдача не найдена");
    loan.returnedAt = new Date().toISOString().slice(0, 10);
    const book = this.books.find(item => item.id === loan.bookId);
    if (book) book.available = true;
    this.save();
  }

  rateLoan(loanId, rating) {
    const loan = this.loans.find(item => item.id === Number(loanId) && item.returnedAt);
    const value = Number(rating);
    if (!loan) throw new Error("Выдача не найдена");
    if (!Number.isInteger(value) || value < 1 || value > 5) throw new Error("Оценка должна быть от 1 до 5");
    loan.rating = value;
    const book = this.books.find(item => item.id === loan.bookId);
    const rated = this.loans.filter(item => item.bookId === loan.bookId && item.rating != null);
    if (book && rated.length) book.rating = rated.reduce((sum, item) => sum + item.rating, 0) / rated.length;
    this.save();
  }
}

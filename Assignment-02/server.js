
const express = require('express');
const app = express();

app.use(express.json());
app.use(express.static('public'));

let books = [
    { id: 1, title: "Wings of Fire", author: "A.P.J. Abdul Kalam", category: "Biography" },
    { id: 2, title: "The Alchemist", author: "Paulo Coelho", category: "Fiction" },
    { id: 3, title: "Atomic Habits", author: "James Clear", category: "Self Help" }
];

// GET - Display all books
app.get('/books', (req, res) => {
    res.json(books);
});

// POST - Add a new book
app.post('/books', (req, res) => {
    const newBook = {
        id: books.length ? Math.max(...books.map(b => b.id)) + 1 : 1,
        title: req.body.title,
        author: req.body.author,
        category: req.body.category
    };

    books.push(newBook);
    res.json(newBook);
});

// PUT - Update book details
app.put('/books/:id', (req, res) => {
    const book = books.find(b => b.id === Number(req.params.id));

    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }

    book.title = req.body.title;
    book.author = req.body.author;
    book.category = req.body.category;

    res.json(book);
});

// DELETE - Delete a book
app.delete('/books/:id', (req, res) => {
    const index = books.findIndex(b => b.id === Number(req.params.id));

    if (index === -1) {
        return res.status(404).json({ message: "Book not found" });
    }

    books.splice(index, 1);
    res.json({ message: "Book deleted successfully" });
});

// Start server
app.listen(3000, () => {
    console.log("Library Management System running on port 3000");
});

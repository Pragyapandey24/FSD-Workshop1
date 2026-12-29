
const form = document.getElementById('bookForm');

let editId = null;

// Display all books
async function displayBooks() {
    const response = await fetch('/books');
    const books = await response.json();

    const bookList = document.getElementById('bookList');
    bookList.innerHTML = '';

    books.forEach(book => {
        bookList.innerHTML += `
            <div class="book">
                <h3>${book.title}</h3>
                <p>Author: ${book.author}</p>
                <p>Category: ${book.category}</p>

                <div class="actions">
                    <button class="edit" onclick="editBook(${book.id})">Edit</button>
                    <button class="delete" onclick="deleteBook(${book.id})">Delete</button>
                </div>
            </div>
        `;
    });
}

// Add or update book
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const book = {
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        category: document.getElementById('category').value
    };

    if (editId === null) {
        await fetch('/books', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(book)
        });
    } else {
        await fetch(`/books/${editId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(book)
        });
    }

    resetForm();
    displayBooks();
});

// Edit book
async function editBook(id) {
    const response = await fetch('/books');
    const books = await response.json();

    const book = books.find(b => b.id === id);

    document.getElementById('title').value = book.title;
    document.getElementById('author').value = book.author;
    document.getElementById('category').value = book.category;

    editId = id;
    document.getElementById('submitBtn').textContent = 'Update Book';
    document.getElementById('cancelBtn').hidden = false;
}

// Delete book
async function deleteBook(id) {
    if (confirm('Are you sure you want to delete this book?')) {
        await fetch(`/books/${id}`, {
            method: 'DELETE'
        });

        displayBooks();
    }
}

// Reset form
function resetForm() {
    form.reset();
    editId = null;
    document.getElementById('submitBtn').textContent = 'Add Book';
    document.getElementById('cancelBtn').hidden = true;
}

// Load books when page opens
displayBooks();

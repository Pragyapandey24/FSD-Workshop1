
const express = require('express');

const app = express();

app.use(express.json());

const PORT = 3000;

// Product data
let products = [
    {
        id: 1,
        name: "Laptop",
        category: "Electronics",
        price: 50000,
        quantity: 10
    },
    {
        id: 2,
        name: "Mobile",
        category: "Electronics",
        price: 20000,
        quantity: 15
    },
    {
        id: 3,
        name: "Chair",
        category: "Furniture",
        price: 3000,
        quantity: 20
    }
];

// Home route
app.get('/', (req, res) => {
    res.send("Product Management API is Running!");
});

// GET all products
app.get('/products', (req, res) => {
    res.json(products);
});


// GET product by ID
app.get('/products/:id', (req, res) => {
    const id = parseInt(req.params.id);

    const product = products.find(p => p.id === id);

    if (!product) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    res.json(product);
});

// POST - Add a new product
app.post('/products', (req, res) => {
    const newProduct = {
        id: products.length + 1,
        name: req.body.name,
        category: req.body.category,
        price: req.body.price,
        quantity: req.body.quantity
    };

    products.push(newProduct);

    res.status(201).json({
        message: "Product added successfully",
        product: newProduct
    });
});

// PUT - Update product
app.put('/products/:id', (req, res) => {
    const id = parseInt(req.params.id);

    const product = products.find(p => p.id === id);

    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }

    product.name = req.body.name;
    product.category = req.body.category;
    product.price = req.body.price;
    product.quantity = req.body.quantity;

    res.json({
        message: "Product updated successfully",
        product: product
    });
});

// DELETE - Delete product
app.delete('/products/:id', (req, res) => {
    const id = parseInt(req.params.id);

    const index = products.findIndex(p => p.id === id);

    if (index === -1) {
        return res.status(404).json({ message: "Product not found" });
    }

    products.splice(index, 1);

    res.json({ message: "Product deleted successfully" });
});

// GET - Filter products by category
app.get('/products/category/:category', (req, res) => {
    const category = req.params.category;

    const filteredProducts = products.filter(
        p => p.category.toLowerCase() === category.toLowerCase()
    );

    res.json(filteredProducts);
});


// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

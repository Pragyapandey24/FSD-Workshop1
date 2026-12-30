
const express = require("express");
const fs = require("fs");

const app = express();

app.get("/", (req, res) => {
    fs.readFile("Experiment-06/pages/home.html", "utf8", (err, data) => {
        if (err) return res.send("Error loading page");
        res.send(data);
    });
});

app.get("/about", (req, res) => {
    fs.readFile("Experiment-06/pages/about.html", "utf8", (err, data) => {
        if (err) return res.send("Error loading page");
        res.send(data);
    });
});

app.get("/contact", (req, res) => {
    fs.readFile("Experiment-06/pages/contact.html", "utf8", (err, data) => {
        if (err) return res.send("Error loading page");
        res.send(data);
    });
});

app.listen(3003, () => {
    console.log("Server running at http://localhost:3003");
});

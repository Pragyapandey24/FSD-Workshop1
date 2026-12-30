
const fs = require("fs");

// CREATE
fs.writeFileSync("student.txt", "Hello Node.js!");
console.log("File created");

// READ
let data = fs.readFileSync("student.txt", "utf8");
console.log("File content:", data);

// UPDATE
fs.appendFileSync("student.txt", "\nWelcome to File Handling");
console.log("File updated");

// READ updated content
data = fs.readFileSync("student.txt", "utf8");
console.log("Updated content:", data);

// DELETE
fs.unlinkSync("student.txt");
console.log("File deleted");


const http = require("http");

let students = [
    { id: 1, name: "Aman" },
    { id: 2, name: "Riya" }
];

const server = http.createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");

    if (req.method === "GET" && req.url === "/students") {
        res.end(JSON.stringify(students));
    }

    else if (req.method === "POST" && req.url === "/students") {
        let body = "";

        req.on("data", chunk => body += chunk);

        req.on("end", () => {
            const student = JSON.parse(body);
            students.push(student);

            res.end(JSON.stringify({
                message: "Student added",
                student
            }));
        });
    }

    else if (req.method === "PUT" && req.url === "/students/1") {
        let body = "";

        req.on("data", chunk => body += chunk);

        req.on("end", () => {
            const updated = JSON.parse(body);
            students[0] = { ...students[0], ...updated };

            res.end(JSON.stringify({
                message: "Student updated",
                students
            }));
        });
    }

    else if (req.method === "DELETE" && req.url === "/students/1") {
        students = students.filter(s => s.id !== 1);

        res.end(JSON.stringify({
            message: "Student deleted",
            students
        }));
    }

    else {
        res.statusCode = 404;
        res.end(JSON.stringify({ message: "Route not found" }));
    }
});

server.listen(3002, () => {
    console.log("Server running at http://localhost:3002");
});

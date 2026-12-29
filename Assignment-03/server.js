
const http = require('http');

const PORT = 3001;

const server = http.createServer((req, res) => {
console.log("Requested URL:", req.url);
    if (req.method === 'GET' && req.url.split('?')[0] === '/') {
        res.writeHead(200, {
            'Content-Type': 'text/plain',
            'Cache-Control': 'no-cache'
        });
        res.end('Welcome to my Node.js Server!');
    }

    else if (req.method === 'GET' && req.url.split('?')[0] === '/about') {
        res.writeHead(200, {
            'Content-Type': 'text/html',
            'Cache-Control': 'no-cache'
        });
        res.end(`
            <html>
                <body>
                    <h1>About Page</h1>
                    <p>This is my Node.js HTTP Server.</p>
                </body>
            </html>
        `);
    }

    else if (req.method === 'GET' && req.url.split('?')[0] === '/info') {
        res.writeHead(200, {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        });

        res.end(JSON.stringify({
            server: 'Node.js HTTP Server',
            method: req.method,
            url: req.url,
            port: PORT
        }));
    }

    else {
        res.writeHead(404, {
            'Content-Type': 'text/plain',
            'Cache-Control': 'no-cache'
        });
        res.end('404 Not Found');
    }

});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});


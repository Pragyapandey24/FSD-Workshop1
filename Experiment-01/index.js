
const EventEmitter = require("events");

const event = new EventEmitter();

// 1. Custom EventEmitter
event.on("greet", () => {
    console.log("Hello! Welcome.");
});

event.on("exit", () => {
    console.log("Exit event triggered.");
});

event.emit("greet");
event.emit("exit");

// 2. DOM-like Event Handling
event.on("click", () => {
    console.log("Button clicked!");
});

event.on("mouseover", () => {
    console.log("Mouse over event!");
});

event.emit("click");
event.emit("mouseover");

// 3. Event Loop
console.log("Start");

setTimeout(() => {
    console.log("setTimeout executed");
}, 0);

setImmediate(() => {
    console.log("setImmediate executed");
});

process.nextTick(() => {
    console.log("nextTick executed");
});

console.log("End");

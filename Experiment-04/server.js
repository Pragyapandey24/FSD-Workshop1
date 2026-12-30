
const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");

const app = express();

// Define GraphQL schema
const schema = buildSchema(`
    type Query {
        hello: String
        student: String
    }
`);

// Define resolver functions
const root = {
    hello: () => "Hello GraphQL!",
    student: () => "Student: Pragya Pandey"
};

// GraphQL endpoint
app.use("/graphql", graphqlHTTP({
    schema: schema,
    rootValue: root,
    graphiql: true
}));

app.listen(4000, () => {
    console.log("Server running at http://localhost:4000/graphql");
});

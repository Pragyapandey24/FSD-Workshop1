const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");

const app = express();

// GraphQL Schema
const schema = buildSchema(`
    enum SeatClass {
        SLEEPER
        AC_3
        AC_2
    }

    type Train {
        id: ID!
        trainNumber: String!
        name: String!
        source: String!
        destination: String!
        availableSeats: Int!
    }

    type Passenger {
        id: ID!
        name: String!
        age: Int!
        bookings: [Booking]
    }

    type Booking {
        pnr: ID!
        train: Train!
        passenger: Passenger!
        seatClass: SeatClass!
        status: String!
    }

    input BookingInput {
        trainId: ID!
        passengerId: ID!
        seatClass: SeatClass!
    }

    type Query {
        searchTrains(source: String!, destination: String!): [Train]
        bookingByPNR(pnr: ID!): Booking
    }

    type Mutation {
        bookTicket(input: BookingInput!): Booking
        cancelTicket(pnr: ID!): Booking
    }
`);

// Sample Data
let trains = [
    {
        id: "1",
        trainNumber: "12301",
        name: "Rajdhani Express",
        source: "Delhi",
        destination: "Mumbai",
        availableSeats: 5
    },
    {
        id: "2",
        trainNumber: "12302",
        name: "Shatabdi Express",
        source: "Delhi",
        destination: "Lucknow",
        availableSeats: 3
    }
];

let passengers = [
    { id: "1", name: "Pragya", age: 21, bookings: [] },
    { id: "2", name: "Rahul", age: 22, bookings: [] }
];

let bookings = [];
let nextPNR = 1001;

// Resolvers
const root = {
    searchTrains: ({ source, destination }) => {
        return trains.filter(
            train =>
                train.source.toLowerCase() === source.toLowerCase() &&
                train.destination.toLowerCase() === destination.toLowerCase()
        );
    },

    bookingByPNR: ({ pnr }) => {
        return bookings.find(b => b.pnr === pnr);
    },

    bookTicket: ({ input }) => {
        const train = trains.find(t => t.id === input.trainId);
        const passenger = passengers.find(p => p.id === input.passengerId);

        if (!train) throw new Error("Train not found");
        if (!passenger) throw new Error("Passenger not found");

        if (train.availableSeats <= 0) {
            throw new Error("No seats available");
        }

        train.availableSeats--;

        const booking = {
            pnr: String(nextPNR++),
            train,
            passenger,
            seatClass: input.seatClass,
            status: "CONFIRMED"
        };

        bookings.push(booking);
        passenger.bookings.push(booking);

        return booking;
    },

    cancelTicket: ({ pnr }) => {
        const booking = bookings.find(b => b.pnr === pnr);

        if (!booking) throw new Error("Booking not found");
        if (booking.status === "CANCELLED") {
            throw new Error("Ticket already cancelled");
        }

        booking.status = "CANCELLED";
        booking.train.availableSeats++;

        return booking;
    }
};

// Start Server
app.use("/graphql", graphqlHTTP({
    schema: schema,
    rootValue: root,
    graphiql: true
}));

app.listen(3000, () => {
    console.log("Railway GraphQL API running on port 3000");
});
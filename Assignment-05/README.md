
# Student Records REST API with MongoDB

## Description
A REST API for managing student records using Node.js, Express.js and MongoDB.

## Technologies Used
- Node.js
- Express.js
- MongoDB
- Mongoose

## Features
- Add student
- Get all students
- Get student by ID
- Update student details
- Delete student
- Filter students by minimum age

## API Routes

| Method | Route | Operation |
|---|---|---|
| POST | /students | Add student |
| GET | /students | Get all students |
| GET | /students?minAge=20 | Filter by age |
| GET | /students/:id | Get student by ID |
| PUT | /students/:id | Update student |
| DELETE | /students/:id | Delete student |

## Installation

1. Clone the repository.
2. Run `npm install`.
3. Configure MongoDB URI in `.env`.
4. Run `npm start`.

## Start Server
`npm start`

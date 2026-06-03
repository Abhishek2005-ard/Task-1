# Pulse Social App

A full-stack social media application.

## Features

* User authentication
* Create, read, update, and delete posts
* Like and comment functionality
* Profile management
* Responsive design

## Tech Stack

* **Frontend:** React, CSS
* **Backend:** Node.js, Express, MongoDB

## Setup Instructions

### Prerequisites

* Node.js (v14 or higher)
* MongoDB instance (local or Atlas)

### Running Locally

1. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```

3. Create a `.env` file in the `backend` directory and add your environment variables (e.g., `MONGO_URI`, `PORT`).

4. Start the backend server:
   ```bash
   cd backend
   npm start
   ```

5. Start the frontend development server:
   ```bash
   cd frontend
   npm run dev
   ```

## Project Structure

* `frontend/`: React client application
* `backend/`: Node.js/Express server and API routes

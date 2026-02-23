# My Reading Journal 📚

A simple web application to keep a journal of the books you've read. You can add new books, rate them, write notes, and sort your library. This project is built with Node.js, Express, and PostgreSQL.

## Features

*   **Add Books**: Add new books to your journal with title, author, ISBN, rating, and personal notes.
*   **View Library**: See all your books displayed in a clean, grid-based layout.
*   **Book Covers**: Automatically fetches book covers from the [Open Library Covers API](https://openlibrary.org/dev/docs/api/covers) using the ISBN.
*   **Sort Library**: Sort your books by the date you read them, your rating, or alphabetically by title.
*   **Edit & Delete**: Update details for any book or remove it from your library.
*   **Detailed View**: Click on any book to see a dedicated page with all its details and your notes.

## Tech Stack

*   **Backend**: Node.js, Express.js
*   **Database**: PostgreSQL
*   **Templating Engine**: EJS (Embedded JavaScript)
*   **Styling**: CSS with Flexbox and Grid

## Prerequisites

Before you begin, ensure you have the following installed on your local machine:

*   [Node.js](https://nodejs.org/en/) (which includes npm)
*   [PostgreSQL](https://www.postgresql.org/download/)

## Local Setup

Follow these steps to get the application running on your local machine.

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-url>
    cd book-notes
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up the PostgreSQL database:**
    *   Open your PostgreSQL terminal (`psql`).
    *   Create a new user and database. Replace `your_password` with a secure password.
      ```sql
      CREATE USER book_user WITH PASSWORD 'your_password';
      CREATE DATABASE booknotes OWNER book_user;
      ```

4.  **Create the `books` table:**
    *   Connect to your new database: `\c booknotes`
    *   Run the following SQL command to create the necessary table:
      ```sql
      CREATE TABLE books (
          id SERIAL PRIMARY KEY,
          title VARCHAR(100) NOT NULL,
          author VARCHAR(100) NOT NULL,
          isbn VARCHAR(20),
          rating INTEGER CHECK (rating >= 0 AND rating <= 10),
          notes TEXT,
          read_date DATE
      );
      ```

5.  **Configure Environment Variables:**
    *   The application uses a database connection string. You can set this directly in `index.js` for local development.
    *   Open `index.js` and ensure the `pg.Client` configuration points to your local database:
      ```javascript
      const db = new pg.Client({
          user: "book_user",
          host: "localhost",
          database: "booknotes",
          password: "your_password",
          port: 5432
      });
      ```

6.  **Run the application:**
    ```bash
    npm start
    ```
    The application will be available at `http://localhost:3001`.

## Deployment

This application is configured for deployment on platforms like Render.

1.  Push your code to a GitHub repository.
2.  Create a new **PostgreSQL** service on Render.
3.  Create a new **Web Service** on Render, connecting it to your GitHub repository.
4.  Set the Build Command to `npm install` and the Start Command to `npm start`.
5.  Add an environment variable named `DATABASE_URL` and paste the **Internal Database URL** from your Render PostgreSQL service.
6.  Connect to your production database and run the `CREATE TABLE` script from Step 4.

---
import express from 'express'
import pg from 'pg'
import dotenv from 'dotenv'

const app = express();
const port = process.env.PORT || 3001;

app.use(express.static("public"));
app.use(express.urlencoded({extended:true}));
app.set("view engine", "ejs");


const db = new pg.Client({
    connectionString: process.env.DATABASE_URL || "postgresql://postgres:12345@localhost:5432/booknotes",
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

try{
    db.connect();
    console.log("✅ Database connected successfully");
} catch(error){
    console.log("❌ Database connection failed", error.message);
    process.exit(1);
}

const COVER_BASE = "https://covers.openlibrary.org/b/isbn";

function getCoverUrl(isbn, size = "M"){
    if(!isbn) return null;
    return `${COVER_BASE}/${isbn}-${size}.jpg`
}

app.get("/", async (req, res) => {
    const sort = req.query.sort || "date";

    const orderMap = {
        rating:"rating DESC NULLS LAST",
        title:"title ASC",
        date:"read_date DESC NULLS LAST"
    }

    const orderBy = orderMap[sort] || orderMap.date;

    try{
        const result = await db.query(`SELECT * FROM books ORDER BY ${orderBy}`);
        const books = result.rows.map((b) => ({
            ...b,
            cover_url:getCoverUrl(b.isbn,"M")
        }));
        res.render("index.ejs", {books, sort});
    } catch(error){
        console.log("Unable to fetch the data", error.message);
        res.status(500).send("Database error");
    }
    
})

app.get("/add" , (req, res) => {
    res.render("form.ejs", { book: {} });
})

app.post("/", async (req, res) => {
    console.log(req.body)
    // Handle Sorting
    if(req.body.sortBy){
        const sortMap = {
            "Date Read": "date",
            "Rating": "rating",
            "Title": "title"
        };
        return res.redirect(`/?sort=${sortMap[req.body.sortBy] || "date"}`);
    }
    
    // TODO: Add logic to insert new book into database here
    res.redirect("/");
})

app.post("/add", async(req, res) =>{

    
    
    console.log(req.body);
    const title = req.body.title;
    const author = req.body.author;
    const isbn = req.body.isbn;
    const rating = req.body.rating;
    const notes = req.body.note;
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const day = today.getDate();
    const formatted_date = `${year}-${month}-${day}`;

    const result = await db.query("SELECT * FROM books WHERE title = $1",[title]);
    console.log(result.rows);
    if(result.rows.length === 1){ //book already in the database -> update
        const id = result.rows[0].id;
        await db.query("UPDATE books SET title=$1, author=$2, isbn=$3, rating=$4, notes=$5, read_date=$6 WHERE id=$7",[title,author,isbn,rating,notes,formatted_date, id]);
        return res.redirect("/");
    }

    try{
        //book not present then insert into database
        await db.query("INSERT INTO books(title, author, isbn, rating, notes, read_date) VALUES ($1, $2, $3, $4, $5, $6)", [title, author, isbn, rating, notes, formatted_date]);
        res.redirect("/");

    } catch(error){
        console.log("Unable to push the data:",error.message);
    }
})


app.get("/books/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const result = await db.query("SELECT * FROM books WHERE id = $1", [id]);
    console.log(result.rows);
    console.log(id);
    const book = result.rows[0];
    res.render("details.ejs", {book:book, cover_url:getCoverUrl(book.isbn, "M")});

})


app.post("/edit", async (req, res) =>{
    const id = req.body.id;
    const result = await db.query("SELECT * FROM books WHERE id=$1", [id]);
    const book = result.rows[0];

    // // Format date to YYYY-MM-DD for the input field
    // if(book.read_date){
    //     const date = new Date(book.read_date);
    //     const year = date.getFullYear();
    //     const month = String(date.getMonth() + 1).padStart(2, '0');
    //     const day = String(date.getDate()).padStart(2, '0');
    //     book.read_date = `${year}-${month}-${day}`;
    // }
    res.render("form.ejs", {book: book});
})

app.post("/delete", async(req, res) => {
    const id = req.body.id;
    await db.query("DELETE FROM books WHERE id=$1",[id]);
    res.redirect("/");
})

app.listen(port, () => {
    console.log(`Listening on the port:${port}`);
});
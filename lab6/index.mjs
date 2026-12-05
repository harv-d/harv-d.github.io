import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const pool = mysql.createPool({
    host: "w1h4cr5sb73o944p.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "bkwmee9zgvkglhwj",
    password: "ua34md0ksdmasw3g",
    database: "cij9zf0z6ok139vd",
    connectionLimit: 10,
    waitForConnections: true
});

//routes

//home page
app.get('/', (req, res) => {
    res.render('index');
});

//new author form
app.get("/author/new", (req, res) => {
    res.render("newAuthor");
});

//add new author to database
app.post("/author/new", async (req, res) => {

    let sql = `INSERT INTO q_authors
               (firstName, lastName, dob, dod, sex,
                profession, country, portrait, biography)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    let params = [
        req.body.fName,
        req.body.lName,
        req.body.dob,
        req.body.dod || null,
        req.body.sex,
        req.body.profession,
        req.body.country,
        req.body.portrait,
        req.body.biography
    ];

    await pool.query(sql, params);

    res.render("newAuthor", {
        message: "Author added successfully!"
    });

});

//display all authors
app.get("/authors", async (req, res) => {

    let sql = `SELECT *
               FROM q_authors
               ORDER BY lastName`;

    const [rows] = await pool.query(sql);

    res.render("authorList", {
        authors: rows,
        error: req.query.error
    });

});

//display edit author form
app.get("/author/edit", async (req, res) => {

    let authorId = req.query.authorId;

    let sql = `SELECT *,
               DATE_FORMAT(dob, '%Y-%m-%d') AS dobISO,
               DATE_FORMAT(dod, '%Y-%m-%d') AS dodISO
               FROM q_authors
               WHERE authorId = ?`;

    const [rows] = await pool.query(sql, [authorId]);

    res.render("editAuthor", {
        author: rows[0]
    });

});

//update existing author
app.post("/author/edit", async (req, res) => {

    let sql = `UPDATE q_authors
               SET firstName = ?,
                   lastName = ?,
                   dob = ?,
                   dod = ?,
                   sex = ?,
                   profession = ?,
                   country = ?,
                   portrait = ?,
                   biography = ?
               WHERE authorId = ?`;

    let params = [
        req.body.fName,
        req.body.lName,
        req.body.dob,
        req.body.dod || null,
        req.body.sex,
        req.body.profession,
        req.body.country,
        req.body.portrait,
        req.body.biography,
        req.body.authorId
    ];

    await pool.query(sql, params);

    res.redirect("/authors");

});

//delete existing author
app.get("/author/delete", async (req, res) => {

    let authorId = req.query.authorId;

    //check for associated quotes
    let sql = `SELECT quoteId
               FROM q_quotes
               WHERE authorId = ?`;

    const [rows] = await pool.query(sql, [authorId]);

    if (rows.length > 0) {
        return res.redirect("/authors?error=hasQuotes");
    }

    //delete author
    sql = `DELETE FROM q_authors
           WHERE authorId = ?`;

    await pool.query(sql, [authorId]);

    res.redirect("/authors");

});

//display new quote form
app.get("/quote/new", async (req, res) => {

    let sql = `SELECT authorId, firstName, lastName
               FROM q_authors
               ORDER BY lastName`;

    const [authors] = await pool.query(sql);

    res.render("newQuote", {
        authors: authors
    });

});

//add new quote to database
app.post("/quote/new", async (req, res) => {

    let sql = `INSERT INTO q_quotes
               (quote, authorId, category, likes)
               VALUES (?, ?, ?, ?)`;

    let params = [
        req.body.quote,
        req.body.authorId,
        req.body.category,
        req.body.likes || null
    ];

    await pool.query(sql, params);

    //retrieve authors for dropdown menu
    sql = `SELECT authorId, firstName, lastName
           FROM q_authors
           ORDER BY lastName`;

    const [authors] = await pool.query(sql);

    res.render("newQuote", {
        authors: authors,
        message: "Quote added successfully!"
    });

});

//display all quotes
app.get("/quotes", async (req, res) => {

    let sql = `SELECT q_quotes.*, firstName, lastName
               FROM q_quotes
               JOIN q_authors
               ON q_quotes.authorId = q_authors.authorId
               ORDER BY quoteId DESC`;

    const [rows] = await pool.query(sql);

    res.render("quoteList", {
        quotes: rows
    });

});

//display edit quote form
app.get("/quote/edit", async (req, res) => {

    let quoteId = req.query.quoteId;

    //retrieve selected quote
    let sql = `SELECT *
               FROM q_quotes
               WHERE quoteId = ?`;

    const [quotes] = await pool.query(sql, [quoteId]);

    //retrieve authors for dropdown menu
    sql = `SELECT authorId, firstName, lastName
           FROM q_authors
           ORDER BY lastName`;

    const [authors] = await pool.query(sql);

    res.render("editQuote", {
        quote: quotes[0],
        authors: authors
    });

});

//update existing quote
app.post("/quote/edit", async (req, res) => {

    let sql = `UPDATE q_quotes
               SET quote = ?,
                   authorId = ?,
                   category = ?,
                   likes = ?
               WHERE quoteId = ?`;

    let params = [
        req.body.quote,
        req.body.authorId,
        req.body.category,
        req.body.likes || null,
        req.body.quoteId
    ];

    await pool.query(sql, params);

    res.redirect("/quotes");

});

//delete existing quote
app.get("/quote/delete", async (req, res) => {

    let quoteId = req.query.quoteId;

    let sql = `DELETE FROM q_quotes
               WHERE quoteId = ?`;

    await pool.query(sql, [quoteId]);

    res.redirect("/quotes");

});

app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
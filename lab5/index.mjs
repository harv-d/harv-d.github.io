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
app.get('/', async (req, res) => {
    let sql = `SELECT authorId, firstName, lastName
               FROM q_authors
               ORDER BY lastName`;

    let [authors] = await pool.query(sql);

    sql = `SELECT DISTINCT category
           FROM q_quotes
           ORDER BY category`;

    let [categories] = await pool.query(sql);

    res.render('index', {
        authors: authors,
        categories: categories
    });
});

app.get('/searchByKeyword', async (req, res) => {
    let userKeyword = (req.query.keyword || "").trim();

    if (userKeyword === "") {
        return res.redirect('/');
    }

    let sql = `SELECT quote, authorId, firstName, lastName
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE quote LIKE ?`;

    let params = [`%${userKeyword}%`];

    let [rows] = await pool.query(sql, params);

    res.render('results', { quotes: rows });
});

app.get('/searchByAuthor', async (req, res) => {
    let authorId = req.query.authorId;

    let sql = `SELECT quote, authorId, firstName, lastName
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE authorId = ?`;

    let params = [authorId];

    let [rows] = await pool.query(sql, params);

    res.render('results', { quotes: rows });
});

app.get('/searchByCategory', async (req, res) => {
    let category = req.query.category;

    let sql = `SELECT quote, authorId, firstName, lastName
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE category = ?`;

    let params = [category];

    let [rows] = await pool.query(sql, params);

    res.render('results', { quotes: rows });
});

app.get('/searchByLikes', async (req, res) => {
    let minLikes = Number(req.query.minLikes);
    let maxLikes = Number(req.query.maxLikes);
    
    if (!req.query.minLikes || !req.query.maxLikes ||
        !Number.isInteger(minLikes) || !Number.isInteger(maxLikes) ||
        minLikes < 0 || maxLikes < 0 || minLikes > maxLikes) {
    
        return res.send("Invalid range of likes. Please go back and try again.");
    }
    
    let sql = `SELECT quote, authorId, firstName, lastName, likes
               FROM q_quotes
               NATURAL JOIN q_authors
               WHERE likes BETWEEN ? AND ?
               ORDER BY likes DESC`;

    let params = [minLikes, maxLikes];

    let [rows] = await pool.query(sql, params);

    res.render('results', { quotes: rows });
});

app.get('/api/author/:id', async (req, res) => {
    let authorId = req.params.id;

    let sql = `SELECT *
               FROM q_authors
               WHERE authorId = ?`;

    let params = [authorId];

    let [rows] = await pool.query(sql, params);

    res.send(rows);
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
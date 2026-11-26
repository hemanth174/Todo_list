
const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./todos.db", (err) => {
    if (err) {
        console.log("Database connection error:", err.message);
    } else {
        console.log("Connected to SQLite database!");
    }
});

db.serialize(() => {

    db.run(`
        CREATE TABLE IF NOT EXISTS todos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            completed INTEGER DEFAULT 0
        )
    `, (err) => {
        if (err) {
            console.log("Table creation error:", err.message);
        } else {
            console.log("Todos table is ready!");
        }
    });

});

module.exports = db;

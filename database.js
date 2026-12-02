const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./store.db');

db.serialize(() => {
    // Таблица категорий
    db.run(`CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE
    )`);

    // Таблица товаров с внешней ссылкой на категорию
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        stock INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (category_id) REFERENCES categories(id)
    )`);

    // Сид категорий
    const catStmt = db.prepare("INSERT OR IGNORE INTO categories (name) VALUES (?)");
    const categories = ["Мебель", "Декор", "Посуда", "Освещение"];
    categories.forEach(c => catStmt.run(c));
    catStmt.finalize();

    // Сид товаров (category_id: 1=Мебель, 2=Декор, 3=Посуда, 4=Освещение)
    const prodStmt = db.prepare("INSERT OR IGNORE INTO products (name, description, price, stock, category_id) VALUES (?, ?, ?, ?, ?)");
    const initialProducts = [
        ["Cloud Seat", "Удобное кресло-облако", 249, 5, 1],
        ["Arc Lamp", "Изогнутая настольная лампа", 129, 12, 4],
        ["Pebble Table", "Журнальный столик из камня", 159, 8, 1],
        ["Ocean Vase", "Керамическая ваза синего цвета", 85, 20, 2],
        ["Velvet Box", "Бархатная шкатулка для мелочей", 45, 15, 2],
        ["Aroma Set", "Набор ароматических свечей", 32, 30, 2],
        ["Morning Cup", "Керамическая кружка для завтрака", 18, 50, 3],
        ["Time Keeper", "Настенные часы в стиле минимализм", 110, 7, 2]
    ];
    initialProducts.forEach(p => prodStmt.run(p[0], p[1], p[2], p[3], p[4]));
    prodStmt.finalize();
});

module.exports = db;
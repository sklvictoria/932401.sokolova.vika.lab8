# RoomStore — Каталог товаров интернет-магазина
Веб-приложение каталога товаров с фильтрацией, пагинацией и интерактивными элементами. Реализует полный цикл CRUD-операций с реляционной базой данных SQLite, адаптивную вёрстку и защиту от XSS.

## ER-диаграмма

Связь между таблицами: **Один ко многим (1:M)** — одна категория может содержать множество товаров.

```text
┌──────────────┐                 ┌──────────────────────┐
│  categories  │                 │       products       │
├──────────────┤                 ├──────────────────────┤
│ id (PK)      │◄── 1       M ──►│ id (PK)              │
│ name (TEXT)  │                 │ category_id (FK)     │
└──────────────┘                 │ name (TEXT)          │
                                 │ description (TEXT)   │
                                 │ price (REAL)         │
                                 │ stock (INTEGER)      │
                                 └──────────────────────┘
```

## SQL-скрипт создания таблиц

```sql
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

## Установка и запуск

### Предварительные требования
- Node.js (версия 16+)
- npm
### Шаги установки

1. Клонируйте репозиторий:
```bash
git clone <url-репозитория>
cd 932401.sokolova.vika.lab8
```

2. Установите зависимости:
```bash
npm install
```

3. Запустите сервер:
```bash
npm start
```

4. Откройте в браузере:
```
http://localhost:4000
```

## Обязательные функции
- [x] **CRUD товаров** — создание, чтение, обновление остатка, удаление
- [x] **Фильтрация по категории** — через `JOIN` с таблицей `categories`
- [x] **Фильтрация по диапазону цен** — `WHERE price BETWEEN ? AND ?`
- [x] **Поиск по названию** — `WHERE name LIKE '%query%'`
- [x] **Отображение остатка на складе** — бейдж на карточке, подсветка при `stock < 5`

## UX-элементы
- [x] **Карточки товаров** с фото, сердечком «Избранное» и кнопкой «В корзину»
- [x] **Пагинация** с корректным подсчётом страниц
- [x] **Модальное окно** добавления товара (с закрытием по Esc и клику вне окна)
- [x] **Фильтр в сайдбаре** (категория + диапазон цен + кнопка сброса)
- [x] **Адаптивная вёрстка** (mobile-first, media queries для планшетов и десктопов)

## Требования к качеству
- [x] **Обработка отрицательных значений** — валидация на сервере (`400 Bad Request`)
- [x] **Защита от XSS** — рендер через `createElement` + `textContent`, без `innerHTML` с данными из БД
- [x] **Обработка ошибок API** — `400`, `404`, `409`, `500` с понятными сообщениями
- [x] **Чистые SQL-запросы** — параметризация через `?`, `JOIN`, `LIMIT/OFFSET`
- [x] **Семантические теги** — `<header>`, `<main>`, `<aside>`, `<article>`
- [x] **ARIA-атрибуты** — `aria-label`, `aria-hidden`, `role="dialog"`

##  Структура проекта
```
lab8/
├── public/
│   ├── images/   
│   ├── index.html  
│   ├── style.css     
│   └── script.js      
├── database.js      
├── server.js        
├── productsService.js 
├── package.json         
└── README.md            
```

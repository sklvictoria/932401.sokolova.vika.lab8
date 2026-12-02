# RoomStore — Каталог товаров интернет-магазина
Веб-приложение каталога товаров с фильтрацией, пагинацией и интерактивными элементами. Реализует полный цикл CRUD-операций с реляционной базой данных SQLite, адаптивную вёрстку и защиту от XSS.

## Скриншоты

### Главная страница — каталог товаров
![Главная страница](screenshots/01-main.png)

### Модальное окно добавления товара
![Модальное окно](screenshots/02-modal.png)

### Фильтрация по категории и цене
![Фильтры](screenshots/03-filter.png)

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
- **CRUD товаров** — создание, чтение, обновление остатка, удаление
- **Фильтрация по категории** — через `JOIN` с таблицей `categories`
- *Фильтрация по диапазону цен** — `WHERE price BETWEEN ? AND ?`
- **Поиск по названию** — `WHERE name LIKE '%query%'`
- **Отображение остатка на складе** — бейдж на карточке, подсветка при `stock < 5`

## UX-элементы
- **Карточки товаров** с фото, сердечком «Избранное» и кнопкой «В корзину»
- **Пагинация** с корректным подсчётом страниц
- **Модальное окно** добавления товара (с закрытием по Esc и клику вне окна)
- **Фильтр в сайдбаре** (категория + диапазон цен + кнопка сброса)
- **Адаптивная вёрстка** (mobile-first, media queries для планшетов и десктопов)

## Требования к качеству
- **Обработка отрицательных значений** — валидация на сервере (`400 Bad Request`)
- **Защита от XSS** — рендер через `createElement` + `textContent`, без `innerHTML` с данными из БД
- **Обработка ошибок API** — `400`, `404`, `409`, `500` с понятными сообщениями
- **Чистые SQL-запросы** — параметризация через `?`, `JOIN`, `LIMIT/OFFSET`
- **Семантические теги** — `<header>`, `<main>`, `<aside>`, `<article>`
- **ARIA-атрибуты** — `aria-label`, `aria-hidden`, `role="dialog"`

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

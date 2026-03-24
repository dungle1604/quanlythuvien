const express = require('express');
const session = require('express-session');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

(async () => {
    try {
        await pool.query("ALTER TABLE borrow_requests MODIFY status ENUM('pending','approved','rejected','returned') DEFAULT 'pending'");
        console.log('Checked/updated borrow_requests.status enum.');
    } catch (err) {
        console.error('Could not update borrow_requests enum status. If table does not exist yet, ignore this message.', err);
    }
})();

app.use((req, res, next) => {
    req.db = pool;
    next();
});

app.get('/', (req, res) => {
    if (req.session.userId) {
        if (req.session.role === 'admin') {
            res.redirect('/admin');
        } else {
            res.redirect('/user');
        }
    } else {
        res.sendFile(path.join(__dirname, 'views', 'login.html'));
    }
});

app.get('/login', (req, res) => {
    if (req.session.userId) {
        if (req.session.role === 'admin') {
            return res.redirect('/admin');
        }
        return res.redirect('/user');
    }
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.get('/register', (req, res) => {
    if (req.session.userId) {
        if (req.session.role === 'admin') {
            return res.redirect('/admin');
        }
        return res.redirect('/user');
    }
    res.sendFile(path.join(__dirname, 'views', 'register.html'));
});

app.get('/admin', (req, res) => {
    if (!req.session.userId || req.session.role !== 'admin') {
        return res.redirect('/login');
    }
    res.sendFile(path.join(__dirname, 'views', 'admin.html'));
});

app.get('/user', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    res.sendFile(path.join(__dirname, 'views', 'user.html'));
});

// API Routes
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

const tryListen = (port) => {
    return new Promise((resolve, reject) => {
        const server = app.listen(port);

        const onError = (err) => {
            server.removeListener('listening', onListening);
            if (err.code === 'EADDRINUSE') {
                server.close(() => {
                    reject(err);
                });
            } else {
                reject(err);
            }
        };

        const onListening = () => {
            server.removeListener('error', onError);
            console.log(`Server running on http://localhost:${port}`);
            resolve(server);
        };

        server.once('error', onError);
        server.once('listening', onListening);
    });
};

const startServer = async (startPort) => {
    let currentPort = startPort;

    while (currentPort <= startPort + 10) {
        try {
            await tryListen(currentPort);
            return;
        } catch (err) {
            if (err.code === 'EADDRINUSE') {
                console.warn(`Port ${currentPort} already in use, trying ${currentPort + 1}...`);
                currentPort += 1;
            } else {
                console.error('Lỗi khi khởi động server:', err);
                process.exit(1);
            }
        }
    }

    console.error(`Không tìm thấy cổng trống từ ${startPort} đến ${startPort + 10}. Vui lòng dọn cổng hoặc sửa .env.`);
    process.exit(1);
};

startServer(PORT);
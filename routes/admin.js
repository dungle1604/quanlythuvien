const express = require('express');
const router = express.Router();

const checkAdmin = (req, res, next) => {
    if (!req.session.userId || req.session.role !== 'admin') {
        return res.status(403).json({ error: 'Không có quyền truy cập' });
    }
    next();
};

router.use(checkAdmin);

router.get('/books', async (req, res) => {
    try {
        const [books] = await req.db.query('SELECT * FROM books ORDER BY id DESC');
        res.json(books);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi lấy danh sách sách' });
    }
});

router.post('/books', async (req, res) => {
    const { title, author, category, quantity } = req.body;
    
    try {
        const [result] = await req.db.query(
            'INSERT INTO books (title, author, category, quantity, available) VALUES (?, ?, ?, ?, ?)',
            [title, author, category, quantity, quantity]
        );
        
        const [newBook] = await req.db.query('SELECT * FROM books WHERE id = ?', [result.insertId]);
        res.json(newBook[0]);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi thêm sách' });
    }
});

router.put('/books/:id', async (req, res) => {
    const { id } = req.params;
    const { title, author, category, quantity, available } = req.body;
    
    try {
        await req.db.query(
            'UPDATE books SET title = ?, author = ?, category = ?, quantity = ?, available = ? WHERE id = ?',
            [title, author, category, quantity, available, id]
        );
        
        const [updated] = await req.db.query('SELECT * FROM books WHERE id = ?', [id]);
        res.json(updated[0]);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi cập nhật sách' });
    }
});

router.delete('/books/:id', async (req, res) => {
    const { id } = req.params;
    
    try {
        await req.db.query('DELETE FROM books WHERE id = ?', [id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Lỗi xóa sách' });
    }
});

router.get('/requests', async (req, res) => {
    try {
        const [requests] = await req.db.query(
            'SELECT * FROM borrow_requests WHERE status = "pending" ORDER BY request_date DESC'
        );
        res.json(requests);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi lấy yêu cầu' });
    }
});

router.put('/requests/:id', async (req, res) => {
    const { id } = req.params;
    const { action } = req.body;
    
    try {
        if (action === 'approve') {
            const [request] = await req.db.query('SELECT * FROM borrow_requests WHERE id = ?', [id]);
            if (request.length > 0) {
                await req.db.query('UPDATE books SET available = available - 1 WHERE id = ? AND available > 0', [request[0].book_id]);
                await req.db.query('UPDATE borrow_requests SET status = "approved" WHERE id = ?', [id]);
            }
        } else if (action === 'reject') {
            await req.db.query('UPDATE borrow_requests SET status = "rejected" WHERE id = ?', [id]);
        }
        
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Lỗi xử lý yêu cầu' });
    }
});

module.exports = router;
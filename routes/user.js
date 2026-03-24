const express = require('express');
const router = express.Router();

const checkAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Chưa đăng nhập' });
    }
    next();
};

router.use(checkAuth);

router.get('/books', async (req, res) => {
    const search = req.query.search || '';
    
    try {
        const [books] = await req.db.query(
            'SELECT * FROM books WHERE title LIKE ? OR author LIKE ? OR category LIKE ? ORDER BY id DESC',
            [`%${search}%`, `%${search}%`, `%${search}%`]
        );
        res.json(books);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi lấy danh sách sách' });
    }
});

router.post('/borrow', async (req, res) => {
    const { book_id, book_title } = req.body;
    const user_id = req.session.userId;
    const username = req.session.username;
    
    try {
        const [book] = await req.db.query('SELECT available FROM books WHERE id = ?', [book_id]);
        if (book.length === 0 || book[0].available <= 0) {
            return res.status(400).json({ error: 'Sách đã hết' });
        }
        
        const [existing] = await req.db.query(
            'SELECT * FROM borrow_requests WHERE user_id = ? AND book_id = ? AND status = "pending"',
            [user_id, book_id]
        );
        
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Bạn đã có yêu cầu mượn sách này đang chờ duyệt' });
        }
        
        await req.db.query(
            'INSERT INTO borrow_requests (user_id, username, book_id, book_title, status) VALUES (?, ?, ?, ?, "pending")',
            [user_id, username, book_id, book_title]
        );
        
        res.json({ success: true, message: 'Yêu cầu mượn sách đã được gửi' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Lỗi gửi yêu cầu' });
    }
});

router.post('/return', async (req, res) => {
    const { request_id } = req.body;
    const user_id = req.session.userId;

    if (!user_id) {
        return res.status(401).json({ error: 'Bạn cần đăng nhập' });
    }

    if (!request_id) {
        return res.status(400).json({ error: 'Thiếu request_id' });
    }

    try {
        const [rows] = await req.db.query(
            'SELECT * FROM borrow_requests WHERE id = ? AND user_id = ? AND status = "approved"',
            [request_id, user_id]
        );

        if (rows.length === 0) {
            return res.status(400).json({ error: 'Yêu cầu không tồn tại, hoặc bạn chỉ có thể trả sách đã được duyệt' });
        }

        const request = rows[0];
     
        const [bookRows] = await req.db.query('SELECT available FROM books WHERE id = ?', [request.book_id]);
        if (bookRows.length === 0) {
            return res.status(400).json({ error: 'Sách không tồn tại trong kho' });
        }

        await req.db.query('UPDATE borrow_requests SET status = "returned" WHERE id = ?', [request_id]);
        await req.db.query('UPDATE books SET available = available + 1 WHERE id = ?', [request.book_id]);

        res.json({ success: true, message: 'Đã trả sách thành công' });
    } catch (error) {
        console.error('Lỗi /api/user/return:', error);
        res.status(500).json({ error: 'Lỗi trả sách' });
    }
});

router.post('/delete', async (req, res) => {
    const user_id = req.session.userId;

    if (!user_id) {
        return res.status(401).json({ error: 'Chưa đăng nhập' });
    }

    try {
        await req.db.query('DELETE FROM borrow_requests WHERE user_id = ?', [user_id]);
        await req.db.query('DELETE FROM users WHERE id = ?', [user_id]);
        req.session.destroy((err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Lỗi khi xóa tài khoản' });
            }
            res.json({ success: true, message: 'Xóa tài khoản thành công' });
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Lỗi xóa tài khoản' });
    }
});

router.get('/my-requests', async (req, res) => {
    const user_id = req.session.userId;
    
    try {
        const [requests] = await req.db.query(
            'SELECT * FROM borrow_requests WHERE user_id = ? ORDER BY request_date DESC',
            [user_id]
        );
        res.json(requests);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi lấy yêu cầu' });
    }
});

module.exports = router;
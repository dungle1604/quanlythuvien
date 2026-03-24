const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();

router.post('/register', async (req, res) => {
    const { username, password, confirmPassword } = req.body;
    
    if (!username || !password || !confirmPassword) {
        return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin' });
    }
    
    if (password !== confirmPassword) {
        return res.status(400).json({ error: 'Mật khẩu xác nhận không khớp' });
    }
    
    try {
        const [existing] = await req.db.query('SELECT id FROM users WHERE username = ?', [username]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Tên đăng nhập đã tồn tại' });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        await req.db.query('INSERT INTO users (username, password, role) VALUES (?, ?, "user")', [username, hashedPassword]);
        
        res.json({ success: true, message: 'Đăng ký thành công' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    try {
        const [users] = await req.db.query('SELECT * FROM users WHERE username = ?', [username]);
        
        if (users.length === 0) {
            return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng' });
        }
        
        const user = users[0];
        const isValidPassword = await bcrypt.compare(password, user.password);
        
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng' });
        }
        
        req.session.userId = user.id;
        req.session.username = user.username;
        req.session.role = user.role;
        
        res.json({ success: true, role: user.role });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Lỗi server' });
    }
});

module.exports = router;
-- Tạo database
CREATE DATABASE IF NOT EXISTS library_management;
USE library_management;

-- Bảng users
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bảng sách
CREATE TABLE IF NOT EXISTS books (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    quantity INT NOT NULL,
    available INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bảng yêu cầu mượn sách
CREATE TABLE IF NOT EXISTS borrow_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    username VARCHAR(50),
    book_id INT,
    book_title VARCHAR(200),
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- Thêm tài khoản admin mặc định (username: Top1traidat, password: 123456)
-- Lưu ý: password đã được mã hóa bcrypt của "123456"
INSERT INTO users (username, password, role) VALUES 
('Top1traidat', '$2a$10$.eK8jeexWXWSzFlqSOljmeZ6GZKIIxS5EptwFWmWIjJ6RSj9hMDbu', 'admin');

-- Thêm sách mẫu
INSERT INTO books (title, author, category, quantity, available) VALUES
('Sách 1', 'A', 'P', 200, 200),
('Sách 2', 'B', 'G', 30, 30),
('Sách 3', 'N', 'B', 400, 400);
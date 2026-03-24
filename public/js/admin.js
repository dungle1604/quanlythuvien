function showAlert(message, type) {
    const alertDiv = document.getElementById('alert');
    alertDiv.textContent = message;
    alertDiv.className = `alert alert-${type}`;
    alertDiv.style.display = 'block';
    setTimeout(() => {
        alertDiv.style.display = 'none';
    }, 3000);
}

async function loadBooks() {
    try {
        const response = await fetch('/api/admin/books');
        const books = await response.json();
        
        const tbody = document.getElementById('booksTableBody');
        tbody.innerHTML = '';
        
        books.forEach(book => {
            const row = tbody.insertRow();
            row.insertCell(0).textContent = book.title;
            row.insertCell(1).textContent = book.author;
            row.insertCell(2).textContent = book.category;
            row.insertCell(3).textContent = book.quantity;
            row.insertCell(4).textContent = book.available;
            
            const actionsCell = row.insertCell(5);
            const editBtn = document.createElement('button');
            editBtn.textContent = 'Sửa';
            editBtn.className = 'btn btn-warning';
            editBtn.style.marginRight = '5px';
            editBtn.onclick = () => showEditForm(book);
            
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Xóa';
            deleteBtn.className = 'btn btn-danger';
            deleteBtn.onclick = () => deleteBook(book.id);
            
            actionsCell.appendChild(editBtn);
            actionsCell.appendChild(deleteBtn);
        });
    } catch (error) {
        console.error('Lỗi tải sách:', error);
    }
}

function showEditForm(book) {
    const container = document.getElementById('editFormContainer');
    container.style.display = 'block';
    container.innerHTML = `
        <div class="edit-form">
            <h3>Chính Sửa Sách</h3>
            <form id="editBookForm">
                <input type="hidden" id="edit_id" value="${book.id}">
                <div class="form-row">
                    <div class="form-group">
                        <label>Tiêu Đề</label>
                        <input type="text" id="edit_title" value="${book.title}" required>
                    </div>
                    <div class="form-group">
                        <label>Tác Giả</label>
                        <input type="text" id="edit_author" value="${book.author}" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Thể Loại</label>
                        <input type="text" id="edit_category" value="${book.category}" required>
                    </div>
                    <div class="form-group">
                        <label>Số Lượng</label>
                        <input type="number" id="edit_quantity" value="${book.quantity}" required>
                    </div>
                    <div class="form-group">
                        <label>Còn Lại</label>
                        <input type="number" id="edit_available" value="${book.available}" required>
                    </div>
                </div>
                <button type="submit" class="btn btn-success">Cập Nhật Sách</button>
                <button type="button" class="btn" onclick="cancelEdit()">Hủy</button>
            </form>
        </div>
    `;
    
    document.getElementById('editBookForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit_id').value;
        const title = document.getElementById('edit_title').value;
        const author = document.getElementById('edit_author').value;
        const category = document.getElementById('edit_category').value;
        const quantity = parseInt(document.getElementById('edit_quantity').value);
        const available = parseInt(document.getElementById('edit_available').value);
        
        try {
            const response = await fetch(`/api/admin/books/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, author, category, quantity, available })
            });
            
            if (response.ok) {
                showAlert('Cập nhật sách thành công!', 'success');
                cancelEdit();
                loadBooks();
            }
        } catch (error) {
            console.error('Lỗi:', error);
        }
    });
}

function cancelEdit() {
    document.getElementById('editFormContainer').style.display = 'none';
}

async function deleteBook(id) {
    if (!confirm('Bạn có chắc muốn xóa sách này?')) return;
    
    try {
        const response = await fetch(`/api/admin/books/${id}`, { method: 'DELETE' });
        if (response.ok) {
            showAlert('Xóa sách thành công!', 'success');
            loadBooks();
        }
    } catch (error) {
        console.error('Lỗi:', error);
    }
}

document.getElementById('addBookForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const title = document.getElementById('title').value.trim();
    const author = document.getElementById('author').value.trim();
    const category = document.getElementById('category').value.trim();
    const quantity = parseInt(document.getElementById('quantity').value, 10);

    if (!title || !author || !category || isNaN(quantity) || quantity <= 0) {
        showAlert('Vui lòng điền đầy đủ thông tin sách hợp lệ.', 'error');
        return;
    }

    try {
        const response = await fetch('/api/admin/books', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, author, category, quantity })
        });
        
        if (response.ok) {
            showAlert('Thêm sách thành công!', 'success');
            document.getElementById('addBookForm').reset();
            loadBooks();
        } else {
            const err = await response.json();
            showAlert(err.error || 'Lỗi thêm sách', 'error');
        }
    } catch (error) {
        console.error('Lỗi thêm sách:', error);
        showAlert('Lỗi kết nối', 'error');
    }
});

loadBooks();

async function loadRequests() {
    try {
        const response = await fetch('/api/admin/requests');
        if (response.ok) {
            const requests = await response.json();
            const tbody = document.querySelector('#requestsTable tbody');
            tbody.innerHTML = '';
            requests.forEach(request => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${request.id}</td>
                    <td>${request.username}</td>
                    <td>${request.book_title}</td>
                    <td>${new Date(request.request_date).toLocaleString('vi-VN')}</td>
                    <td>${request.status}</td>
                    <td>
                        ${request.status === 'pending' ? `
                            <button onclick="handleRequest(${request.id}, 'approve')" class="btn btn-success btn-sm">Duyệt</button>
                            <button onclick="handleRequest(${request.id}, 'reject')" class="btn btn-danger btn-sm">Từ chối</button>
                        ` : ''}
                    </td>
                `;
                tbody.appendChild(row);
            });
        } else {
            showAlert('Lỗi tải yêu cầu mượn', 'error');
        }
    } catch (error) {
        console.error('Lỗi tải yêu cầu:', error);
        showAlert('Lỗi kết nối', 'error');
    }
}

async function handleRequest(requestId, action) {
    try {
        const response = await fetch(`/api/admin/requests/${requestId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ action }),
        });
        if (response.ok) {
            showAlert(`Yêu cầu đã ${action === 'approve' ? 'duyệt' : 'từ chối'}!`, 'success');
            loadRequests();
        } else {
            const err = await response.json();
            showAlert(err.error || 'Lỗi xử lý yêu cầu', 'error');
        }
    } catch (error) {
        console.error('Lỗi xử lý yêu cầu:', error);
        showAlert('Lỗi kết nối', 'error');
    }
}

loadRequests();
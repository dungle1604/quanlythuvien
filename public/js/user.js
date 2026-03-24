function showAlert(message, type) {
    const alertDiv = document.getElementById('alert');
    if (!alertDiv) return;
    alertDiv.textContent = message;
    alertDiv.className = `alert alert-${type}`;
    alertDiv.style.display = 'block';
    setTimeout(() => { alertDiv.style.display = 'none'; }, 3000);
}

async function loadBooks(search = '') {
    try {
        const url = '/api/user/books' + (search ? '?search=' + encodeURIComponent(search) : '');
        const response = await fetch(url);
        if (!response.ok) {
            showAlert('Lỗi tải sách', 'error');
            return;
        }

        const books = await response.json();
        const tbody = document.getElementById('booksTableBody');
        tbody.innerHTML = '';

        if (books.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">Không có sách nào</td></tr>';
            return;
        }

        books.forEach(book => {
            const row = tbody.insertRow();
            row.insertCell(0).textContent = book.title;
            row.insertCell(1).textContent = book.author;
            row.insertCell(2).textContent = book.category;
            row.insertCell(3).textContent = book.quantity;
            row.insertCell(4).textContent = book.available;

            const actionCell = row.insertCell(5);
            const borrowBtn = document.createElement('button');
            borrowBtn.textContent = 'Mượn';
            borrowBtn.className = 'btn';
            borrowBtn.disabled = book.available <= 0;
            borrowBtn.onclick = () => borrowBook(book.id, book.title);
            actionCell.appendChild(borrowBtn);
        });
    } catch (error) {
        console.error('Lỗi:', error);
        showAlert('Lỗi tải sách', 'error');
    }
}

async function borrowBook(book_id, book_title) {
    try {
        const response = await fetch('/api/user/borrow', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ book_id, book_title })
        });

        const data = await response.json();
        if (response.ok) {
            showAlert(data.message || 'Yêu cầu mượn đã gửi', 'success');
            loadBooks();
            loadMyRequests();
        } else {
            showAlert(data.error || 'Lỗi mượn sách', 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showAlert('Lỗi kết nối', 'error');
    }
}

async function loadMyRequests() {
    try {
        const response = await fetch('/api/user/my-requests');
        if (!response.ok) {
            return;
        }

        const requests = await response.json();
        const container = document.getElementById('requestsContainer');

        if (!Array.isArray(requests) || requests.length === 0) {
            container.innerHTML = '<p>Chưa có yêu cầu mượn nào.</p>';
            return;
        }

        const visibleRequests = requests.filter(r => r.status !== 'returned');
        if (visibleRequests.length === 0) {
            container.innerHTML = '<p>Chưa có yêu cầu mượn nào.</p>';
            return;
        }

        let html = '<ul class="request-list">';
        visibleRequests.forEach(r => {
            let actionBtn = '';
            if (r.status === 'approved') {
                actionBtn = ` <button class="btn btn-secondary btn-sm" onclick="returnBook(${r.id})">Trả</button>`;
            }

            html += `<li>${r.book_title} - ${r.status} (${new Date(r.request_date).toLocaleString('vi-VN')})${actionBtn}</li>`;
        });
        html += '</ul>';
        container.innerHTML = html;
    } catch (error) {
        console.error('Lỗi:', error);
        showAlert('Lỗi tải yêu cầu', 'error');
    }
}

async function returnBook(requestId) {
    console.log('returnBook requestId=', requestId);
    try {
        const response = await fetch('/api/user/return', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ request_id: requestId })
        });

        const data = await response.json().catch(() => ({}));
        if (response.ok) {
            showAlert(data.message || 'Trả sách thành công', 'success');
            loadBooks();
            loadMyRequests();
        } else {
            const errMsg = data.error || data.message || `Lỗi trả sách: HTTP ${response.status}`;
            showAlert(errMsg, 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showAlert('Lỗi kết nối', 'error');
    }
}

function searchBooks() {
    const searchInput = document.getElementById('searchInput').value.trim();
    loadBooks(searchInput);
}

loadBooks();
loadMyRequests();

// Đồng bộ sách theo chu kỳ (khi admin thay đổi thì user sẽ thấy tự động)
setInterval(() => {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput ? searchInput.value.trim() : '';
    loadBooks(searchTerm);
    loadMyRequests();
}, 5000);

async function deleteAccount() {
    if (!confirm('Bạn có chắc muốn xóa tài khoản? Toàn bộ dữ liệu sẽ bị xóa và không thể khôi phục.')) return;

    try {
        const response = await fetch('/api/user/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();
        if (response.ok) {
            showAlert(data.message || 'Xóa tài khoản thành công', 'success');
            setTimeout(() => {
                window.location.href = '/login';
            }, 1200);
        } else {
            showAlert(data.error || 'Lỗi xóa tài khoản', 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showAlert('Lỗi kết nối', 'error');
    }
}

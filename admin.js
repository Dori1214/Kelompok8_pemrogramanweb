
"use strict";

// ======================================================
// LENSAKU ADMIN — ADMIN.JS
// ======================================================

// LOGIN
// Catatan: Login ini hanya pembatas tampilan, bukan
// sistem autentikasi yang aman untuk website publik.
const ADMIN_USER = "admin";
const ADMIN_PASS = "lensa";

const STORAGE_KEYS = {
    logged: "lensaku_logged",
    history: "lensaku_history",
    activeRentals: "lensaku_active_rentals",
    products: "lensaku_products"
};

const $ = (selector) => document.querySelector(selector);

const toastElement = $("#toast");

// ======================================================
// STORAGE
// ======================================================

function readStorage(key, fallback = []) {
    try {
        const value = localStorage.getItem(key);

        if (!value) return fallback;

        const parsed = JSON.parse(value);
        return parsed ?? fallback;
    } catch (error) {
        console.error(`Gagal membaca ${key}:`, error);
        return fallback;
    }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error(`Gagal menyimpan ${key}:`, error);
        showToast("Gagal menyimpan data. Periksa penyimpanan browser.");
        return false;
    }
}

function getOrderHistory() {
    const data = readStorage(STORAGE_KEYS.history, []);
    return Array.isArray(data) ? data : [];
}

function getActiveRentals() {
    const data = readStorage(STORAGE_KEYS.activeRentals, []);
    return Array.isArray(data) ? data : [];
}

function getProducts() {
    const data = readStorage(STORAGE_KEYS.products, []);
    return Array.isArray(data) ? data : [];
}

function saveAllData(history, activeRentals, products) {
    try {
        localStorage.setItem(
            STORAGE_KEYS.history,
            JSON.stringify(history)
        );

        localStorage.setItem(
            STORAGE_KEYS.activeRentals,
            JSON.stringify(activeRentals)
        );

        localStorage.setItem(
            STORAGE_KEYS.products,
            JSON.stringify(products)
        );

        return true;
    } catch (error) {
        console.error("Gagal menyimpan data:", error);
        showToast("Gagal menyimpan perubahan data.");
        return false;
    }
}

// ======================================================
// UTILITAS
// ======================================================

function showToast(message) {
    if (!toastElement) {
        alert(message);
        return;
    }

    toastElement.textContent = message;
    toastElement.classList.add("show");

    setTimeout(() => {
        toastElement.classList.remove("show");
    }, 2600);
}

function rupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}

function getTodayISO() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getOrderById(orderId, history = getOrderHistory()) {
    return history.find(
        order => String(order.orderId) === String(orderId)
    );
}

function validOrder(order) {
    return Boolean(
        order &&
        order.orderId !== undefined &&
        Array.isArray(order.items) &&
        order.items.length > 0
    );
}

function normalizeStatus(order) {
    const allowedStatuses = [
        "pending",
        "active",
        "completed",
        "rejected"
    ];

    if (!allowedStatuses.includes(order.status)) {
        order.status = "pending";
    }

    return order.status;
}

// ======================================================
// LOGIN DAN LOGOUT
// ======================================================

function updateView() {
    const loginSection = $("#loginSection");
    const dashboardSection = $("#dashboardSection");

    const isLoggedIn =
        sessionStorage.getItem(STORAGE_KEYS.logged) === "yes";

    if (loginSection) {
        loginSection.style.display = isLoggedIn ? "none" : "flex";
    }

    if (dashboardSection) {
        dashboardSection.style.display = isLoggedIn ? "flex" : "none";
    }

    if (isLoggedIn) {
        loadAdminData();
    }
}

function processLogin() {
    const username = $("#adminUser")?.value.trim() || "";
    const password = $("#adminPass")?.value.trim() || "";

    if (username === ADMIN_USER && password === ADMIN_PASS) {
        sessionStorage.setItem(STORAGE_KEYS.logged, "yes");

        showToast("Login berhasil!");

        updateView();
    } else {
        showToast("Username atau password salah!");
    }
}

function logout() {
    sessionStorage.removeItem(STORAGE_KEYS.logged);

    showToast("Berhasil keluar.");

    updateView();
}

// ======================================================
// STATISTIK DAN DAFTAR PESANAN
// ======================================================

function loadAdminData() {
    const history = getOrderHistory();

    history.forEach(normalizeStatus);

    const totalOrders = history.length;

    const pendingCount = history.filter(
        order => order.status === "pending"
    ).length;

    const activeCount = history.filter(
        order => order.status === "active"
    ).length;

    const completedCount = history.filter(
        order => order.status === "completed"
    ).length;

    if ($("#totalOrdersCount")) {
        $("#totalOrdersCount").textContent = totalOrders;
    }

    if ($("#pendingOrdersCount")) {
        $("#pendingOrdersCount").textContent = pendingCount;
    }

    if ($("#activeRentalsCount")) {
        $("#activeRentalsCount").textContent = activeCount;
    }

    if ($("#completedOrdersCount")) {
        $("#completedOrdersCount").textContent = completedCount;
    }

    const searchValue =
        $("#searchOrderInput")?.value.trim().toLowerCase() || "";

    const filterStatus =
        $("#filterStatusSelect")?.value || "all";

    const filteredOrders = history.filter(order => {
        const orderId = String(order.orderId || "").toLowerCase();

        const customerName =
            String(order.customerName || "").toLowerCase();

        const matchesSearch =
            orderId.includes(searchValue) ||
            customerName.includes(searchValue);

        const matchesStatus =
            filterStatus === "all" ||
            order.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    renderOrders(filteredOrders);

    // Simpan status default jika ada data lama.
    writeStorage(STORAGE_KEYS.history, history);
}

// ======================================================
// RENDER PESANAN
// ======================================================

function renderOrders(orders) {
    const container = $("#adminOrderList");

    if (!container) return;

    if (!orders.length) {
        container.innerHTML = `
            <div class="empty-state"
                style="text-align:center;padding:40px;color:var(--muted);">
                Pesanan tidak ditemukan.
            </div>
        `;
        return;
    }

    const today = getTodayISO();

    container.innerHTML = orders.map(order => {
        if (!validOrder(order)) {
            return `
                <div style="padding:20px;color:#ef4444;">
                    Data pesanan tidak valid.
                </div>
            `;
        }

        const orderId = escapeHtml(order.orderId);
        const customerName = escapeHtml(
            order.customerName || "Penyewa"
        );

        const startDate = escapeHtml(order.startDate || "-");
        const endDate = escapeHtml(order.endDate || "-");

        const days = Math.max(1, Number(order.days) || 1);
        const total = Number(order.total) || 0;

        const itemsText = order.items.map(item => {
            const name = escapeHtml(item.name || "Produk");
            const quantity = Math.max(
                0,
                Number(item.quantity) || 0
            );

            return `${name} ×${quantity}`;
        }).join(", ");

        let badge = "";
        let actions = "";
        let lateInfo = "";

        if (order.status === "pending") {
            badge = `
                <span style="color:#f97316;font-weight:800;">
                    MENUNGGU KONFIRMASI
                </span>
            `;

            actions = `
                <button class="btn btn-primary"
                    data-action="accept"
                    data-order-id="${orderId}">
                    Terima
                </button>

                <button class="btn btn-outline"
                    data-action="reject"
                    data-order-id="${orderId}">
                    Tolak
                </button>
            `;
        }

        else if (order.status === "active") {
            const isOverdue = endDate !== "-" && order.endDate < today;

            if (isOverdue) {
                const end = new Date(`${order.endDate}T00:00:00`);
                const now = new Date(`${today}T00:00:00`);

                const overdueDays = Math.max(
                    1,
                    Math.floor((now - end) / 86400000)
                );

                const dailyRate = total / days;
                const penalty = dailyRate * overdueDays;

                badge = `
                    <span style="color:#ef4444;font-weight:800;">
                        TERLAMBAT ${overdueDays} HARI
                    </span>
                `;

                lateInfo = `
                    <div style="color:#ef4444;font-weight:700;">
                        Estimasi denda:
                        ${rupiah(penalty)}
                    </div>
                `;
            } else {
                badge = `
                    <span style="color:#2563eb;font-weight:800;">
                        SEDANG DISEWA
                    </span>
                `;
            }

            actions = `
                <button class="btn btn-primary"
                    data-action="return"
                    data-order-id="${orderId}">
                    Selesaikan & Kembalikan
                </button>

                <button class="btn btn-outline"
                    data-action="print"
                    data-order-id="${orderId}">
                    Cetak Nota
                </button>
            `;
        }

        else if (order.status === "completed") {
            badge = `
                <span style="color:#22c55e;font-weight:800;">
                    SELESAI
                </span>
            `;

            actions = `
                <button class="btn btn-outline"
                    data-action="print"
                    data-order-id="${orderId}">
                    Cetak Nota
                </button>
            `;
        }

        else if (order.status === "rejected") {
            badge = `
                <span style="color:#ef4444;font-weight:800;">
                    DITOLAK
                </span>
            `;

            actions = `
                <span style="color:#ef4444;">
                    Pesanan ditolak
                </span>
            `;
        }

        return `
            <div class="admin-order-card"
                style="
                    padding:20px;
                    border:1px solid var(--border);
                    border-radius:12px;
                    background:var(--surface-2);
                    display:flex;
                    justify-content:space-between;
                    align-items:center;
                    gap:20px;
                    flex-wrap:wrap;
                ">

                <div style="
                    flex:1;
                    min-width:250px;
                    display:flex;
                    flex-direction:column;
                    gap:8px;
                ">

                    <div style="
                        display:flex;
                        align-items:center;
                        gap:12px;
                        flex-wrap:wrap;
                    ">
                        <strong>
                            Pesanan #${orderId}
                        </strong>

                        ${badge}
                    </div>

                    <div>
                        Nama penyewa: ${customerName}
                    </div>

                    <div>
                        Periode sewa:
                        ${startDate} s/d ${endDate}
                        (${days} hari)
                    </div>

                    <div>
                        Barang: ${itemsText}
                    </div>

                    <div>
                        Total sewa: ${rupiah(total)}
                    </div>

                    ${lateInfo}

                </div>

                <div style="
                    display:flex;
                    flex-direction:column;
                    gap:8px;
                    min-width:180px;
                ">
                    ${actions}
                </div>

            </div>
        `;
    }).join("");
}

// ======================================================
// AKSI PESANAN
// ======================================================

function acceptOrder(orderId) {
    const history = getOrderHistory();
    const activeRentals = getActiveRentals();
    const products = getProducts();

    const order = getOrderById(orderId, history);

    if (!order || !validOrder(order)) {
        showToast("Data pesanan tidak valid.");
        return;
    }

    if (order.status !== "pending") {
        showToast("Pesanan ini sudah diproses.");
        return;
    }

    // Periksa seluruh stok sebelum mengurangi stok.
    for (const item of order.items) {
        const product = products.find(
            product => String(product.id) === String(item.id)
        );

        const quantity = Number(item.quantity);

        if (
            !product ||
            !Number.isFinite(quantity) ||
            quantity <= 0 ||
            Number(product.stock) < quantity
        ) {
            showToast(
                `Stok ${item.name || "produk"} tidak mencukupi.`
            );
            return;
        }
    }

    // Kurangi stok setelah semua barang lolos pemeriksaan.
    order.items.forEach(item => {
        const product = products.find(
            product => String(product.id) === String(item.id)
        );

        product.stock =
            Number(product.stock) - Number(item.quantity);
    });

    order.status = "active";

    const alreadyActive = activeRentals.some(
        rental => String(rental.orderId) === String(order.orderId)
    );

    if (!alreadyActive) {
        activeRentals.push(order);
    }

    if (!saveAllData(history, activeRentals, products)) return;

    loadAdminData();

    showToast("Pesanan diterima dan stok berhasil dikurangi.");
}

function rejectOrder(orderId) {
    const history = getOrderHistory();
    const order = getOrderById(orderId, history);

    if (!order) {
        showToast("Pesanan tidak ditemukan.");
        return;
    }

    if (order.status !== "pending") {
        showToast("Pesanan ini sudah diproses.");
        return;
    }

    order.status = "rejected";

    if (!writeStorage(STORAGE_KEYS.history, history)) return;

    loadAdminData();

    showToast("Pesanan berhasil ditolak.");
}

function forceReturnOrder(orderId) {
    const history = getOrderHistory();
    const activeRentals = getActiveRentals();
    const products = getProducts();

    const order = getOrderById(orderId, history);

    if (!order) {
        showToast("Pesanan tidak ditemukan.");
        return;
    }

    if (order.status !== "active") {
        showToast("Pesanan ini bukan penyewaan aktif.");
        return;
    }

    if (!validOrder(order)) {
        showToast("Data barang pada pesanan tidak valid.");
        return;
    }

    order.items.forEach(item => {
        const product = products.find(
            product => String(product.id) === String(item.id)
        );

        if (product) {
            product.stock =
                (Number(product.stock) || 0) +
                (Number(item.quantity) || 0);
        }
    });

    order.status = "completed";

    const remainingRentals = activeRentals.filter(
        rental => String(rental.orderId) !== String(order.orderId)
    );

    if (!saveAllData(history, remainingRentals, products)) return;

    loadAdminData();

    showToast(
        `Pesanan #${orderId} selesai. Stok berhasil dikembalikan.`
    );
}

// ======================================================
// HAPUS RIWAYAT
// ======================================================

function clearHistory() {
    const confirmed = confirm(
        "Yakin ingin menghapus seluruh riwayat transaksi? " +
        "Stok dari penyewaan aktif akan dikembalikan."
    );

    if (!confirmed) return;

    const activeRentals = getActiveRentals();
    const products = getProducts();

    // Kembalikan stok hanya untuk penyewaan yang masih aktif.
    activeRentals.forEach(rental => {
        if (!Array.isArray(rental.items)) return;

        rental.items.forEach(item => {
            const product = products.find(
                product => String(product.id) === String(item.id)
            );

            if (product) {
                product.stock =
                    (Number(product.stock) || 0) +
                    (Number(item.quantity) || 0);
            }
        });
    });

    if (!saveAllData([], [], products)) return;

    loadAdminData();

    showToast("Riwayat berhasil dibersihkan dan stok dikembalikan.");
}

// ======================================================
// EKSPOR CSV
// ======================================================

function csvEscape(value) {
    let text = String(value ?? "");

    // Mencegah formula CSV/Excel dijalankan.
    if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;
}

function exportCSV() {
    const history = getOrderHistory();

    if (!history.length) {
        showToast("Belum ada data transaksi untuk diekspor.");
        return;
    }

    const rows = [
        [
            "ID Pesanan",
            "Nama Penyewa",
            "Tanggal Mulai",
            "Tanggal Selesai",
            "Durasi",
            "Daftar Barang",
            "Total",
            "Status",
            "Tanggal Dibuat"
        ]
    ];

    history.forEach(order => {
        const items = Array.isArray(order.items)
            ? order.items.map(item =>
                `${item.name || "Produk"} x${item.quantity || 0}`
            ).join("; ")
            : "-";

        rows.push([
            order.orderId,
            order.customerName,
            order.startDate,
            order.endDate,
            order.days,
            items,
            order.total,
            order.status,
            order.createdAt || order.date || "-"
        ]);
    });

    const csvContent =
        "\uFEFF" +
        rows.map(row => row.map(csvEscape).join(",")).join("\r\n");

    const blob = new Blob(
        [csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
        `Laporan_Transaksi_Lensaku_${getTodayISO()}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showToast("Laporan CSV berhasil diunduh.");
}

// ======================================================
// CETAK NOTA
// ======================================================

function printInvoice(orderId) {
    const history = getOrderHistory();
    const order = getOrderById(orderId, history);

    if (!order || !validOrder(order)) {
        showToast("Data pesanan tidak ditemukan atau tidak valid.");
        return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        showToast("Pop-up diblokir. Izinkan pop-up browser.");
        return;
    }

    const itemsHtml = order.items.map((item, index) => {
        const name = escapeHtml(item.name || "Produk");
        const quantity = Number(item.quantity) || 0;
        const price = Number(item.price) || 0;
        const days = Math.max(1, Number(order.days) || 1);
        const subtotal = price * quantity * days;

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${name}</td>
                <td>${quantity}</td>
                <td>${rupiah(price)}</td>
                <td>${rupiah(subtotal)}</td>
            </tr>
        `;
    }).join("");

    const orderNumber = escapeHtml(order.orderId);
    const customerName = escapeHtml(
        order.customerName || "Penyewa Umum"
    );

    const startDate = escapeHtml(order.startDate || "-");
    const endDate = escapeHtml(order.endDate || "-");
    const days = Math.max(1, Number(order.days) || 1);

    const status = escapeHtml(
        String(order.status || "pending").toUpperCase()
    );

    const createdAt = escapeHtml(
        order.createdAt || order.date || "-"
    );

    printWindow.document.open();

    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="id">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>Nota Lensaku #${orderNumber}</title>

            <style>
                * {
                    box-sizing: border-box;
                }

                body {
                    margin: 0;
                    padding: 35px;
                    font-family: Arial, sans-serif;
                    color: #1e293b;
                    background: #f8fafc;
                }

                .invoice {
                    max-width: 800px;
                    margin: auto;
                    padding: 40px;
                    background: white;
                    border: 1px solid #e2e8f0;
                }

                .header {
                    display: flex;
                    justify-content: space-between;
                    gap: 20px;
                    border-bottom: 2px solid #2563eb;
                    padding-bottom: 20px;
                }

                h1 {
                    margin: 0;
                    color: #2563eb;
                    font-size: 30px;
                }

                h2 {
                    margin: 0;
                    font-size: 22px;
                }

                .muted {
                    color: #64748b;
                    font-size: 12px;
                    margin-top: 8px;
                }

                .details {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 20px;
                    margin: 30px 0;
                }

                .details h3 {
                    font-size: 12px;
                    color: #64748b;
                    text-transform: uppercase;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 13px;
                }

                th, td {
                    padding: 12px 8px;
                    border-bottom: 1px solid #e2e8f0;
                    text-align: left;
                }

                th {
                    background: #eff6ff;
                    color: #1d4ed8;
                }

                .total {
                    margin-top: 25px;
                    text-align: right;
                    font-size: 20px;
                    font-weight: bold;
                    color: #2563eb;
                }

                .footer {
                    margin-top: 45px;
                    padding-top: 20px;
                    border-top: 1px solid #e2e8f0;
                    font-size: 12px;
                    color: #64748b;
                }

                @media print {
                    body {
                        padding: 0;
                        background: white;
                    }

                    .invoice {
                        border: none;
                        padding: 0;
                    }
                }

                @media (max-width: 600px) {
                    body {
                        padding: 10px;
                    }

                    .invoice {
                        padding: 15px;
                    }

                    .details {
                        grid-template-columns: 1fr;
                    }
                }
            </style>
        </head>

        <body>
            <div class="invoice">

                <div class="header">
                    <div>
                        <h1>lensaku.</h1>
                        <p class="muted">
                            Penyewaan Kamera & Peralatan Videografi
                        </p>
                    </div>

                    <div style="text-align:right;">
                        <h2>NOTA SEWA</h2>
                        <p>#${orderNumber}</p>
                        <strong>${status}</strong>
                    </div>
                </div>

                <div class="details">
                    <div>
                        <h3>Informasi Penyewa</h3>
                        <strong>${customerName}</strong>
                        <p>Tanggal transaksi: ${createdAt}</p>
                    </div>

                    <div>
                        <h3>Periode Sewa</h3>
                        <p>Mulai: ${startDate}</p>
                        <p>Selesai: ${endDate}</p>
                        <p>Durasi: ${days} hari</p>
                    </div>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>No.</th>
                            <th>Nama Barang</th>
                            <th>Qty</th>
                            <th>Harga/Hari</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${itemsHtml}
                    </tbody>
                </table>

                <div class="total">
                    Total: ${rupiah(order.total)}
                </div>

                <div class="footer">
                    <strong>Ketentuan:</strong>
                    <p>
                        Penyewa bertanggung jawab menjaga peralatan
                        selama masa penyewaan.
                    </p>
                    <p>
                        Keterlambatan pengembalian dapat dikenakan
                        biaya tambahan sesuai ketentuan Lensaku.
                    </p>
                    <br>
                    <strong>Pengelola Lensaku</strong>
                </div>

            </div>

            <script>
                window.onload = function() {
                    window.print();
                };
            <\/script>
        </body>
        </html>
    `);

    printWindow.document.close();
}

// ======================================================
// EVENT LISTENERS
// ======================================================

document.addEventListener("DOMContentLoaded", () => {
    updateView();

    // Login
    $("#loginBtn")?.addEventListener("click", processLogin);

    $("#adminUser")?.addEventListener("keydown", event => {
        if (event.key === "Enter") processLogin();
    });

    $("#adminPass")?.addEventListener("keydown", event => {
        if (event.key === "Enter") processLogin();
    });

    // Logout
    $("#logoutBtn")?.addEventListener("click", logout);

    // Pencarian dan filter
    $("#searchOrderInput")?.addEventListener(
        "input",
        loadAdminData
    );

    $("#filterStatusSelect")?.addEventListener(
        "change",
        loadAdminData
    );

    // Ekspor CSV
    $("#exportCsvBtn")?.addEventListener(
        "click",
        exportCSV
    );

    // Hapus riwayat
    $("#clearHistoryBtn")?.addEventListener(
        "click",
        clearHistory
    );

    // Tombol aksi daftar pesanan.
    // Menggunakan event delegation agar aman untuk data dinamis.
    $("#adminOrderList")?.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");

        if (!button) return;

        const action = button.dataset.action;
        const orderId = button.dataset.orderId;

        if (!orderId) return;

        if (action === "accept") {
            acceptOrder(orderId);
        }

        if (action === "reject") {
            rejectOrder(orderId);
        }

        if (action === "return") {
            forceReturnOrder(orderId);
        }

        if (action === "print") {
            printInvoice(orderId);
        }
    });
});

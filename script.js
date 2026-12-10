
"use strict";

/* =========================================================
   LENSAKU — MAIN SCRIPT
   Frontend: HTML, CSS, JavaScript
   Storage : localStorage
   ========================================================= */

// =========================================================
// 1. KONFIGURASI
// =========================================================

const WHATSAPP_NUMBER = "6283891722404";

const STORAGE_KEYS = {
    products: "lensaku_products",
    cart: "lensaku_cart",
    history: "lensaku_history",
    activeRentals: "lensaku_active_rentals"
};

const FALLBACK_IMAGE =
    "https://placehold.co/600x400/12161f/3b82f6?text=Lensaku";

const $ = (selector) => document.querySelector(selector);

let toastTimer = null;
let activeDetailProductId = null;

// =========================================================
// 2. DATA PRODUK DEFAULT
// =========================================================

const defaultProducts = [
    // KAMERA
    { id: 1, name: "Sony ZV-E10", brand: "Sony", category: "Kamera", price: 250000, stock: 5, image: "images/kamera/sony zv-e10.jpg", description: "Kamera mirrorless untuk kreator konten dan vlogger.", specs: ["Sensor APS-C 24.2 MP", "Video 4K", "Layar fully articulating"] },
    { id: 2, name: "Canon EOS R50", brand: "Canon", category: "Kamera", price: 120000, stock: 5, image: "images/kamera/canon eos r50.jpg", description: "Mirrorless modern dengan autofocus cerdas.", specs: ["Sensor APS-C 24.2 MP", "Dual Pixel CMOS AF II", "Video 4K"] },
    { id: 3, name: "Sony Alpha A6400", brand: "Sony", category: "Kamera", price: 140000, stock: 4, image: "images/kamera/sony alpha a6400.jpg", description: "Kamera untuk fotografi dan videografi.", specs: ["Sensor APS-C 24.2 MP", "Video 4K 30fps", "425 titik autofocus"] },
    { id: 4, name: "Fujifilm X-M5", brand: "Fujifilm", category: "Kamera", price: 175000, stock: 5, image: "images/kamera/fujifilm x-m5.jpg", description: "Kamera ringkas dengan simulasi film khas Fujifilm.", specs: ["Sensor X-Trans APS-C", "Video hingga 6.2K", "X-Processor 5"] },
    { id: 5, name: "Nikon Z30", brand: "Nikon", category: "Kamera", price: 105000, stock: 5, image: "images/kamera/nikon z30.jpg", description: "Kamera ringkas untuk vlogging dan dokumentasi.", specs: ["Sensor APS-C 20.9 MP", "Video 4K", "Layar putar"] },
    { id: 6, name: "Canon EOS R100", brand: "Canon", category: "Kamera", price: 150000, stock: 5, image: "images/kamera/canon eos r100.jpg", description: "Mirrorless ekonomis untuk pemula.", specs: ["Sensor APS-C 24.1 MP", "DIGIC 8", "Video Full HD dan 4K Crop"] },
    { id: 7, name: "Canon EOS M200", brand: "Canon", category: "Kamera", price: 170000, stock: 4, image: "images/kamera/canon eos m200.jpg", description: "Kamera tipis dan ringan untuk penggunaan harian.", specs: ["Sensor APS-C 24.1 MP", "Layar sentuh lipat", "Video 4K"] },
    { id: 8, name: "Panasonic Lumix GX9", brand: "Panasonic", category: "Kamera", price: 180000, stock: 3, image: "images/kamera/lumix gx9.jpg", description: "Kamera bergaya retro dengan stabilisasi gambar.", specs: ["Sensor Micro Four Thirds", "Built-in IBIS", "Electronic Viewfinder"] },
    { id: 9, name: "Fujifilm X-A7", brand: "Fujifilm", category: "Kamera", price: 170000, stock: 4, image: "images/kamera/ax-7.jpg", description: "Kamera entry-level dengan layar sentuh besar.", specs: ["Sensor APS-C 24.2 MP", "Layar sentuh 3.5 inci", "Video 4K"] },
    { id: 10, name: "Sony Alpha A6100", brand: "Sony", category: "Kamera", price: 105000, stock: 3, image: "images/kamera/ag100.jpg", description: "Kamera dengan autofocus cepat dan akurat.", specs: ["Sensor APS-C 24.2 MP", "425 titik autofocus", "Real-time Tracking"] },

    // LENSA
    { id: 11, name: "Sigma 30mm f/1.4 DC DN", brand: "Sigma", category: "Lensa", price: 60000, stock: 4, image: "images/lensa/sigma 30mm.jpg", description: "Lensa prime dengan bukaan besar untuk efek bokeh.", specs: ["Focal length 30mm", "Aperture f/1.4", "Cocok untuk portrait"] },
    { id: 12, name: "Canon RF 50mm f/1.8 STM", brand: "Canon", category: "Lensa", price: 50000, stock: 5, image: "images/lensa/canon rf50mm.jpg", description: "Lensa ringan untuk kamera Canon EOS R.", specs: ["Focal length 50mm", "Aperture f/1.8", "Motor STM"] },
    { id: 13, name: "Tamron 17-28mm f/2.8", brand: "Tamron", category: "Lensa", price: 125000, stock: 3, image: "images/lensa/tamron 17-28mm.jpg", description: "Lensa zoom sudut lebar untuk lanskap dan video.", specs: ["Focal length 17-28mm", "Aperture f/2.8", "Wide angle"] },
    { id: 14, name: "Sony E 50mm f/1.8 OSS", brand: "Sony", category: "Lensa", price: 55000, stock: 4, image: "images/lensa/sony e 50mm.jpg", description: "Lensa portrait dengan stabilisasi optik.", specs: ["Focal length 50mm", "Aperture f/1.8", "Optical SteadyShot"] },
    { id: 15, name: "Fujifilm XF 35mm f/1.4 R", brand: "Fujifilm", category: "Lensa", price: 100000, stock: 3, image: "images/lensa/fujinon xf 35mm.jpg", description: "Lensa dengan karakter optik klasik.", specs: ["Focal length 35mm", "Aperture f/1.4", "Ring diafragma manual"] },

    // VIDEO
    { id: 16, name: "DJI Osmo Pocket 3", brand: "DJI", category: "Video", price: 125000, stock: 4, image: "images/video/osmo pocket 3.jpg", description: "Kamera saku dengan stabilisasi gimbal 3-sumbu.", specs: ["Sensor 1 inci", "Video 4K/120fps", "Stabilisasi 3-sumbu"] },
    { id: 17, name: "Sony ZV-1", brand: "Sony", category: "Video", price: 110000, stock: 3, image: "images/video/sony zv-1.jpg", description: "Kamera compact untuk kebutuhan vlogging.", specs: ["Sensor 1 inci", "Lensa ZEISS", "Video 4K"] },
    { id: 18, name: "DJI Osmo Action 4", brand: "DJI", category: "Video", price: 85000, stock: 5, image: "images/video/somo action 6.jpg", description: "Action camera untuk aktivitas luar ruangan.", specs: ["Video 4K/120fps", "RockSteady 3.0", "Tahan air"] },
    { id: 19, name: "Insta360 Ace Pro", brand: "Insta360", category: "Video", price: 100000, stock: 3, image: "images/video/insta 360 ace pro.jpg", description: "Action camera dengan kualitas video tajam.", specs: ["Sensor 1/1.3 inci", "Video hingga 8K", "Layar sentuh lipat"] },
    { id: 20, name: "GoPro Hero 12 Black", brand: "GoPro", category: "Video", price: 85000, stock: 4, image: "images/video/gopro hero 12.jpg", description: "Action camera untuk aktivitas ekstrem.", specs: ["Video 5.3K", "HyperSmooth 6.0", "Horizon Lock"] },

    // AUDIO
    { id: 21, name: "Hollyland Lark M2", brand: "Hollyland", category: "Audio", price: 40000, stock: 6, image: "images/audio/hollyland lark m2.jpg", description: "Mic wireless mungil dengan peredam bising.", specs: ["Jangkauan hingga 300 meter", "ENC Noise Cancellation", "Desain ringan"] },
    { id: 22, name: "Rode Wireless ME", brand: "Rode", category: "Audio", price: 50000, stock: 5, image: "images/audio/rode wireless me.jpg", description: "Mikrofon wireless dengan GainAssist otomatis.", specs: ["Transmisi 2.4 GHz", "Built-in microphone", "GainAssist"] },
    { id: 23, name: "DJI Mic 2", brand: "DJI", category: "Audio", price: 75000, stock: 4, image: "images/audio/dji mic 2.jpg", description: "Mic wireless profesional dengan rekaman internal.", specs: ["32-bit Float Recording", "Layar OLED", "Noise Cancelling"] },
    { id: 24, name: "Saramonic Blink 500 Pro X", brand: "Saramonic", category: "Audio", price: 55000, stock: 3, image: "images/audio/saramonic blink 500 pro.jpg", description: "Mic wireless dual-channel untuk wawancara.", specs: ["2 Transmitter", "1 Receiver", "Layar OLED"] },
    { id: 25, name: "Ulanzi AM18 U-Mic", brand: "Ulanzi", category: "Audio", price: 50000, stock: 4, image: "images/audio/ulanzi am18.jpg", description: "Mic wireless dual-channel dengan penyimpanan internal.", specs: ["Jangkauan hingga 100 meter", "Onboard recording", "Dual channel"] },

    // AKSESORIS
    { id: 26, name: "DJI RS 4 Gimbal Stabilizer", brand: "DJI", category: "Aksesoris", price: 125000, stock: 3, image: "images/aksesoris/dji rs4 gimbal.jpg", description: "Gimbal stabilizer untuk kamera mirrorless.", specs: ["Payload hingga 3 kg", "Layar OLED", "Baterai hingga 14 jam"] },
    { id: 27, name: "Manfrotto MT055XPRO3 Tripod", brand: "Manfrotto", category: "Aksesoris", price: 100000, stock: 4, image: "images/aksesoris/Manfrotto MT055XPRO3 Tripod.jpg", description: "Tripod aluminium kokoh untuk fotografi.", specs: ["Beban hingga 9 kg", "Kolom tengah fleksibel", "Material aluminium"] },
    { id: 28, name: "Aputure Amaran 100d S", brand: "Aputure", category: "Aksesoris", price: 75000, stock: 3, image: "images/aksesoris/Aputure Amaran 100d S.jpg", description: "Lampu studio untuk podcast dan wawancara.", specs: ["Daya 100W", "Daylight 5600K", "Kontrol aplikasi"] },
    { id: 29, name: "Aputure MC Pro RGB", brand: "Aputure", category: "Aksesoris", price: 70000, stock: 4, image: "images/aksesoris/aputure mc pro.jpg", description: "Lampu LED mini RGB untuk pencahayaan kreatif.", specs: ["Rentang warna 2000K-10000K", "IP65", "Magnet internal"] },
    { id: 30, name: "Nanlite PavoTube II 6C", brand: "Nanlite", category: "Aksesoris", price: 60000, stock: 5, image: "images/aksesoris/nanlite pavotube.jpg", description: "Lampu tabung portabel untuk video kreatif.", specs: ["Panjang 25 cm", "RGB dan CCT", "Baterai isi ulang"] },

    // HANDPHONE
    { id: 31, name: "Samsung Galaxy S26 Ultra", brand: "Samsung", category: "Handphone", price: 250000, stock: 3, image: "images/handphone/samsung s26.jpg", description: "Flagship premium dengan kamera zoom profesional.", specs: ["Snapdragon flagship", "Kamera 200 MP", "Layar AMOLED 120Hz"] },
    { id: 32, name: "iPhone 17 Pro Max", brand: "Apple", category: "Handphone", price: 300000, stock: 2, image: "images/handphone/ip 17 pro max.jpg", description: "Smartphone premium untuk foto dan video.", specs: ["Chip Apple generasi terbaru", "Sistem kamera Pro", "Video sinematik"] },
    { id: 33, name: "Oppo Find X9 Ultra", brand: "Oppo", category: "Handphone", price: 260000, stock: 2, image: "images/handphone/oppo fin x9.jpg", description: "Smartphone fotografi dengan kolaborasi Hasselblad.", specs: ["Kamera Hasselblad", "Baterai kapasitas besar", "Fast charging"] },
    { id: 34, name: "Xiaomi 16 Ultra", brand: "Xiaomi", category: "Handphone", price: 230000, stock: 3, image: "images/handphone/xiaomi 16 ultra.jpg", description: "Smartphone fotografi dengan optik Leica.", specs: ["Sensor utama 1 inci", "Optik Leica", "Performa flagship"] },
    { id: 35, name: "Vivo X200 Pro", brand: "Vivo", category: "Handphone", price: 200000, stock: 3, image: "images/handphone/vivo x200 pro.jpg", description: "Smartphone untuk fotografi dan kondisi minim cahaya.", specs: ["Optik Zeiss", "Telephoto", "Layar AMOLED"] },
    { id: 36, name: "Google Pixel 10 Pro", brand: "Google", category: "Handphone", price: 200000, stock: 3, image: "images/handphone/pixel 10 pro.jpg", description: "Smartphone dengan fitur fotografi berbasis AI.", specs: ["Google Tensor", "Pemrosesan foto AI", "Kamera profesional"] },
    { id: 37, name: "OnePlus 14", brand: "OnePlus", category: "Handphone", price: 180000, stock: 3, image: "images/handphone/oneplus 14.jpg", description: "Smartphone berperforma tinggi untuk multitasking.", specs: ["Performa flagship", "Layar responsif", "Fast charging"] },
    { id: 38, name: "Huawei Mate 80 Pro", brand: "Huawei", category: "Handphone", price: 210000, stock: 2, image: "images/handphone/mate 80 pro.jpg", description: "Smartphone dengan teknologi pencitraan XMAGE.", specs: ["XMAGE Imaging", "Bodi tangguh", "Kamera premium"] },
    { id: 39, name: "Sony Xperia 1 VII", brand: "Sony", category: "Handphone", price: 220000, stock: 2, image: "images/handphone/xperia 1.jpg", description: "Smartphone dengan kontrol kamera profesional.", specs: ["Layar HDR", "Photo Pro", "Video Pro"] },
    { id: 40, name: "Asus ROG Phone 10", brand: "Asus", category: "Handphone", price: 190000, stock: 3, image: "images/handphone/rog phone 10.jpg", description: "Smartphone gaming dengan sistem pendingin khusus.", specs: ["Layar AMOLED", "AirTriggers", "Sistem pendingin"] }
];

// =========================================================
// 3. PENYIMPANAN DAN PEMUATAN DATA
// =========================================================

function readStorage(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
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
        showToast("Penyimpanan browser tidak tersedia.");
        return false;
    }
}

function loadProducts() {
    const savedProducts = readStorage(STORAGE_KEYS.products, null);

    // Data default hanya dibuat ketika belum ada data produk.
    // Produk yang dihapus admin tidak akan dimunculkan kembali.
    if (savedProducts === null || !Array.isArray(savedProducts)) {
        writeStorage(STORAGE_KEYS.products, defaultProducts);
        return [...defaultProducts];
    }

    return savedProducts;
}

let products = loadProducts();

const state = {
    category: "Semua",
    search: "",
    cart: readStorage(STORAGE_KEYS.cart, {})
};

if (!state.cart || typeof state.cart !== "object" || Array.isArray(state.cart)) {
    state.cart = {};
}

function saveCart() {
    writeStorage(STORAGE_KEYS.cart, state.cart);
}

function saveProducts() {
    writeStorage(STORAGE_KEYS.products, products);
}

// =========================================================
// 4. ELEMEN HTML
// =========================================================

const productGrid = $("#productGrid");
const categoryFilters = $("#categoryFilters");
const searchInput = $("#searchInput");

const cartFab = $("#cartFab");
const cartModal = $("#cartModal");
const cartItems = $("#cartItems");
const cartCount = $("#cartCount");
const checkoutButton = $("#checkoutBtn");

const startDateInput = $("#startDate");
const endDateInput = $("#endDate");
const customerNameInput = $("#customerName");
const customerNoteInput = $("#customerNote");

const rentalDuration = $("#rentalDuration");
const subtotalElement = $("#subtotal");
const grandTotalElement = $("#grandTotal");

const historyModal = $("#historyModal");
const historyNavBtn = $("#historyNavBtn");
const historyItemsList = $("#historyItemsList");

const trackingModal = $("#trackingModal");
const trackingCodeInput = $("#trackingCodeInput");
const trackingSearchBtn = $("#trackingSearchBtn");
const trackingResult = $("#trackingResult");

const productDetailModal = $("#productDetailModal");
const detailProductBrand = $("#detailProductBrand");
const detailProductName = $("#detailProductName");
const detailProductImage = $("#detailProductImage");
const detailProductCategory = $("#detailProductCategory");
const detailProductStock = $("#detailProductStock");
const detailProductPrice = $("#detailProductPrice");
const detailProductDescription = $("#detailProductDescription");
const detailProductSpecs = $("#detailProductSpecs");
const detailAddToCartBtn = $("#detailAddToCartBtn");

const navLinks = $("#navLinks");
const menuToggle = $("#menuToggle");
const toastElement = $("#toast");

// =========================================================
// 5. UTILITAS
// =========================================================

function rupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function showToast(message) {
    if (!toastElement) {
        console.log(message);
        return;
    }

    toastElement.textContent = message;
    toastElement.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toastElement.classList.remove("show");
    }, 2800);
}

function dateToLocalISO(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
    if (!dateString) return "-";

    const date = new Date(`${dateString}T00:00:00`);

    if (Number.isNaN(date.getTime())) return dateString;

    return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    }).format(date);
}

function getProduct(productId) {
    return products.find(
        (product) => String(product.id) === String(productId)
    );
}

function getRentalDays() {
    const start = startDateInput?.value;
    const end = endDateInput?.value;

    if (!start || !end || end <= start) return 0;

    const startTime = new Date(`${start}T00:00:00Z`).getTime();
    const endTime = new Date(`${end}T00:00:00Z`).getTime();

    return Math.round((endTime - startTime) / 86400000);
}

function getCartEntries() {
    return Object.entries(state.cart)
        .map(([id, quantity]) => ({
            product: getProduct(id),
            quantity: Math.max(0, Number(quantity) || 0)
        }))
        .filter((item) => item.product && item.quantity > 0);
}

function getSubtotal() {
    return getCartEntries().reduce((total, item) => {
        return total + Number(item.product.price) * item.quantity;
    }, 0);
}

function getItemCount() {
    return getCartEntries().reduce((total, item) => {
        return total + item.quantity;
    }, 0);
}

function formatAvailability(product) {
    const stock = Math.max(0, Number(product.stock) || 0);

    return stock > 0
        ? `Stok tersedia: ${stock} unit`
        : "Stok sedang tidak tersedia";
}

// =========================================================
// 6. MODAL
// =========================================================

function openModal(modal) {
    if (!modal) return;

    modal.hidden = false;
    document.body.classList.add("modal-open");
}

function closeModal(modal) {
    if (!modal) return;

    modal.hidden = true;

    const anyModalOpen = document.querySelector(
        ".modal-backdrop:not([hidden])"
    );

    if (!anyModalOpen) {
        document.body.classList.remove("modal-open");
    }
}

document.querySelectorAll("[data-close]").forEach((button) => {
    button.addEventListener("click", () => {
        const modalId = button.dataset.close;
        closeModal(document.getElementById(modalId));
    });
});

document.querySelectorAll(".modal-backdrop").forEach((modal) => {
    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            closeModal(modal);
        }
    });
});

document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    document.querySelectorAll(".modal-backdrop:not([hidden])").forEach((modal) => {
        closeModal(modal);
    });
});

// =========================================================
// 7. KATALOG PRODUK
// =========================================================

function renderProducts() {
    if (!productGrid) return;

    const keyword = state.search.toLowerCase();

    const filteredProducts = products.filter((product) => {
        const matchesCategory =
            state.category === "Semua" ||
            product.category === state.category;

        const searchableText = [
            product.name,
            product.brand,
            product.category,
            product.description
        ].join(" ").toLowerCase();

        return matchesCategory && searchableText.includes(keyword);
    });

    if (filteredProducts.length === 0) {
        productGrid.innerHTML = `
            <div class="empty-state">
                Produk tidak ditemukan. Coba kata kunci lain.
            </div>
        `;
        return;
    }

    productGrid.innerHTML = filteredProducts.map((product) => {
        const stock = Math.max(0, Number(product.stock) || 0);
        const unavailable = stock <= 0;

        return `
            <article
                class="product-card"
                data-product-id="${escapeHTML(product.id)}"
                tabindex="0"
                role="button"
                aria-label="Lihat detail ${escapeHTML(product.name)}"
            >
                <div class="product-image-wrap">
                    <img
                        class="product-image"
                        src="${escapeHTML(product.image || FALLBACK_IMAGE)}"
                        alt="${escapeHTML(product.name)}"
                        loading="lazy"
                        onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';"
                    >

                    <span class="product-category">
                        ${escapeHTML(product.category || "Lainnya")}
                    </span>
                </div>

                <div class="product-info">
                    <span class="product-brand">
                        ${escapeHTML(product.brand || "")}
                    </span>

                    <h3 class="product-name">
                        ${escapeHTML(product.name)}
                    </h3>

                    <p class="product-price">
                        ${rupiah(product.price)}
                        <small>/ hari</small>
                    </p>

                    <p class="product-stock">
                        ${escapeHTML(formatAvailability(product))}
                    </p>

                    <div class="product-actions">
                        <button
                            type="button"
                            class="product-detail-btn"
                            data-detail="${escapeHTML(product.id)}"
                        >
                            Detail
                        </button>

                        <button
                            type="button"
                            class="add-cart-btn"
                            data-add="${escapeHTML(product.id)}"
                            ${unavailable ? "disabled" : ""}
                        >
                            Tambah
                        </button>
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

categoryFilters?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    state.category = button.dataset.category;

    document.querySelectorAll(".filter-btn").forEach((item) => {
        item.classList.toggle("active", item === button);
    });

    renderProducts();
});

searchInput?.addEventListener("input", () => {
    state.search = searchInput.value.trim();
    renderProducts();
});

productGrid?.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");
    const detailButton = event.target.closest("[data-detail]");

    if (addButton) {
        event.stopPropagation();
        addToCart(addButton.dataset.add);
        return;
    }

    if (detailButton) {
        event.stopPropagation();
        openProductDetail(detailButton.dataset.detail);
        return;
    }

    const card = event.target.closest("[data-product-id]");
    if (card) {
        openProductDetail(card.dataset.productId);
    }
});

productGrid?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    if (event.target.closest("button")) return;

    const card = event.target.closest("[data-product-id]");
    if (!card) return;

    event.preventDefault();
    openProductDetail(card.dataset.productId);
});

// =========================================================
// 8. DETAIL PRODUK
// =========================================================

function openProductDetail(productId) {
    const product = getProduct(productId);
    if (!product || !productDetailModal) return;

    activeDetailProductId = product.id;

    if (detailProductBrand) {
        detailProductBrand.textContent = product.brand || "LENSAKU";
    }

    if (detailProductName) {
        detailProductName.textContent = product.name;
    }

    if (detailProductImage) {
        detailProductImage.src = product.image || FALLBACK_IMAGE;
        detailProductImage.alt = product.name;
        detailProductImage.onerror = () => {
            detailProductImage.src = FALLBACK_IMAGE;
        };
    }

    if (detailProductCategory) {
        detailProductCategory.textContent = product.category || "Lainnya";
    }

    if (detailProductPrice) {
        detailProductPrice.textContent = `${rupiah(product.price)} / hari`;
    }

    if (detailProductDescription) {
        detailProductDescription.textContent =
            product.description || "Belum ada deskripsi produk.";
    }

    if (detailProductStock) {
        detailProductStock.textContent = formatAvailability(product);
    }

    if (detailProductSpecs) {
        const specs = Array.isArray(product.specs) ? product.specs : [];

        detailProductSpecs.innerHTML = specs.length
            ? specs.map((spec) => `<li>${escapeHTML(spec)}</li>`).join("")
            : "<li>Informasi spesifikasi belum tersedia.</li>";
    }

    if (detailAddToCartBtn) {
        detailAddToCartBtn.disabled =
            Number(product.stock) <= 0;
    }

    openModal(productDetailModal);
}

detailAddToCartBtn?.addEventListener("click", () => {
    if (activeDetailProductId === null) return;

    const productId = activeDetailProductId;

    addToCart(productId);
    closeModal(productDetailModal);
    activeDetailProductId = null;
});

// =========================================================
// 9. KERANJANG
// =========================================================

function addToCart(productId) {
    const product = getProduct(productId);
    if (!product) return;

    const currentQuantity = Number(state.cart[productId]) || 0;
    const stock = Math.max(0, Number(product.stock) || 0);

    if (stock <= 0) {
        showToast("Produk sedang tidak tersedia.");
        return;
    }

    if (currentQuantity >= stock) {
        showToast("Jumlah melebihi stok yang tersedia.");
        return;
    }

    state.cart[productId] = currentQuantity + 1;

    saveCart();
    renderCart();

    showToast(`${product.name} ditambahkan ke keranjang.`);
}

function changeQuantity(productId, change) {
    const product = getProduct(productId);
    if (!product) return;

    const current = Number(state.cart[productId]) || 0;
    const next = current + change;

    if (next > Number(product.stock)) {
        showToast("Stok tidak mencukupi.");
        return;
    }

    if (next <= 0) {
        delete state.cart[productId];
    } else {
        state.cart[productId] = next;
    }

    saveCart();
    renderCart();
}

function removeFromCart(productId) {
    delete state.cart[productId];

    saveCart();
    renderCart();

    showToast("Produk dihapus dari keranjang.");
}

function renderCart() {
    if (!cartItems) return;

    const entries = getCartEntries();

    if (cartCount) {
        cartCount.textContent = getItemCount();
    }

    if (entries.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                Keranjang masih kosong.
                <br>
                Pilih perlengkapan dari katalog terlebih dahulu.
            </div>
        `;
    } else {
        cartItems.innerHTML = entries.map(({ product, quantity }) => `
            <article class="cart-item">
                <img
                    src="${escapeHTML(product.image || FALLBACK_IMAGE)}"
                    alt="${escapeHTML(product.name)}"
                    onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';"
                >

                <div class="cart-item-info">
                    <h4>${escapeHTML(product.name)}</h4>
                    <p class="cart-item-price">
                        ${rupiah(product.price)} / hari
                    </p>

                    <div class="cart-item-actions">
                        <button
                            type="button"
                            data-change="-1"
                            data-id="${escapeHTML(product.id)}"
                            aria-label="Kurangi jumlah"
                        >−</button>

                        <span>${quantity}</span>

                        <button
                            type="button"
                            data-change="1"
                            data-id="${escapeHTML(product.id)}"
                            aria-label="Tambah jumlah"
                            ${quantity >= Number(product.stock) ? "disabled" : ""}
                        >+</button>

                        <button
                            type="button"
                            class="remove-cart-btn"
                            data-remove="${escapeHTML(product.id)}"
                        >
                            Hapus
                        </button>
                    </div>
                </div>
            </article>
        `).join("");
    }

    const days = getRentalDays();
    const subtotal = getSubtotal();

    if (rentalDuration) {
        rentalDuration.textContent = days > 0 ? `${days} hari` : "-";
    }

    if (subtotalElement) {
        subtotalElement.textContent = rupiah(subtotal);
    }

    if (grandTotalElement) {
        grandTotalElement.textContent = rupiah(subtotal * days);
    }

    if (checkoutButton) {
        checkoutButton.disabled = entries.length === 0 || days < 1;
    }
}

cartItems?.addEventListener("click", (event) => {
    const changeButton = event.target.closest("[data-change]");
    const removeButton = event.target.closest("[data-remove]");

    if (changeButton) {
        changeQuantity(
            changeButton.dataset.id,
            Number(changeButton.dataset.change)
        );
    }

    if (removeButton) {
        removeFromCart(removeButton.dataset.remove);
    }
});

// =========================================================
// 10. TANGGAL PENYEWAAN
// =========================================================

function setupDates() {
    if (!startDateInput || !endDateInput) return;

    const today = new Date();
    const tomorrow = new Date(today);

    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayISO = dateToLocalISO(today);
    const tomorrowISO = dateToLocalISO(tomorrow);

    startDateInput.min = todayISO;
    endDateInput.min = tomorrowISO;

    if (!startDateInput.value) {
        startDateInput.value = todayISO;
    }

    if (!endDateInput.value || endDateInput.value <= startDateInput.value) {
        endDateInput.value = tomorrowISO;
    }
}

startDateInput?.addEventListener("change", () => {
    if (!startDateInput.value) return;

    const nextDay = new Date(`${startDateInput.value}T00:00:00`);
    nextDay.setDate(nextDay.getDate() + 1);

    const minimumEnd = dateToLocalISO(nextDay);

    endDateInput.min = minimumEnd;

    if (!endDateInput.value || endDateInput.value < minimumEnd) {
        endDateInput.value = minimumEnd;
    }

    renderCart();
});

endDateInput?.addEventListener("change", renderCart);

// =========================================================
// 11. BUKA KERANJANG
// =========================================================

cartFab?.addEventListener("click", () => {
    openModal(cartModal);
    renderCart();
});

// =========================================================
// 12. CHECKOUT WHATSAPP
// =========================================================

function generateOrderId() {
    const timestamp = Date.now().toString().slice(-7);
    const random = Math.floor(100 + Math.random() * 900);

    return `${timestamp}${random}`;
}

function checkout() {
    const entries = getCartEntries();

    if (entries.length === 0) {
        showToast("Keranjang masih kosong.");
        return;
    }

    const customerName = customerNameInput?.value.trim() || "";
    const customerNote = customerNoteInput?.value.trim() || "";

    if (!customerName) {
        customerNameInput?.focus();
        showToast("Masukkan nama penyewa terlebih dahulu.");
        return;
    }

    const start = startDateInput?.value;
    const end = endDateInput?.value;
    const days = getRentalDays();

    if (!start || !end || days < 1) {
        showToast("Pilih tanggal sewa yang valid.");
        return;
    }

    if (!/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
        showToast("Nomor WhatsApp belum dikonfigurasi.");
        return;
    }

    const subtotal = getSubtotal();
    const total = subtotal * days;
    const orderId = generateOrderId();

    const orderItems = entries.map(({ product, quantity }) => ({
        id: product.id,
        name: product.name,
        brand: product.brand || "",
        price: Number(product.price),
        quantity
    }));

    const newOrder = {
        orderId,
        customerName,
        startDate: start,
        endDate: end,
        days,
        items: orderItems,
        subtotal,
        total,
        note: customerNote,
        status: "Menunggu Konfirmasi",
        createdAt: new Date().toISOString()
    };

    const history = readStorage(STORAGE_KEYS.history, []);

    history.unshift(newOrder);

    if (!writeStorage(STORAGE_KEYS.history, history)) {
        showToast("Pesanan gagal disimpan. Coba lagi.");
        return;
    }

    const message = [
        "*PERMINTAAN SEWA LENSAKU*",
        "",
        `Nomor pesanan: #${orderId}`,
        `Nama penyewa: ${customerName}`,
        `Tanggal mulai: ${formatDate(start)}`,
        `Tanggal selesai: ${formatDate(end)}`,
        `Durasi: ${days} hari`,
        "",
        "*Daftar perlengkapan:*",
        ...orderItems.map((item) =>
            `- ${item.name} x${item.quantity}\n  ${rupiah(item.price)} x ${item.quantity} x ${days} hari`
        ),
        "",
        `Subtotal per hari: ${rupiah(subtotal)}`,
        `*Estimasi total: ${rupiah(total)}*`,
        "",
        `Catatan: ${customerNote || "-"}`,
        "",
        "Mohon konfirmasi ketersediaan barang dan ketentuan sewa. Terima kasih."
    ].join("\n");

    const whatsappURL =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    // Buka WhatsApp setelah riwayat berhasil disimpan.
    window.open(whatsappURL, "_blank", "noopener,noreferrer");

    state.cart = {};
    saveCart();

    if (customerNameInput) customerNameInput.value = "";
    if (customerNoteInput) customerNoteInput.value = "";

    setupDates();
    renderProducts();
    renderCart();
    closeModal(cartModal);

    showToast(`Pesanan #${orderId} berhasil disimpan.`);
}

checkoutButton?.addEventListener("click", checkout);

// =========================================================
// 13. RIWAYAT PENYEWAAN
// =========================================================

function getOrderHistory() {
    const history = readStorage(STORAGE_KEYS.history, []);
    return Array.isArray(history) ? history : [];
}

function renderHistory() {
    if (!historyItemsList) return;

    const history = getOrderHistory();

    if (history.length === 0) {
        historyItemsList.innerHTML = `
            <div class="empty-cart">
                Belum ada riwayat penyewaan di perangkat ini.
            </div>
        `;
        return;
    }

    historyItemsList.innerHTML = history.map((order) => {
        const items = Array.isArray(order.items) ? order.items : [];

        return `
            <article class="history-item">
                <div class="history-item-header">
                    <strong>Pesanan #${escapeHTML(order.orderId)}</strong>
                    <span>${escapeHTML(order.status || "Menunggu Konfirmasi")}</span>
                </div>

                <p>Nama: ${escapeHTML(order.customerName || "-")}</p>

                <p>
                    Periode:
                    ${escapeHTML(formatDate(order.startDate))}
                    -
                    ${escapeHTML(formatDate(order.endDate))}
                </p>

                <p>Durasi: ${Number(order.days) || 0} hari</p>

                <div class="history-product-list">
                    ${items.map((item) => `
                        <div>
                            ${escapeHTML(item.name)}
                            × ${Number(item.quantity) || 0}
                        </div>
                    `).join("")}
                </div>

                <div class="history-total">
                    <span>Estimasi total</span>
                    <strong>${rupiah(order.total)}</strong>
                </div>
            </article>
        `;
    }).join("");
}

historyNavBtn?.addEventListener("click", (event) => {
    event.preventDefault();

    renderHistory();
    openModal(historyModal);

    navLinks?.classList.remove("open");
});

// =========================================================
// 14. CEK PESANAN
// =========================================================

function openTracking() {
    openModal(trackingModal);

    if (trackingResult) {
        trackingResult.innerHTML = `
            <p>Masukkan nomor pesanan untuk melihat statusnya.</p>
        `;
    }

    navLinks?.classList.remove("open");
}


function trackOrder() {
    // Hilangkan tanda # dan spasi dari nomor pesanan.
    const code = trackingCodeInput?.value
        .trim()
        .replace(/^#/, "")
        .replace(/\s+/g, "")
        .toLowerCase();

    if (!code) {
        trackingCodeInput?.focus();
        showToast("Masukkan nomor pesanan terlebih dahulu.");
        return;
    }

    const order = getOrderHistory().find(
        (item) =>
            String(item.orderId)
                .trim()
                .replace(/^#/, "")
                .toLowerCase() === code
    );

    if (!trackingResult) return;

    if (!order) {
        trackingResult.innerHTML = `
            <div class="empty-state">
                Pesanan tidak ditemukan. Pastikan nomor pesanan benar
                dan gunakan perangkat serta browser yang sama
                saat melakukan pemesanan.
            </div>
        `;
        return;
    }

    trackingResult.innerHTML = `
        <div class="tracking-card">
            <h3>Pesanan #${escapeHTML(order.orderId)}</h3>

            <p>
                <strong>Status:</strong>
                ${escapeHTML(order.status || "Menunggu Konfirmasi")}
            </p>

            <p>
                <strong>Nama:</strong>
                ${escapeHTML(order.customerName || "-")}
            </p>

            <p>
                <strong>Periode:</strong>
                ${escapeHTML(formatDate(order.startDate))}
                -
                ${escapeHTML(formatDate(order.endDate))}
            </p>

            <p>
                <strong>Durasi:</strong>
                ${Number(order.days) || 0} hari
            </p>

            <p>
                <strong>Total:</strong>
                ${rupiah(order.total)}
            </p>
        </div>
    `;
}

trackingSearchBtn?.addEventListener("click", trackOrder);

trackingCodeInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        trackOrder();
    }
});

$("#trackingNavBtn")?.addEventListener("click", (event) => {
    event.preventDefault();
    openTracking();
});

// =========================================================
// 15. NAVIGASI MOBILE
// =========================================================

menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks?.classList.toggle("open");

    menuToggle.setAttribute(
        "aria-expanded",
        String(Boolean(isOpen))
    );
});

document.addEventListener("click", (event) => {
    if (!navLinks || !menuToggle) return;

    const clickedInsideNav = navLinks.contains(event.target);
    const clickedToggle = menuToggle.contains(event.target);

    if (
        navLinks.classList.contains("open") &&
        !clickedInsideNav &&
        !clickedToggle
    ) {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    }
});

navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle?.setAttribute("aria-expanded", "false");
    });
});

// =========================================================
// 16. KATEGORI FOOTER
// =========================================================

document.querySelectorAll("[data-footer-category]").forEach((link) => {
    link.addEventListener("click", () => {
        const category = link.dataset.footerCategory;

        state.category = category;

        document.querySelectorAll(".filter-btn").forEach((button) => {
            button.classList.toggle(
                "active",
                button.dataset.category === category
            );
        });

        renderProducts();

        $("#catalog")?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
});

// =========================================================
// 17. KONTAK WHATSAPP
// =========================================================

$("#contactLink")?.addEventListener("click", (event) => {
    event.preventDefault();

    window.open(
        `https://wa.me/${WHATSAPP_NUMBER}`,
        "_blank",
        "noopener,noreferrer"
    );
});

// =========================================================
// 18. TAHUN FOOTER
// =========================================================

const currentYear = $("#currentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

// =========================================================
// 19. SINKRONISASI DATA ANTAR TAB
// =========================================================

window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEYS.products) {
        products = loadProducts();
        renderProducts();
        renderCart();
    }

    if (event.key === STORAGE_KEYS.history) {
        renderHistory();
    }

    if (event.key === STORAGE_KEYS.cart) {
        state.cart = readStorage(STORAGE_KEYS.cart, {});
        renderCart();
    }
});

// =========================================================
// 20. INISIALISASI
// =========================================================

function initializeLensaku() {
    setupDates();

    renderProducts();
    renderCart();

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    console.log("Lensaku berhasil dijalankan.");
}

initializeLensaku();

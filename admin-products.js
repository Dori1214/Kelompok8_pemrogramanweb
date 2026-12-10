
"use strict";

// ========================================
// AUTENTIKASI ADMIN
// ========================================

if (sessionStorage.getItem("lensaku_logged") !== "yes") {
    window.location.href = "admin.html";
}

// ========================================
// ELEMENT
// ========================================

const toastElement = document.getElementById("toast");
const productModal = document.getElementById("productModal");
const productForm = document.getElementById("productForm");

const imageFileInput = document.getElementById("prodImageFile");
const imageValueInput = document.getElementById("prodImage");
const imagePreview = document.getElementById("prodImagePreview");

// ========================================
// NOTIFIKASI
// ========================================

function showToast(message) {
    if (!toastElement) return;

    toastElement.textContent = message;
    toastElement.classList.add("show");

    setTimeout(() => {
        toastElement.classList.remove("show");
    }, 2600);
}

// ========================================
// FORMAT RUPIAH
// ========================================

function rupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);
}

// ========================================
// LOCAL STORAGE
// ========================================

function getProductsFromStorage() {
    try {
        const products = JSON.parse(
            localStorage.getItem("lensaku_products")
        );

        return Array.isArray(products) ? products : [];
    } catch (error) {
        console.error("Gagal membaca produk:", error);
        return [];
    }
}

function saveProductsToStorage(products) {
    try {
        localStorage.setItem(
            "lensaku_products",
            JSON.stringify(products)
        );

        return true;
    } catch (error) {
        console.error("Gagal menyimpan produk:", error);

        if (error.name === "QuotaExceededError") {
            showToast("Penyimpanan browser penuh. Gunakan gambar lebih kecil.");
        } else {
            showToast("Gagal menyimpan produk.");
        }

        return false;
    }
}

// ========================================
// KEAMANAN OUTPUT HTML
// ========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// ========================================
// PRATINJAU GAMBAR
// ========================================

function showImagePreview(image) {
    if (!imagePreview) return;

    if (!image) {
        imagePreview.removeAttribute("src");
        imagePreview.style.display = "none";
        return;
    }

    imagePreview.src = image;
    imagePreview.style.display = "block";
}

imageFileInput?.addEventListener("change", () => {
    const file = imageFileInput.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showToast("File yang dipilih harus berupa gambar.");
        imageFileInput.value = "";
        return;
    }

    if (file.size > 8 * 1024 * 1024) {
        showToast("Ukuran gambar maksimal 8 MB.");
        imageFileInput.value = "";
        return;
    }

    const temporaryURL = URL.createObjectURL(file);

    showImagePreview(temporaryURL);
});

// ========================================
// KOMPRESI GAMBAR
// ========================================

function compressImage(file) {
    return new Promise((resolve, reject) => {
        const temporaryURL = URL.createObjectURL(file);
        const image = new Image();

        image.onload = () => {
            URL.revokeObjectURL(temporaryURL);

            const maxDimension = 1400;

            let width = image.naturalWidth;
            let height = image.naturalHeight;

            if (!width || !height) {
                reject(new Error("Gambar tidak valid."));
                return;
            }

            const scale = Math.min(
                1,
                maxDimension / Math.max(width, height)
            );

            width = Math.round(width * scale);
            height = Math.round(height * scale);

            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;

            const context = canvas.getContext("2d");

            if (!context) {
                reject(new Error("Browser tidak mendukung pemrosesan gambar."));
                return;
            }

            context.drawImage(image, 0, 0, width, height);

            const formats = [
                { type: "image/webp", quality: 0.82 },
                { type: "image/webp", quality: 0.72 },
                { type: "image/jpeg", quality: 0.72 },
                { type: "image/jpeg", quality: 0.62 }
            ];

            function tryCompress(index) {
                if (index >= formats.length) {
                    reject(new Error("Ukuran gambar masih terlalu besar."));
                    return;
                }

                const format = formats[index];

                canvas.toBlob(blob => {
                    if (!blob) {
                        tryCompress(index + 1);
                        return;
                    }

                    if (blob.size > 1.5 * 1024 * 1024) {
                        tryCompress(index + 1);
                        return;
                    }

                    const reader = new FileReader();

                    reader.onload = () => {
                        resolve(reader.result);
                    };

                    reader.onerror = () => {
                        reject(new Error("Gagal membaca gambar."));
                    };

                    reader.readAsDataURL(blob);
                }, format.type, format.quality);
            }

            tryCompress(0);
        };

        image.onerror = () => {
            URL.revokeObjectURL(temporaryURL);
            reject(new Error("Gambar tidak dapat dibuka."));
        };

        image.src = temporaryURL;
    });
}

// ========================================
// RENDER DAFTAR PRODUK
// ========================================

function loadAdminProducts() {
    const products = getProductsFromStorage();
    const container = document.getElementById("adminProductList");

    if (!container) return;

    const searchVal = document
        .getElementById("searchAdminProd")
        ?.value.trim().toLowerCase() || "";

    const catVal = document
        .getElementById("filterAdminCategory")
        ?.value || "all";

    const filteredProducts = products.filter(product => {
        const matchesSearch =
            (product.name || "").toLowerCase().includes(searchVal) ||
            (product.brand || "").toLowerCase().includes(searchVal);

        const matchesCategory =
            catVal === "all" || product.category === catVal;

        return matchesSearch && matchesCategory;
    });

    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <div style="text-align:center;padding:30px;color:var(--muted);font-size:12px;">
                Produk tidak ditemukan.
            </div>
        `;
        return;
    }

    container.innerHTML = filteredProducts.map(product => {
        const id = Number(product.id);

        return `
            <div style="
                padding:16px;
                border:1px solid var(--border);
                border-radius:12px;
                background:var(--surface-2);
                display:flex;
                align-items:center;
                justify-content:space-between;
                gap:15px;
                flex-wrap:wrap;
            ">
                <div style="display:flex;align-items:center;gap:15px;">
                    <img
                        src="${escapeHTML(product.image || "")}"
                        alt="${escapeHTML(product.name)}"
                        onerror="this.style.visibility='hidden'"
                        style="
                            width:50px;
                            height:50px;
                            object-fit:cover;
                            border-radius:8px;
                        "
                    >

                    <div>
                        <strong style="
                            font-size:14px;
                            color:var(--text);
                            display:block;
                            margin-bottom:2px;
                        ">
                            ${escapeHTML(product.name)}
                        </strong>

                        <span style="font-size:11px;color:var(--muted);">
                            Kategori: ${escapeHTML(product.category)}
                            • Stok:
                            <strong style="color:var(--orange);">
                                ${escapeHTML(product.stock)} unit
                            </strong>
                        </span>
                    </div>
                </div>

                <div style="display:flex;align-items:center;gap:20px;">
                    <div style="text-align:right;">
                        <span style="
                            font-size:12px;
                            font-weight:bold;
                            color:var(--orange);
                            display:block;
                        ">
                            ${rupiah(product.price)} / hari
                        </span>
                    </div>

                    <div style="display:flex;gap:8px;">
                        <button
                            class="btn btn-outline"
                            onclick="openEditProduct(${id})"
                            style="font-size:11px;padding:6px 12px;"
                        >
                            Edit
                        </button>

                        <button
                            class="btn btn-outline"
                            onclick="deleteProduct(${id})"
                            style="
                                font-size:11px;
                                padding:6px 12px;
                                color:#ff7777;
                                border-color:rgba(255,119,119,0.3);
                            "
                        >
                            Hapus
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

// ========================================
// RESET FORM
// ========================================

function resetImageField() {
    if (imageFileInput) imageFileInput.value = "";
    if (imageValueInput) imageValueInput.value = "";

    showImagePreview("");
}

function openAddProductModal() {
    if (!productForm || !productModal) return;

    document.getElementById("modalTitle").textContent =
        "Tambah Produk Baru";

    document.getElementById("editProductId").value = "";

    productForm.reset();
    resetImageField();

    productModal.style.display = "flex";
}

// ========================================
// TOMBOL TAMBAH PRODUK
// ========================================

document
    .getElementById("addNewProductBtn")
    ?.addEventListener("click", openAddProductModal);

// ========================================
// TOMBOL BATAL
// ========================================

document
    .getElementById("cancelModalBtn")
    ?.addEventListener("click", () => {
        productModal.style.display = "none";
    });

// ========================================
// EDIT PRODUK
// ========================================

window.openEditProduct = function(id) {
    const products = getProductsFromStorage();

    const product = products.find(
        item => Number(item.id) === Number(id)
    );

    if (!product) {
        showToast("Produk tidak ditemukan.");
        return;
    }

    document.getElementById("modalTitle").textContent =
        "Edit Produk";

    document.getElementById("editProductId").value = product.id;
    document.getElementById("prodName").value = product.name || "";
    document.getElementById("prodBrand").value = product.brand || "";
    document.getElementById("prodCategory").value = product.category || "";
    document.getElementById("prodPrice").value = product.price ?? 0;
    document.getElementById("prodStock").value = product.stock ?? 0;
    document.getElementById("prodDesc").value =
        product.description || "";

    // Simpan gambar lama.
    // Jika admin tidak memilih gambar baru, gambar ini tetap digunakan.
    imageValueInput.value = product.image || "";

    if (imageFileInput) imageFileInput.value = "";

    showImagePreview(product.image || "");

    productModal.style.display = "flex";
};

// ========================================
// SIMPAN PRODUK
// ========================================

productForm?.addEventListener("submit", async event => {
    event.preventDefault();

    const submitButton = productForm.querySelector(
        'button[type="submit"]'
    );

    if (submitButton?.disabled) return;

    const editId = document.getElementById("editProductId").value;

    let products = getProductsFromStorage();

    const name = document.getElementById("prodName").value.trim();
    const brand = document.getElementById("prodBrand").value.trim();
    const category = document.getElementById("prodCategory").value.trim();
    const price = Number(document.getElementById("prodPrice").value);
    const stock = Number(document.getElementById("prodStock").value);
    const description = document.getElementById("prodDesc").value.trim();

    const selectedFile = imageFileInput?.files?.[0];

    const existingProduct = editId
        ? products.find(product => Number(product.id) === Number(editId))
        : null;

    if (editId && !existingProduct) {
        showToast("Produk yang ingin diedit tidak ditemukan.");
        return;
    }

    let image = imageValueInput?.value || "";

    if (!editId && !selectedFile) {
        showToast("Silakan pilih gambar produk terlebih dahulu.");
        return;
    }

    if (selectedFile) {
        if (!selectedFile.type.startsWith("image/")) {
            showToast("File yang dipilih bukan gambar.");
            return;
        }

        if (selectedFile.size > 8 * 1024 * 1024) {
            showToast("Ukuran gambar maksimal 8 MB.");
            return;
        }
    }

    if (!name || !brand || !category) {
        showToast("Lengkapi semua informasi produk.");
        return;
    }

    if (!Number.isFinite(price) || price < 0 ||
        !Number.isInteger(stock) || stock < 0) {
        showToast("Harga atau stok tidak valid.");
        return;
    }

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Menyimpan...";
    }

    try {
        // Kompres dan ubah gambar menjadi data URL.
        if (selectedFile) {
            image = await compressImage(selectedFile);
        }

        if (!image) {
            showToast("Gambar produk belum tersedia.");
            return;
        }

        const defaultSpecs = [
            `Kondisi fisik: Mulus 98% (Siap pakai)`,
            `Kelengkapan: Unit ${name}, Aksesoris Standar`,
            `Garansi fungsi 1x24 jam setelah barang diterima`
        ];

        if (editId) {
            products = products.map(product => {
                if (Number(product.id) !== Number(editId)) {
                    return product;
                }

                return {
                    ...product,
                    name,
                    brand,
                    category,
                    price,
                    stock,
                    image,
                    description,
                    specs: product.specs || defaultSpecs
                };
            });
        } else {
            const newId = products.length > 0
                ? Math.max(...products.map(product => Number(product.id) || 0)) + 1
                : 1;

            products.push({
                id: newId,
                name,
                brand,
                category,
                price,
                stock,
                image,
                description,
                specs: defaultSpecs
            });
        }

        const saved = saveProductsToStorage(products);

        if (!saved) return;

        productModal.style.display = "none";
        productForm.reset();
        resetImageField();

        loadAdminProducts();

        showToast(
            editId
                ? "Produk berhasil diperbarui!"
                : "Produk baru berhasil ditambahkan!"
        );

    } catch (error) {
        console.error("Gagal memproses gambar:", error);
        showToast(error.message || "Gagal memproses gambar.");
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Simpan Produk";
        }
    }
});

// ========================================
// HAPUS PRODUK
// ========================================

window.deleteProduct = function(id) {
    if (!confirm("Yakin ingin menghapus produk ini dari etalase?")) {
        return;
    }

    let products = getProductsFromStorage();

    products = products.filter(
        product => Number(product.id) !== Number(id)
    );

    if (!saveProductsToStorage(products)) return;

    showToast("Produk berhasil dihapus.");
    loadAdminProducts();
};

// ========================================
// INISIALISASI
// ========================================

document.addEventListener("DOMContentLoaded", () => {
    loadAdminProducts();

    document
        .getElementById("searchAdminProd")
        ?.addEventListener("input", loadAdminProducts);

    document
        .getElementById("filterAdminCategory")
        ?.addEventListener("change", loadAdminProducts);

    document
        .getElementById("logoutBtn")
        ?.addEventListener("click", () => {
            sessionStorage.removeItem("lensaku_logged");
            window.location.href = "admin.html";
        });
});

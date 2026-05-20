var menuItems = [
    { id: 1, name: "Hellfire Al Pastor Tacos", price: 16.00, category: "tacos", image: "assets/al_pastor_tacos.png" },
    { id: 2, name: "Smoked Brisket Quesabirria", price: 19.00, category: "tacos", image: "assets/smoked_brisket_quesabirria.png" },
    { id: 3, name: "Charred Poblano & Diablo Shrimp Fajitas", price: 24.00, category: "mains", image: "assets/shrimp_fajitas.png" },
    { id: 4, name: "Trident’s Signature Scorched Elote", price: 9.00, category: "sides", image: "assets/scorched_elote.png" },
    { id: 5, name: "Chipotle Mezcal Ribeye", price: 42.00, category: "mains", image: "assets/chipotle_ribeye.png" },
    { id: 6, name: "Volcanic Molcajete Salsa", price: 11.00, category: "sides", image: "assets/molcajete_salsa.png" },
    { id: 7, name: "Smoked Mango Habanero Ceviche", price: 18.00, category: "sides", image: "assets/mango_habanero_ceviche.png" },
    { id: 8, name: "Sizzling Chorizo Mac & Queso", price: 15.00, category: "mains", image: "assets/chorizo_mac_queso.png" },
    { id: 9, name: "Pitchfork Churros", price: 10.00, category: "desserts", image: "assets/pitchfork_churros.png" },
    { id: 10, name: "Smoked Jalapeño Margarita", price: 14.00, category: "drinks", image: "assets/jalapeno_margarita.png" }
];

var currentOrder = [];
var TAX_RATE = 0.12;
var DISCOUNT_RATE = 0.20;

// DOM Elements
var menuGrid = document.getElementById('menu-grid');
var orderList = document.getElementById('order-list');
var orderEmptyState = document.getElementById('order-empty-state');
var subtotalDisplay = document.getElementById('subtotal-display');
var taxDisplay = document.getElementById('tax-display');
var totalDisplay = document.getElementById('total-display');
var discountRow = document.getElementById('discount-row');
var discountDisplay = document.getElementById('discount-display');
var seniorDiscountToggle = document.getElementById('senior-discount-toggle');
var btnPay = document.getElementById('btn-pay');
var btnPrintReceipt = document.getElementById('btn-print-receipt');
var clearOrderBtn = document.getElementById('clear-order-btn');

var cashTenderedInput = document.getElementById('cash-tendered');
var changeDisplay = document.getElementById('change-display');
var changeRow = document.getElementById('change-row');

var searchInput = document.getElementById('menu-search');
var searchClearBtn = document.getElementById('search-clear');
var catTabs = document.querySelectorAll('.cat-tab');

// Modals
var receiptModal = document.getElementById('receipt-modal');
var successModal = document.getElementById('success-modal');
var btnReceiptClose = document.getElementById('btn-receipt-close');
var btnReceiptActualPrint = document.getElementById('btn-receipt-actual-print');
var btnNewOrder = document.getElementById('btn-new-order');

var currentActiveCategory = 'all';

// Initialize
function init() {
    updateDateTime();
    setInterval(updateDateTime, 1000);
    renderMenu(menuItems);
    setupEventListeners();
    updateOrderSummary();
}

function updateDateTime() {
    var now = new Date();
    document.getElementById('topbar-datetime').textContent = now.toLocaleString();
}

function renderMenu(items) {
    menuGrid.innerHTML = '';
    for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var card = document.createElement('div');
        card.className = 'menu-card';
        card.innerHTML =
            '<img src="' + item.image + '" alt="' + item.name + '" class="menu-card-img" onerror="this.src=\'https://via.placeholder.com/200x140?text=Image\'">' +
            '<div class="menu-card-content">' +
            '<h3 class="menu-card-title">' + item.name + '</h3>' +
            '<div class="menu-card-price">₱' + item.price.toFixed(2) + '</div>' +
            '<div class="menu-card-controls">' +
            '<div class="qty-input-wrapper">' +
            '<input type="number" id="qty-' + item.id + '" class="qty-input" value="1" min="1" step="1">' +
            '</div>' +
            '<button class="btn-add-order" onclick="addToOrder(' + item.id + ')">Add to order</button>' +
            '</div>' +
            '</div>';
        menuGrid.appendChild(card);
    }
}

function setupEventListeners() {
    // Category Tabs
    for (var i = 0; i < catTabs.length; i++) {
        catTabs[i].addEventListener('click', function (e) {
            for (var j = 0; j < catTabs.length; j++) {
                catTabs[j].classList.remove('active');
            }
            e.target.classList.add('active');
            currentActiveCategory = e.target.getAttribute('data-cat');
            filterMenu();
        });
    }

    // Search
    searchInput.addEventListener('input', function () {
        searchClearBtn.style.display = searchInput.value.length > 0 ? 'block' : 'none';
        filterMenu();
    });

    searchClearBtn.addEventListener('click', function () {
        searchInput.value = '';
        searchClearBtn.style.display = 'none';
        filterMenu();
    });

    // Order Actions
    clearOrderBtn.addEventListener('click', function () {
        if (currentOrder.length > 0 && confirm('Clear the entire order?')) {
            currentOrder = [];
            renderOrder();
        }
    });

    seniorDiscountToggle.addEventListener('change', updateOrderSummary);

    // Payment Methods
    var payMethodBtns = document.querySelectorAll('.pay-method-btn');
    for (var k = 0; k < payMethodBtns.length; k++) {
        payMethodBtns[k].addEventListener('click', function (e) {
            for (var l = 0; l < payMethodBtns.length; l++) {
                payMethodBtns[l].classList.remove('active');
            }

            var target = e.target;
            while (target && !target.classList.contains('pay-method-btn')) {
                target = target.parentNode;
            }

            if (target) {
                target.classList.add('active');
                if (target.getAttribute('data-method') === 'cash') {
                    cashTenderedInput.style.display = 'block';
                    changeRow.style.display = 'flex';
                } else {
                    cashTenderedInput.style.display = 'none';
                    changeRow.style.display = 'none';
                }
                calculateChange();
            }
        });
    }

    cashTenderedInput.addEventListener('input', calculateChange);

    btnPay.addEventListener('click', handlePayment);

    btnPrintReceipt.addEventListener('click', function () {
        openReceiptModal(false);
    });

    btnReceiptClose.addEventListener('click', function () {
        receiptModal.classList.remove('show');
    });

    btnReceiptActualPrint.addEventListener('click', function () {
        window.print();
    });

    btnNewOrder.addEventListener('click', function () {
        successModal.classList.remove('show');
        currentOrder = [];
        cashTenderedInput.value = '';
        renderOrder();
    });
}

function filterMenu() {
    var query = searchInput.value.toLowerCase();
    var filtered = [];
    for (var i = 0; i < menuItems.length; i++) {
        var item = menuItems[i];
        var matchCat = currentActiveCategory === 'all' || item.category === currentActiveCategory;
        var matchSearch = item.name.toLowerCase().indexOf(query) !== -1;
        if (matchCat && matchSearch) {
            filtered.push(item);
        }
    }
    renderMenu(filtered);
}

function findItemById(list, id) {
    for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
            return list[i];
        }
    }
    return null;
}

window.addToOrder = function (itemId) {
    var item = findItemById(menuItems, itemId);
    var qtyInput = document.getElementById('qty-' + itemId);
    var qty = parseInt(qtyInput.value, 10) || 1;

    if (qty <= 0) return;

    var existing = findItemById(currentOrder, itemId);
    if (existing) {
        existing.qty += qty;
    } else {
        currentOrder.push({
            id: item.id,
            name: item.name,
            price: item.price,
            category: item.category,
            image: item.image,
            qty: qty
        });
    }

    // Reset qty input
    qtyInput.value = 1;

    renderOrder();
};

window.removeFromOrder = function (itemId) {
    var newOrder = [];
    for (var i = 0; i < currentOrder.length; i++) {
        if (currentOrder[i].id !== itemId) {
            newOrder.push(currentOrder[i]);
        }
    }
    currentOrder = newOrder;
    renderOrder();
};

function renderOrder() {
    orderList.innerHTML = '';

    if (currentOrder.length === 0) {
        orderEmptyState.style.display = 'block';
        orderList.style.display = 'none';
    } else {
        orderEmptyState.style.display = 'none';
        orderList.style.display = 'flex';

        for (var i = 0; i < currentOrder.length; i++) {
            var item = currentOrder[i];
            var li = document.createElement('li');
            li.className = 'order-item';
            li.innerHTML =
                '<div class="order-item-info">' +
                '<div class="order-item-title">' + item.name + '</div>' +
                '<div class="order-item-qty">Qty: ' + item.qty + '</div>' +
                '</div>' +
                '<div class="order-item-right">' +
                '<div class="order-item-price">₱' + (item.price * item.qty).toFixed(2) + '</div>' +
                '<button class="remove-item-btn" onclick="removeFromOrder(' + item.id + ')">' +
                '<i class="fa-solid fa-trash"></i> Remove' +
                '</button>' +
                '</div>';
            orderList.appendChild(li);
        }
    }

    updateOrderSummary();
}

function calculateSubtotal() {
    var subtotal = 0;
    for (var i = 0; i < currentOrder.length; i++) {
        subtotal += (currentOrder[i].price * currentOrder[i].qty);
    }
    return subtotal;
}

function updateOrderSummary() {
    var subtotal = calculateSubtotal();
    var isDiscountApplied = seniorDiscountToggle.checked;

    var discount = 0;
    var tax = 0;
    var total = 0;

    if (isDiscountApplied) {
        discount = subtotal * DISCOUNT_RATE;
        tax = 0; // VAT Exempt
        total = subtotal - discount;
        discountRow.style.display = 'flex';
    } else {
        tax = subtotal * TAX_RATE;
        total = subtotal + tax;
        discountRow.style.display = 'none';
    }

    subtotalDisplay.textContent = '₱' + subtotal.toFixed(2);
    discountDisplay.textContent = '-₱' + discount.toFixed(2);
    taxDisplay.textContent = '₱' + tax.toFixed(2);
    totalDisplay.textContent = '₱' + total.toFixed(2);

    var hasItems = currentOrder.length > 0;
    btnPay.disabled = !hasItems;
    btnPrintReceipt.disabled = !hasItems;

    calculateChange();
}

function calculateChange() {
    var subtotal = calculateSubtotal();
    var isDiscountApplied = seniorDiscountToggle.checked;
    var total = isDiscountApplied ? (subtotal - (subtotal * DISCOUNT_RATE)) : (subtotal + (subtotal * TAX_RATE));

    var activeMethodBtn = document.querySelector('.pay-method-btn.active');
    var activeMethod = activeMethodBtn ? activeMethodBtn.getAttribute('data-method') : 'cash';

    if (activeMethod === 'cash') {
        var tendered = parseFloat(cashTenderedInput.value) || 0;
        var change = tendered - total;

        if (change >= 0 && currentOrder.length > 0 && tendered >= total) {
            changeDisplay.textContent = '₱' + change.toFixed(2);
            changeDisplay.style.color = 'var(--success-green)';
            btnPay.disabled = false;
        } else {
            changeDisplay.textContent = '₱0.00';
            changeDisplay.style.color = 'var(--text-muted)';
            if (activeMethod === 'cash' && currentOrder.length > 0) {
                btnPay.disabled = true; // Not enough cash
            }
        }
    } else {
        btnPay.disabled = currentOrder.length === 0;
    }
}

function handlePayment() {
    openReceiptModal(true);
}

function openReceiptModal(isPaymentComplete) {
    var subtotal = calculateSubtotal();
    var isDiscountApplied = seniorDiscountToggle.checked;

    var discount = isDiscountApplied ? (subtotal * DISCOUNT_RATE) : 0;
    var tax = isDiscountApplied ? 0 : (subtotal * TAX_RATE);
    var total = isDiscountApplied ? (subtotal - discount) : (subtotal + tax);

    document.getElementById('receipt-order-no').textContent = Math.floor(Math.random() * 90000) + 10000;
    document.getElementById('receipt-date').textContent = new Date().toLocaleDateString();

    var activeMethodBtn = document.querySelector('.pay-method-btn.active');
    var activeMethod = activeMethodBtn ? activeMethodBtn.getAttribute('data-method') : 'cash';
    document.getElementById('receipt-payment').textContent = activeMethod.toUpperCase();

    var tbody = document.getElementById('receipt-items-body');
    tbody.innerHTML = '';

    for (var i = 0; i < currentOrder.length; i++) {
        var item = currentOrder[i];
        var tr = document.createElement('tr');
        tr.innerHTML =
            '<td>' + item.name + '</td>' +
            '<td>' + item.qty + '</td>' +
            '<td>₱' + item.price.toFixed(2) + '</td>' +
            '<td>₱' + (item.price * item.qty).toFixed(2) + '</td>';
        tbody.appendChild(tr);
    }

    document.getElementById('receipt-subtotal').textContent = '₱' + subtotal.toFixed(2);

    var receiptDiscountRow = document.getElementById('receipt-discount-row');
    if (isDiscountApplied) {
        document.getElementById('receipt-discount').textContent = '-₱' + discount.toFixed(2);
        receiptDiscountRow.style.display = 'flex';
        document.getElementById('receipt-tax').textContent = '₱0.00 (Exempt)';
    } else {
        receiptDiscountRow.style.display = 'none';
        document.getElementById('receipt-tax').textContent = '₱' + tax.toFixed(2);
    }

    document.getElementById('receipt-total').textContent = '₱' + total.toFixed(2);

    var cashRow = document.getElementById('receipt-cash-row');
    var changeRowModal = document.getElementById('receipt-change-row');

    if (activeMethod === 'cash' && isPaymentComplete) {
        var tendered = parseFloat(cashTenderedInput.value) || 0;
        var change = tendered - total;
        document.getElementById('receipt-cash').textContent = '₱' + tendered.toFixed(2);
        document.getElementById('receipt-change').textContent = '₱' + change.toFixed(2);
        cashRow.style.display = 'flex';
        changeRowModal.style.display = 'flex';
    } else {
        cashRow.style.display = 'none';
        changeRowModal.style.display = 'none';
    }

    if (isPaymentComplete) {
        document.getElementById('btn-receipt-close').onclick = function () {
            receiptModal.classList.remove('show');
            successModal.classList.add('show');
        };
    } else {
        document.getElementById('btn-receipt-close').onclick = function () {
            receiptModal.classList.remove('show');
        };
    }

    receiptModal.classList.add('show');
}

// Start
document.addEventListener('DOMContentLoaded', init);

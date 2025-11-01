const products = [
    { 
        id: 1, 
        name: 'Elegant Dress', 
        price: 99.99, 
        image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
        category: 'fashion',
        description: 'Beautiful elegant dress for special occasions'
    },
    { 
        id: 2, 
        name: 'Stylish Watch', 
        price: 149.99, 
        image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
        category: 'accessories',
        description: 'Luxury watch with premium features'
    },
    { 
        id: 3, 
        name: 'Designer Bag', 
        price: 199.99, 
        image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
        category: 'fashion',
        description: 'Exclusive designer handbag'
    },
    { 
        id: 4, 
        name: 'Luxury Shoes', 
        price: 249.99, 
        image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
        category: 'fashion',
        description: 'Premium luxury shoes for the discerning'
    },
    { 
        id: 5, 
        name: 'Premium Phone', 
        price: 799.99, 
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
        category: 'electronics',
        description: 'Latest smartphone with advanced features'
    },
    { 
        id: 6, 
        name: 'Gaming Laptop', 
        price: 1299.99, 
        image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80',
        category: 'electronics',
        description: 'High-performance gaming laptop'
    },
];

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentFilter = 'all';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    displayProducts();
    updateCartCount();
    setupEventListeners();
});

function setupEventListeners() {
    // Search functionality
    document.getElementById('search-input').addEventListener('input', function(e) {
        filterProducts(e.target.value);
    });

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            filterProducts(document.getElementById('search-input').value);
        });
    });

    // Form submission
    document.getElementById('checkout-form').addEventListener('submit', function(e) {
        e.preventDefault();
        processOrder();
    });
}

function displayProducts() {
    const productsContainer = document.getElementById('products-container');
    productsContainer.innerHTML = '';

    products.forEach(product => {
        const productDiv = document.createElement('div');
        productDiv.className = `product ${product.category}`;
        productDiv.innerHTML = `
            <div class="product-category">${product.category}</div>
            <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x200?text=Product+Image'">
            <h3>${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <p class="product-price">$${product.price.toFixed(2)}</p>
            <div class="quantity">
                <button onclick="changeQuantity(${product.id}, -1)">-</button>
                <input type="number" id="qty-${product.id}" value="1" min="1">
                <button onclick="changeQuantity(${product.id}, 1)">+</button>
            </div>
            <button class="add-to-cart" onclick="addToCart(${product.id})">
                <i class="fas fa-shopping-cart"></i> Add to Cart
            </button>
        `;
        productsContainer.appendChild(productDiv);
    });
}

function filterProducts(searchTerm) {
    const products = document.querySelectorAll('.product');
    const searchLower = searchTerm.toLowerCase();

    products.forEach(product => {
        const productName = product.querySelector('h3').textContent.toLowerCase();
        const productCategory = product.classList[1];
        const matchesSearch = productName.includes(searchLower);
        const matchesFilter = currentFilter === 'all' || productCategory === currentFilter;
        
        product.style.display = matchesSearch && matchesFilter ? 'block' : 'none';
    });
}

function changeQuantity(id, delta) {
    const qtyInput = document.getElementById(`qty-${id}`);
    let qty = parseInt(qtyInput.value) + delta;
    if (qty < 1) qty = 1;
    qtyInput.value = qty;
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const qty = parseInt(document.getElementById(`qty-${id}`).value);
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity += qty;
    } else {
        cart.push({ 
            ...product, 
            quantity: qty,
            cartId: Date.now() // Unique ID for cart items
        });
    }
    
    updateCartCount();
    saveCartToStorage();
    showNotification(`${product.name} added to cart!`);
    
    // Reset quantity
    document.getElementById(`qty-${id}`).value = 1;
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--primary-gold);
        color: var(--dark-bg);
        padding: 1rem 2rem;
        border-radius: 5px;
        z-index: 3000;
        font-weight: bold;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Update checkout button state
    const checkoutBtn = document.querySelector('.checkout-btn');
    checkoutBtn.disabled = totalItems === 0;
}

function toggleCart() {
    const modal = document.getElementById('cart-modal');
    modal.style.display = modal.style.display === 'flex' ? 'none' : 'flex';
    if (modal.style.display === 'flex') {
        displayCartItems();
    }
}

function displayCartItems() {
    const cartItems = document.getElementById('cart-items');
    const cartEmpty = document.getElementById('cart-empty');
    
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartEmpty.style.display = 'block';
        cartItems.style.display = 'none';
    } else {
        cartEmpty.style.display = 'none';
        cartItems.style.display = 'block';
        
        cart.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'cart-item';
            itemDiv.innerHTML = `
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)} each</div>
                    <div class="cart-item-quantity">
                        <button onclick="updateCartItemQuantity(${item.cartId}, -1)">-</button>
                        <span>Qty: ${item.quantity}</span>
                        <button onclick="updateCartItemQuantity(${item.cartId}, 1)">+</button>
                    </div>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.cartId})">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            cartItems.appendChild(itemDiv);
        });
    }
    
    updateCartTotal();
}

function updateCartItemQuantity(cartId, delta) {
    const item = cart.find(item => item.cartId === cartId);
    if (item) {
        item.quantity += delta;
        if (item.quantity < 1) {
            removeFromCart(cartId);
        } else {
            updateCartCount();
            displayCartItems();
            saveCartToStorage();
        }
    }
}

function removeFromCart(cartId) {
    cart = cart.filter(item => item.cartId !== cartId);
    updateCartCount();
    displayCartItems();
    saveCartToStorage();
}

function updateCartTotal() {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    document.getElementById('cart-total').textContent = total.toFixed(2);
}

function checkout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!');
        return;
    }
    
    document.getElementById('cart-modal').style.display = 'none';
    document.getElementById('checkout-modal').style.display = 'flex';
    displayOrderSummary();
}

function displayOrderSummary() {
    const orderItems = document.getElementById('order-items');
    const orderTotal = document.getElementById('order-total');
    
    orderItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const itemDiv = document.createElement('div');
        itemDiv.className = 'order-item';
        itemDiv.innerHTML = `
            <span>${item.name} x${item.quantity}</span>
            <span>$${itemTotal.toFixed(2)}</span>
        `;
        orderItems.appendChild(itemDiv);
    });
    
    orderTotal.textContent = total.toFixed(2);
}

function closeCheckout() {
    document.getElementById('checkout-modal').style.display = 'none';
}

function processOrder() {
    const form = document.getElementById('checkout-form');
    const formData = new FormData(form);
    
    // Simulate order processing
    const orderId = 'RS' + Date.now();
    
    // Show success modal
    document.getElementById('checkout-modal').style.display = 'none';
    document.getElementById('order-id').textContent = orderId;
    document.getElementById('success-modal').style.display = 'flex';
    
    // Clear cart
    cart = [];
    updateCartCount();
    saveCartToStorage();
    
    // Reset form
    form.reset();
}

function closeSuccess() {
    document.getElementById('success-modal').style.display = 'none';
}

function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function scrollToProducts() {
    document.getElementById('products').scrollIntoView({ 
        behavior: 'smooth' 
    });
}

// Add CSS for slideIn animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);
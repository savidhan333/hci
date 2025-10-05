// DOM Elements
const cartIcon = document.querySelector('.cart-icon a');
const cartSidebar = document.querySelector('.cart-sidebar');
const closeCartBtn = document.querySelector('.close-cart');
const overlay = document.querySelector('.overlay');
const productGrid = document.querySelector('.product-grid');
const filterBtns = document.querySelectorAll('.filter-btn');
const cartItemsContainer = document.querySelector('.cart-items');
const cartCount = document.getElementById('cart-count');
const totalAmount = document.getElementById('total-amount');
const checkoutBtn = document.querySelector('.checkout-btn');
const orderBtn = document.querySelector('.order-btn');
const emptyCartMessage = document.querySelector('.empty-cart');

// Cart array to store items
let cart = [];

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadCart();
    setupProductFilters();
    addToCartListeners();
});

function setupEventListeners() {
    // Cart toggle
    cartIcon.addEventListener('click', toggleCart);
    closeCartBtn.addEventListener('click', closeCart);
    overlay.addEventListener('click', closeCart);

    // Place order buttons
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', placeOrder);
    }
    
    if (orderBtn) {
        orderBtn.addEventListener('click', placeOrder);
    }
    
    // Handle cart item quantity changes and removal
    cartItemsContainer.addEventListener('click', handleCartItemActions);
}

// Toggle cart sidebar
function toggleCart(e) {
    e.preventDefault();
    cartSidebar.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close cart sidebar
function closeCart() {
    cartSidebar.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

// Setup product filtering
function setupProductFilters() {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');
            
            const filter = btn.getAttribute('data-filter');
            
            // Filter products
            const products = document.querySelectorAll('.product-card');
            
            products.forEach(product => {
                if(filter === 'all') {
                    product.style.display = 'block';
                } else {
                    if(product.getAttribute('data-category') === filter) {
                        product.style.display = 'block';
                    } else {
                        product.style.display = 'none';
                    }
                }
            });
        });
    });
}

// Add event listeners to "Add to Cart" buttons
function addToCartListeners() {
    const addToCartBtns = document.querySelectorAll('.add-to-cart');
    
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', addToCart);
    });
}

// Add item to cart
function addToCart(e) {
    const productCard = e.target.closest('.product-card');
    const productImg = productCard.querySelector('.product-img img').src;
    const productName = productCard.querySelector('h3').textContent;
    const productPrice = productCard.querySelector('.price').textContent;
    const priceValue = parseFloat(productPrice.replace(/[^\d.]/g, ''));
    
    // Check if product is already in cart
    const existingItemIndex = cart.findIndex(item => item.name === productName);
    
    if (existingItemIndex > -1) {
        // Increase quantity if product already in cart
        cart[existingItemIndex].quantity += 1;
    } else {
        // Add new product to cart
        cart.push({
            name: productName,
            price: priceValue,
            image: productImg,
            quantity: 1
        });
    }
    
    // Save cart to local storage
    saveCart();
    
    // Update cart display
    updateCartDisplay();
    
    // Show cart sidebar
    toggleCart(e);
    
    // Show success message
    showNotification(`${productName} added to cart!`);
}

// Save cart to local storage
function saveCart() {
    localStorage.setItem('natureHarvestCart', JSON.stringify(cart));
}

// Load cart from local storage
function loadCart() {
    const savedCart = localStorage.getItem('natureHarvestCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartDisplay();
    }
}

// Update cart display
function updateCartDisplay() {
    // Update cart count
    cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
    
    // Clear cart items container
    cartItemsContainer.innerHTML = '';
    
    // If cart is empty, show empty message
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        totalAmount.textContent = '₹0.00';
        return;
    }
    
    // Add cart items
    let total = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItemHTML = `
            <div class="cart-item" data-index="${index}">
                <div class="cart-item-img">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">₹${item.price.toFixed(2)}</p>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn decrease">-</button>
                        <span class="quantity-input">${item.quantity}</span>
                        <button class="quantity-btn increase">+</button>
                    </div>
                </div>
                <div class="cart-item-remove">
                    <i class="fas fa-times"></i>
                </div>
            </div>
        `;
        
        cartItemsContainer.innerHTML += cartItemHTML;
    });
    
    // Update total
    totalAmount.textContent = `₹${total.toFixed(2)}`;
}

// Handle cart item actions (increase, decrease, remove)
function handleCartItemActions(e) {
    if (!e.target.closest('.cart-item')) return;
    
    const cartItem = e.target.closest('.cart-item');
    const index = parseInt(cartItem.getAttribute('data-index'));
    
    // Increase quantity
    if (e.target.classList.contains('increase')) {
        cart[index].quantity += 1;
    }
    
    // Decrease quantity
    if (e.target.classList.contains('decrease')) {
        if (cart[index].quantity > 1) {
            cart[index].quantity -= 1;
        } else {
            cart.splice(index, 1);
        }
    }
    
    // Remove item
    if (e.target.closest('.cart-item-remove')) {
        cart.splice(index, 1);
    }
    
    // Save cart and update display
    saveCart();
    updateCartDisplay();
}

// Place order function
function placeOrder() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    // Prepare cart items summary
    let orderSummary = 'I would like to order:\n';
    cart.forEach(item => {
        orderSummary += `- ${item.quantity}x ${item.name} (₹${item.price.toFixed(2)} each)\n`;
    });
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    orderSummary += `\nTotal: ₹${total.toFixed(2)}`;
    
    // Create the phone call link with pre-filled order summary
    const phoneNumber = '+918263910436';
    window.location.href = `tel:${phoneNumber}`;
    
    // Save order summary to localStorage for reference
    localStorage.setItem('natureHarvestOrderSummary', orderSummary);
    
    // Show confirmation message
    showNotification('Calling to place your order...', 'success');
    
    // Clear cart after order is placed
    setTimeout(() => {
        cart = [];
        saveCart();
        updateCartDisplay();
        closeCart();
    }, 2000);
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add notification styles
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: -100px;
        left: 50%;
        transform: translateX(-50%);
        background-color: var(--primary-color);
        color: white;
        padding: 12px 25px;
        border-radius: 5px;
        z-index: 1001;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
        transition: top 0.3s ease;
    }
    
    .notification.show {
        top: 20px;
    }
    
    .notification.error {
        background-color: #f44336;
    }
    
    .notification.success {
        background-color: var(--primary-color);
    }
`;

document.head.appendChild(style); 
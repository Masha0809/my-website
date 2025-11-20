// app.js - универсальный файл для всех страниц
const App = {
    // Текущий пользователь
    currentUser: null,
    // Корзина
    cart: [],
    // Для модальных окон товаров
    currentProductModal: null,
    // Текущее модальное окно корзины
    currentCartModal: null,
    
    // Инициализация приложения
    init() {
        this.loadUser();
        this.loadCart();
        this.createAuthModal();
        this.setupEventListeners();
        this.setupProductDetails();
        this.updateUserDisplay();
        this.updateCartDisplay();
        this.updateProductCards();
        this.setupMainPageProducts();
    },
    
    // ========== СИСТЕМА АВТОРИЗАЦИИ ==========
    
    // Создание модального окна авторизации
    createAuthModal() {
        if (document.getElementById('auth-modal')) {
            return;
        }
        
        const modal = document.createElement('div');
        modal.id = 'auth-modal';
        modal.className = 'modal';
        modal.style.display = 'none';
        
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <div class="auth-forms">
                    <!-- Форма входа -->
                    <form id="login-form" class="auth-form active">
                        <h2>Вход</h2>
                        <div class="form-group">
                            <label for="login-email">Email:</label>
                            <input type="email" id="login-email" required>
                        </div>
                        <div class="form-group">
                            <label for="login-password">Пароль:</label>
                            <input type="password" id="login-password" required>
                        </div>
                        <button type="submit" class="btn">Войти</button>
                        <div class="auth-switch">
                            <a href="#" id="switch-to-register">Нет аккаунта? Зарегистрироваться</a>
                        </div>
                    </form>
                    
                    <!-- Форма регистрации -->
                    <form id="register-form" class="auth-form">
                        <h2>Регистрация</h2>
                        <div class="form-group">
                            <label for="register-name">Имя:</label>
                            <input type="text" id="register-name" required>
                        </div>
                        <div class="form-group">
                            <label for="register-email">Email:</label>
                            <input type="email" id="register-email" required>
                        </div>
                        <div class="form-group">
                            <label for="register-password">Пароль:</label>
                            <input type="password" id="register-password" required>
                        </div>
                        <div class="form-group">
                            <label for="register-confirm">Подтвердите пароль:</label>
                            <input type="password" id="register-confirm" required>
                        </div>
                        <button type="submit" class="btn">Зарегистрироваться</button>
                        <div class="auth-switch">
                            <a href="#" id="switch-to-login">Уже есть аккаунт? Войти</a>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    },
    
    // Загрузка пользователя из localStorage
    loadUser() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.updateUserDisplay();
        }
    },
    
    // ========== УЛУЧШЕННАЯ СИСТЕМА КОРЗИНЫ ==========
    
    // Загрузка корзины из localStorage
    loadCart() {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            this.cart = JSON.parse(savedCart);
        }
    },
    
    // Сохранение корзины в localStorage
    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
        this.updateCartDisplay();
        this.updateProductCards();
        this.updateMainPageProducts();
        // Обновляем модальное окно корзины, если оно открыто
        this.updateCartModalContent();
    },
    
    // Обновление отображения корзины
    updateCartDisplay() {
        const cartCount = document.getElementById('cart-count');
        const cartBtn = document.getElementById('cart-btn');
        
        if (cartCount) {
            const totalItems = this.cart.reduce((total, item) => total + item.quantity, 0);
            cartCount.textContent = totalItems;
        }
        
        if (cartBtn) {
            if (this.cart.length > 0) {
                cartBtn.style.background = '#e67e22';
            } else {
                cartBtn.style.background = '';
            }
        }
    },
    
    // Настройка товаров на главной странице
    setupMainPageProducts() {
        if (document.querySelector('.home-main')) {
            this.createMainPageProducts();
        }
    },
    
    // Обновление товаров на главной странице
    updateMainPageProducts() {
        const mainPageItems = document.querySelectorAll('.main-page-item');
        mainPageItems.forEach(item => {
            const productId = this.getProductIdFromCard(item);
            const cartItem = this.cart.find(item => item.id === productId);
            const quantity = cartItem ? cartItem.quantity : 0;
            
            this.updateProductCard(item, productId, quantity);
        });
    },
    
    // Обновление карточек товаров
    updateProductCards() {
        const productItems = document.querySelectorAll('.product-item:not(.main-page-item)');
        
        productItems.forEach(item => {
            const productId = this.getProductIdFromCard(item);
            if (productId) {
                const cartItem = this.cart.find(item => item.id === productId);
                const quantity = cartItem ? cartItem.quantity : 0;
                this.updateProductCard(item, productId, quantity);
            }
        });
    },
    
    // Получение ID товара из карточки (универсальный метод)
    getProductIdFromCard(card) {
        // Сначала проверяем data-атрибут
        if (card.hasAttribute('data-product-id')) {
            return parseInt(card.getAttribute('data-product-id'));
        }
        
        // Затем проверяем кнопку с data-product
        const button = card.querySelector('.view-details-btn');
        if (button) {
            return parseInt(button.getAttribute('data-product'));
        }
        
        return null;
    },
    
    // Обновление внешнего вида карточки товара
    updateProductCard(card, productId, quantity) {
        let counterContainer = card.querySelector('.cart-counter-container');
        
        if (!counterContainer) {
            counterContainer = document.createElement('div');
            counterContainer.className = 'cart-counter-container';
            
            const oldButton = card.querySelector('.add-to-cart-btn');
            if (oldButton) {
                oldButton.remove();
            }
            
            card.querySelector('.product-preview-info').appendChild(counterContainer);
        }
        
        if (quantity > 0) {
            counterContainer.innerHTML = `
                <div class="cart-counter">
                    <button class="counter-btn minus-btn" onclick="App.updateProductQuantity(${productId}, ${quantity - 1})">-</button>
                    <span class="counter-value">${quantity} шт</span>
                    <button class="counter-btn plus-btn" onclick="App.updateProductQuantity(${productId}, ${quantity + 1})">+</button>
                </div>
            `;
        } else {
            counterContainer.innerHTML = `
                <button class="btn add-to-cart-btn" onclick="App.addToCart(${productId})">
                    Добавить в корзину
                </button>
            `;
        }
    },
    
    // Получение информации о товаре по ID
    getProductInfo(productId) {
        // База данных всех товаров
        const allProducts = [
            { id: 1, name: 'Запеченные суши с лососем', price: 299 },
            { id: 2, name: 'Филадельфия', price: 499 },
            { id: 3, name: 'Маки с лососем', price: 359 },
            { id: 4, name: 'Удон с креветками', price: 499 },
            { id: 5, name: 'Нежный лосось', price: 499 },
            { id: 6, name: 'Мидии запеченные', price: 499 },
            { id: 7, name: 'Суши с икрой 2 шт', price: 269 },
            { id: 8, name: 'Суши острые с крабом 2 шт', price: 269 },
            { id: 9, name: 'Запеченные суши с креветкой 2 шт', price: 289 },
            { id: 10, name: 'Креветки в темпуре 7 шт', price: 499 },
            { id: 11, name: 'Поке с креветками', price: 529 },
            { id: 12, name: 'Поке с тунцом', price: 519 },
            { id: 13, name: 'Поке с лососем', price: 549 },
            { id: 14, name: 'Рис с креветками', price: 489 },
            { id: 15, name: 'Карбонара', price: 719 },
            { id: 16, name: 'Калифорния в икре', price: 449 },
            { id: 17, name: 'Сет Классик', price: 899 }
        ];
        
        const product = allProducts.find(p => p.id === productId);
        if (product) {
            return product;
        }
        
        return null;
    },
    
    // Добавление товара в корзину
    addToCart(productId) {
        if (!this.currentUser) {
            this.showNotification('Пожалуйста, войдите в систему чтобы добавлять товары в корзину', 'error');
            this.showAuthModal();
            return;
        }
        
        const product = this.getProductInfo(productId);
        if (!product) {
            this.showNotification('Товар не найден', 'error');
            return;
        }
        
        const existingItem = this.cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                ...product,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.showNotification(`"${product.name}" добавлен в корзину!`);
    },
    
    // Обновление количества товара
    updateProductQuantity(productId, newQuantity) {
        if (!this.currentUser) {
            this.showNotification('Пожалуйста, войдите в систему', 'error');
            this.showAuthModal();
            return;
        }
        
        if (newQuantity <= 0) {
            this.removeFromCart(productId);
            return;
        }
        
        const item = this.cart.find(item => item.id === productId);
        if (item) {
            item.quantity = newQuantity;
            this.saveCart();
        }
    },
    
    // Удаление товара из корзины
    removeFromCart(productId) {
        const item = this.cart.find(item => item.id === productId);
        if (item) {
            this.cart = this.cart.filter(item => item.id !== productId);
            this.saveCart();
            this.showNotification(`"${item.name}" удален из корзины`);
        }
    },
    
    // Очистка корзины
    clearCart() {
        this.cart = [];
        this.saveCart();
        this.showNotification('Корзина очищена');
        this.closeModals();
    },
    
    // Показать корзину
    showCart() {
        this.showCartModal();
    },
    
    // Модальное окно корзины с быстрым управлением
    showCartModal() {
        // Если модальное окно уже открыто, просто обновляем его
        if (this.currentCartModal) {
            this.updateCartModalContent();
            return;
        }
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'cart-modal';
        modal.style.display = 'block';
        
        this.currentCartModal = modal;
        
        modal.innerHTML = this.getCartModalHTML();
        
        document.body.appendChild(modal);
        document.body.classList.add('modal-open');
        
        // Назначаем обработчики событий
        this.setupCartModalEvents(modal);
    },
    
    // Получение HTML для модального окна корзины
    getCartModalHTML() {
        let total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        return `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>🛒 Ваша корзина</h2>
                    <span class="close-modal">&times;</span>
                </div>
                <div class="modal-body" id="cart-modal-body">
                    ${this.cart.length === 0 ? 
                        '<p class="empty-cart">Корзина пуста</p>' : 
                        this.cart.map(item => `
                            <div class="cart-item" data-product-id="${item.id}">
                                <div class="cart-item-info">
                                    <h4>${item.name}</h4>
                                    <p class="item-price">${item.price} ₽ × ${item.quantity} = ${item.price * item.quantity} ₽</p>
                                </div>
                                <div class="cart-item-actions">
                                    <div class="cart-counter">
                                        <button class="counter-btn minus-btn" data-action="decrease" data-product-id="${item.id}">-</button>
                                        <span class="counter-value">${item.quantity} шт</span>
                                        <button class="counter-btn plus-btn" data-action="increase" data-product-id="${item.id}">+</button>
                                    </div>
                                    <button class="remove-btn" data-action="remove" data-product-id="${item.id}">🗑️ Удалить</button>
                                </div>
                            </div>
                        `).join('')
                    }
                </div>
                <div class="modal-footer">
                    ${this.cart.length > 0 ? `
                        <div class="cart-total">
                            <strong>Итого: ${total} ₽</strong>
                        </div>
                        <div class="cart-actions">
                            <button class="btn btn-clear" data-action="clear">Очистить корзину</button>
                            <button class="btn btn-primary" data-action="checkout">Оформить заказ</button>
                            <button class="btn" data-action="close">Продолжить покупки</button>
                        </div>
                    ` : `
                        <div class="cart-actions">
                            <button class="btn" data-action="close">Продолжить покупки</button>
                        </div>
                    `}
                </div>
            </div>
        `;
    },
    
    // Обновление содержимого модального окна корзины
    updateCartModalContent() {
        if (!this.currentCartModal) return;
        
        const modalBody = this.currentCartModal.querySelector('#cart-modal-body');
        const modalFooter = this.currentCartModal.querySelector('.modal-footer');
        
        if (modalBody && modalFooter) {
            let total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            // Обновляем тело модального окна
            modalBody.innerHTML = this.cart.length === 0 ? 
                '<p class="empty-cart">Корзина пуста</p>' : 
                this.cart.map(item => `
                    <div class="cart-item" data-product-id="${item.id}">
                        <div class="cart-item-info">
                            <h4>${item.name}</h4>
                            <p class="item-price">${item.price} ₽ × ${item.quantity} = ${item.price * item.quantity} ₽</p>
                        </div>
                        <div class="cart-item-actions">
                            <div class="cart-counter">
                                <button class="counter-btn minus-btn" data-action="decrease" data-product-id="${item.id}">-</button>
                                <span class="counter-value">${item.quantity} шт</span>
                                <button class="counter-btn plus-btn" data-action="increase" data-product-id="${item.id}">+</button>
                            </div>
                            <button class="remove-btn" data-action="remove" data-product-id="${item.id}">🗑️ Удалить</button>
                        </div>
                    </div>
                `).join('');
            
            // Обновляем футер модального окна
            modalFooter.innerHTML = this.cart.length > 0 ? `
                <div class="cart-total">
                    <strong>Итого: ${total} ₽</strong>
                </div>
                <div class="cart-actions">
                    <button class="btn btn-clear" data-action="clear">Очистить корзину</button>
                    <button class="btn btn-primary" data-action="checkout">Оформить заказ</button>
                    <button class="btn" data-action="close">Продолжить покупки</button>
                </div>
            ` : `
                <div class="cart-actions">
                    <button class="btn" data-action="close">Продолжить покупки</button>
                </div>
            `;
        }
    },
    
    // Настройка обработчиков событий для модального окна корзины
    setupCartModalEvents(modal) {
        // Закрытие по клику на ×
        modal.querySelector('.close-modal').addEventListener('click', () => this.closeModals());
        
        // Обработчики для кнопок в корзине
        modal.addEventListener('click', (e) => {
            const target = e.target;
            const action = target.getAttribute('data-action');
            const productId = parseInt(target.getAttribute('data-product-id'));
            
            if (action === 'increase') {
                this.updateProductQuantity(productId, this.getProductQuantity(productId) + 1);
            } else if (action === 'decrease') {
                this.updateProductQuantity(productId, this.getProductQuantity(productId) - 1);
            } else if (action === 'remove') {
                this.removeFromCart(productId);
            } else if (action === 'clear') {
                this.clearCart();
            } else if (action === 'checkout') {
                this.checkout();
            } else if (action === 'close') {
                this.closeModals();
            }
        });
    },
    
    // Получение текущего количества товара
    getProductQuantity(productId) {
        const item = this.cart.find(item => item.id === productId);
        return item ? item.quantity : 0;
    },
    
    // Оформление заказа
    checkout() {
        if (this.cart.length === 0) {
            this.showNotification('Корзина пуста', 'error');
            return;
        }
        
        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        this.showNotification(`Заказ оформлен! Сумма: ${total} ₽. Спасибо за заказ!`);
        this.clearCart();
    },

    // ========== СИСТЕМА КАРТОЧЕК ТОВАРОВ ==========
    
    setupProductDetails() {
        const viewButtons = document.querySelectorAll('.view-details-btn');
        viewButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                if (this.currentProductModal) {
                    this.closeProductModal(this.currentProductModal);
                }
                
                const productId = e.target.getAttribute('data-product');
                const details = document.getElementById('product-details-' + productId);
                this.openProductModal(details);
            });
        });

        const closeButtons = document.querySelectorAll('.close-details');
        closeButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const modal = e.target.closest('.product-details');
                this.closeProductModal(modal);
            });
        });

        const detailModals = document.querySelectorAll('.product-details');
        detailModals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeProductModal(modal);
                }
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.currentProductModal) {
                this.closeProductModal(this.currentProductModal);
            }
        });
    },
    
    openProductModal(modal) {
        modal.style.display = 'flex';
        this.currentProductModal = modal;
        
        document.body.style.overflow = 'hidden';
        document.body.classList.add('modal-open');
        
        setTimeout(() => {
            modal.querySelector('.details-content').style.transform = 'scale(1)';
        }, 10);
    },

    closeProductModal(modal) {
        const content = modal.querySelector('.details-content');
        content.style.transform = 'scale(0.9)';
        
        setTimeout(() => {
            modal.style.display = 'none';
            this.currentProductModal = null;
            document.body.style.overflow = 'auto';
            document.body.classList.remove('modal-open');
        }, 200);
    },

    // ========== ОБЩИЕ МЕТОДЫ ==========
    
    setupEventListeners() {
        // Навигация
        document.querySelectorAll('.nav a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateTo(e.target.getAttribute('href'));
            });
        });
        
        // Формы авторизации
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        const switchToRegister = document.getElementById('switch-to-register');
        const switchToLogin = document.getElementById('switch-to-login');
        
        if (loginForm) loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        if (registerForm) registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        if (switchToRegister) switchToRegister.addEventListener('click', (e) => this.switchAuthForm(e));
        if (switchToLogin) switchToLogin.addEventListener('click', (e) => this.switchAuthForm(e));
        
        // Обработчик корзины
        const cartBtn = document.getElementById('cart-btn');
        if (cartBtn) {
            cartBtn.addEventListener('click', () => this.showCart());
        }
        
        // Модальные окна
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => this.closeModals());
        });
        
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModals();
            }
        });
    },
    
    switchAuthForm(e) {
        e.preventDefault();
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        
        if (loginForm && registerForm) {
            loginForm.classList.toggle('active');
            registerForm.classList.toggle('active');
        }
    },
    
    handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            this.updateUserDisplay();
            this.closeModals();
            this.showNotification('Успешный вход! Добро пожаловать, ' + user.name + '!');
        } else {
            this.showNotification('Неверный email или пароль!', 'error');
        }
    },
    
    handleRegister(e) {
        e.preventDefault();
        
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const confirm = document.getElementById('register-confirm').value;
        
        if (password !== confirm) {
            this.showNotification('Пароли не совпадают!', 'error');
            return;
        }
        
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        if (users.find(u => u.email === email)) {
            this.showNotification('Пользователь с таким email уже существует!', 'error');
            return;
        }
        
        const newUser = {
            id: Date.now(),
            name,
            email,
            password,
            registrationDate: new Date().toISOString()
        };
        
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        
        this.currentUser = newUser;
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        this.updateUserDisplay();
        this.closeModals();
        this.showNotification('Регистрация успешна! Добро пожаловать в "Babu-Cabu"!');
    },
    
    updateUserDisplay() {
        const userInfo = document.querySelector('.user-info');
        if (!userInfo) return;

        if (this.currentUser) {
            userInfo.innerHTML = `
                <span>Добро пожаловать, ${this.currentUser.name}!</span>
                <button class="logout-btn" onclick="App.logout()">Выйти</button>
            `;
        } else {
            userInfo.innerHTML = '<button class="btn" onclick="App.showAuthModal()">Войти</button>';
        }
    },
    
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.updateUserDisplay();
        this.showNotification('Вы вышли из системы');
    },
    
    showAuthModal() {
        const authModal = document.getElementById('auth-modal');
        if (authModal) {
            authModal.style.display = 'block';
            document.body.classList.add('modal-open');
        }
    },
    
    navigateTo(page) {
        window.location.href = page;
    },
    
    closeModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
        document.body.classList.remove('modal-open');
        this.currentCartModal = null;
    },
    
    showNotification(message, type = 'success') {
        document.querySelectorAll('.notification').forEach(notification => {
            notification.remove();
        });
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.background = type === 'error' ? '#e74c3c' : '#27ae60';
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 4000);
    }
};

// Инициализация приложения при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Глобальные функции для вызова из HTML
window.showAuthModal = () => App.showAuthModal();
window.addToCart = (productId) => App.addToCart(productId);
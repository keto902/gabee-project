// 1. ბურგერ მენიუს ლოგიკა (მობილურებისთვის)

const burgerBtn = document.getElementById('burgerBtn');
const navMenu = document.getElementById('navMenu');

burgerBtn.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

// 2. Cookie Notification (LocalStorage ლოგიკა)

const cookieBanner = document.getElementById('cookieBanner');
const acceptCookiesBtn = document.getElementById('acceptCookiesBtn');

// არის თუ არა უკვე დათანხმებული მომხმარებელი
if (!localStorage.getItem('gabee_cookies_accepted')) {
    cookieBanner.classList.remove('hidden');
}

// დათანხმებისას ვინახავთ ლოკალურ მეხსიერებაში
acceptCookiesBtn.addEventListener('click', () => {
    localStorage.setItem('gabee_cookies_accepted', 'true');
    cookieBanner.classList.add('hidden');
});

// 3. პროდუქტების წამოღება (Fetch) და ფილტრაცია

let allProducts = [];

// მონაცემების წამოღება
async function fetchProducts() {
    try {
        const response = await fetch('products.json');
        allProducts = await response.json();
        renderProducts(allProducts); // ვხატავთ ყველა პროდუქტს
    } catch (error) {
        console.error('შეცდომა პროდუქტების ჩატვირთვისას:', error);
    }
}

// მონაცემების რენდერი(დახატვა)
function renderProducts(products) {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = ''; // ვასუფთავებთ წინა შედეგს

    products.forEach(product => {
        grid.innerHTML += `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p class="product-desc">${product.description || ''}</p>
                <p class="product-price">${product.price} ₾</p>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id}, '${product.name}', ${product.price})">
                    🛒 კალათაში დამატება
                </button>
            </div>
        `;
    });
}

// კატეგორიებით ფილტრაცია
const filterBtns = document.querySelectorAll('.filter-btn');

filterBtns.forEach(btn => {
    btn.onclick = function() {
        // 1. ძველ ღილაკს ვაშორებთ ფერს და ვადებთ ამჟამად დაკლიკულს
        document.querySelector('.filter-btn.active').classList.remove('active');
        this.classList.add('active');

        // 2. ვიგებთ დაკლიკული ღილაკის კატეგორიას
        const category = this.dataset.category;
        
        // 3. ვამოწმებთ და ვხატავთ
        if (category === 'all') {
            renderProducts(allProducts);
        } else {
            const filtered = allProducts.filter(p => p.category === category);
            renderProducts(filtered);
        }
    };
});

// 4. კალათის ლოგიკა 
let cart = JSON.parse(localStorage.getItem('gabee_cart')) || [];

function updateCart() {
    localStorage.setItem('gabee_cart', JSON.stringify(cart));
    renderCartItems();
}

function addToCart(id, name, price) {
    cart.push({ id, name, price });
    updateCart();
    // პატარა ვიზუალური შეტყობინება (შეგიძლია შეცვალო)
    alert(`${name} დაემატა კალათაში 🍯`);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
}

function renderCartItems() {
    const cartContainer = document.getElementById('cartItemsContainer');
    const cartCount = document.getElementById('cartCount');
    const cartTotalSum = document.getElementById('cartTotalSum');
    
    cartContainer.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        total += item.price;
        cartContainer.innerHTML += `
            <div class="cart-item">
                <span class="cart-item-title">${item.name}</span>
                <span>${item.price} ₾</span>
                <button class="remove-item" onclick="removeFromCart(${index})">X</button>
            </div>
        `;
    });

    cartCount.innerText = cart.length;
    cartTotalSum.innerText = total;
}

// კალათის გამოჩენა/დამალვა
const cartToggleBtn = document.getElementById('cartToggleBtn');
const cartSidebar = document.getElementById('cartSidebar');
const cartCloseBtn = document.getElementById('cartCloseBtn');
const cartOverlay = document.getElementById('cartOverlay');

function openCart() {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('active');
}

function closeCart() {
    cartSidebar.classList.remove('open');
    cartOverlay.classList.remove('active');
}

cartToggleBtn.addEventListener('click', openCart);
cartCloseBtn.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);


// 5. ამინდის API

const API_KEY = '001cf521b51a444a4791600a3595b390'; 
const CITY = 'Tkibuli';

async function fetchWeather() {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${CITY}&units=metric&appid=${API_KEY}`);
        
        if (!response.ok) {
            throw new Error('API-მონაცემები ვერ მოიძებნა');
        }

        const data = await response.json();
        
        document.getElementById('weatherLoader').style.display = 'none';
        document.getElementById('weatherInfo').classList.remove('hidden');
        
        const temp = Math.round(data.main.temp);
        document.getElementById('tempValue').innerText = temp;
        
        const commentEl = document.getElementById('beeBehaviorComment');
        const statusEl = document.getElementById('weatherStatusText');
        
        // ამინდის სტატუსი (მაგ: Clouds, Rain, Clear)
        statusEl.innerText = `სტატუსი: ${data.weather[0].main}`;
        
        // 1. მიიმდინარე საათი
        const currentHour = new Date().getHours();
        
        if (currentHour >= 18 || currentHour < 6) {
            commentEl.innerText = "🌙 საღამოს 6 საათის შემდეგ ფუტკრები სკებში ბრუნდებიან, ახლა ისინი ისვენებენ და არ მუშაობენ.";
        } 
        // 3. თუ დღეა, მაშინ უკვე ამინდის მიხედვით წყვეტს:
        else if (temp >= 18 && !data.weather[0].main.toLowerCase().includes('rain')) {
            commentEl.innerText = "☀️ იდეალური ამინდია! ჩვენი ფუტკრები ახლა მინდორში არიან და ახალ ნექტარს აგროვებენ.";
        } else {
            commentEl.innerText = "🌧️ დღეს საფუტკრეში დასვენების დღეა. ფუტკრები სკაში არიან და თბილად ამწიფებენ თაფლს.";
        }

    } catch (error) {
        document.getElementById('weatherLoader').innerText = "ამინდის ინფორმაცია დროებით მიუწვდომელია";
    }
}

// 6. ScrollReveal.js (ანიმაციები)

ScrollReveal().reveal('.section-title', { delay: 200, origin: 'bottom', distance: '30px' });
ScrollReveal().reveal('.hero-content h1', { delay: 200, origin: 'bottom', distance: '50px' });
ScrollReveal().reveal('.about-text', { delay: 300, origin: 'left', distance: '50px' });
ScrollReveal().reveal('.about-img', { delay: 300, origin: 'right', distance: '50px' });

// 7. გვერდის ჩატვირთვისას გამოსაძახებელი ფუნქციები

window.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
    renderCartItems();
    fetchWeather(); 
});


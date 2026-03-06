document.addEventListener('DOMContentLoaded', function() {
    const productTab = document.getElementById('productTab');
    const cashierTab = document.getElementById('cashierTab');
    const productsSection = document.getElementById('productsSection');
    const cashierSection = document.getElementById('cashierSection');
    const productForm = document.getElementById('productForm');
    const productsList = document.getElementById('productsList');
    const startScan = document.getElementById('startScan');
    const cartItems = document.getElementById('cartItems');
    const total = document.getElementById('total');
    const printInvoice = document.getElementById('printInvoice');
    const invoice = document.getElementById('invoice');
    const invoiceItems = document.getElementById('invoiceItems');
    const invoiceTotal = document.getElementById('invoiceTotal');

    let products = JSON.parse(localStorage.getItem('products')) || [];
    let cart = [];

    // Tab switching
    productTab.addEventListener('click', () => {
        productsSection.classList.remove('hidden');
        cashierSection.classList.add('hidden');
    });

    cashierTab.addEventListener('click', () => {
        productsSection.classList.add('hidden');
        cashierSection.classList.remove('hidden');
        displayCart();
    });

    // Add product
    productForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('productName').value;
        const price = parseFloat(document.getElementById('productPrice').value);
        const id = Date.now().toString();
        
        const product = { id, name, price };
        products.push(product);
        localStorage.setItem('products', JSON.stringify(products));
        
        displayProducts();
        productForm.reset();
    });

    // Display products
    function displayProducts() {
        productsList.innerHTML = '';
        products.forEach(product => {
            const div = document.createElement('div');
            div.className = 'product';
            div.innerHTML = `
                <div>
                    <strong>${product.name}</strong> - ${product.price} ريال
                </div>
                <svg class="barcode" id="barcode-${product.id}"></svg>
            `;
            productsList.appendChild(div);
            
            // Generate barcode
            JsBarcode(`#barcode-${product.id}`, product.id, {
                format: "CODE128",
                width: 2,
                height: 40,
                displayValue: false
            });
        });
    }

    // Start scanning
    startScan.addEventListener('click', function() {
        Quagga.init({
            inputStream: {
                name: "Live",
                type: "LiveStream",
                target: document.querySelector('#scanner'),
                constraints: {
                    width: 640,
                    height: 480,
                },
            },
            locator: {
                patchSize: "medium",
                halfSample: true,
            },
            numOfWorkers: 2,
            decoder: {
                readers: ["code_128_reader"]
            },
            locate: true,
        }, function(err) {
            if (err) {
                console.log(err);
                return;
            }
            Quagga.start();
        });

        Quagga.onDetected(function(result) {
            const code = result.codeResult.code;
            const product = products.find(p => p.id === code);
            if (product) {
                cart.push(product);
                displayCart();
            }
            Quagga.stop();
        });
    });

    // Display cart
    function displayCart() {
        cartItems.innerHTML = '';
        let totalPrice = 0;
        cart.forEach((item, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${item.name} - ${item.price} ريال</span>
                <button onclick="removeFromCart(${index})">إزالة</button>
            `;
            cartItems.appendChild(li);
            totalPrice += item.price;
        });
        total.textContent = totalPrice.toFixed(2);
    }

    // Remove from cart
    window.removeFromCart = function(index) {
        cart.splice(index, 1);
        displayCart();
    };

    // Print invoice
    printInvoice.addEventListener('click', function() {
        invoiceItems.innerHTML = '';
        let totalPrice = 0;
        cart.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `${item.name} - ${item.price} ريال`;
            invoiceItems.appendChild(li);
            totalPrice += item.price;
        });
        invoiceTotal.textContent = totalPrice.toFixed(2);
        invoice.classList.remove('hidden');
        
        window.print();
        
        // Clear cart after printing
        cart = [];
        displayCart();
        invoice.classList.add('hidden');
    });

    // Initial display
    displayProducts();
});
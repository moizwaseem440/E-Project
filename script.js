
window.onload = () => {
  const imageContainer = document.getElementById("imageContainer");
  if (imageContainer) imageContainer.style.display = "flex";
};

function closeImage() {
  document.getElementById("imageContainer").style.display = "none";
}

const addBtns = document.querySelectorAll('.add-btn');

addBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.menu-card');
    const category = card.dataset.category;
    const modal = document.getElementById(`${category}Modal`);
    if (!modal) return;

    const name = card.querySelector('h3').textContent;
    const imgSrc = card.querySelector('img').src;
    const basePrice = parseInt(card.querySelector('.price').textContent.replace(/\D/g, ''));

    const modalTitle = modal.querySelector('h4');
    const modalImg = modal.querySelector('.pizza-img');
    const qtyEl = modal.querySelector('#qty');
    const totalEl = modal.querySelector('#total');

    let qty = 1;

 
    function resetModal() {
      qty = 1;
      qtyEl.textContent = qty;
      modal.querySelectorAll('.topping').forEach(chk => chk.checked = false);
      updateTotal();
    }


    function updateTotal() {
      let toppingTotal = 0;
      modal.querySelectorAll('.topping:checked').forEach(chk => toppingTotal += Number(chk.dataset.price));
      totalEl.textContent = 'Rs. ' + ((basePrice + toppingTotal) * qty);
    }

    modalTitle.textContent = name;
    modalImg.src = imgSrc;
    resetModal();

    modal.querySelector('#plus').onclick = () => { qty++; qtyEl.textContent = qty; updateTotal(); };
    modal.querySelector('#minus').onclick = () => { if(qty>1) qty--; qtyEl.textContent = qty; updateTotal(); };

    modal.querySelectorAll('.topping').forEach(chk => chk.onchange = updateTotal);

    modal.querySelectorAll('.topping-btn').forEach(tbtn => {
      tbtn.onclick = () => {
        const chk = tbtn.previousElementSibling.querySelector('.topping');
        chk.checked = !chk.checked;
        chk.dispatchEvent(new Event('change'));
      };
    });

    modal.querySelector('#addToCart').onclick = () => {
      let toppingsTotal = 0;
      const selectedToppings = [];
      modal.querySelectorAll('.topping:checked').forEach(chk => {
        toppingsTotal += parseInt(chk.dataset.price);
        selectedToppings.push(chk.nextElementSibling.textContent);
      });

      const instructions = modal.querySelector('textarea').value;

      const itemDetails = {
        name: name,
        basePrice: basePrice,
        toppings: selectedToppings,
        toppingsTotal: toppingsTotal,
        quantity: qty,
        instructions: instructions,
        image: imgSrc,
        totalPrice: (basePrice + toppingsTotal) * qty
      };

      addToCartFromModal(itemDetails);
    };

    modal.addEventListener('hidden.bs.modal', resetModal);
  });
});

const feedbackForm = document.getElementById("feedbackForm");
if (feedbackForm) {
  feedbackForm.addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const category = document.getElementById("category").value;
    const message = document.getElementById("message").value.trim();
    if (!name || !message) return alert("Please fill in all fields!");

    const card = `
      <div class="feedback-card col-md-3">
        <img src="facepic.jpeg" alt="Customer">
        <h2 class="feedback-h2">${name}</h2>
        <h3 class="feedback-h3">${category} Review</h3>
        <p class="feedback-p">"${message}"</p>
      </div>
    `;
    document.getElementById("feedbackCards").innerHTML += card;
    feedbackForm.reset();
  });
}

const cards = document.querySelectorAll('.menu-card');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const index = Array.from(cards).indexOf(entry.target);
      entry.target.style.setProperty('--delay', `${index * 0.02}s`);
      entry.target.classList.add('show');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });
cards.forEach(card => observer.observe(card));

const subscribeBtn = document.getElementById('subscribeBtn');
const emailInput = document.getElementById('subscribeEmail');

if (subscribeBtn && emailInput) {
  subscribeBtn.addEventListener('click', () => {
    if (emailInput.value.trim() === "") return alert("Please enter your email!");
    const subscribeModal = new bootstrap.Modal(document.getElementById('subscribeModal'));
    subscribeModal.show();
    emailInput.value = "";
  });
}

function showBranch(num) {
  document.querySelectorAll('.branch').forEach(b => b.classList.remove('active'));
  document.querySelector(`#branch${num}`).classList.add('active');

  document.querySelectorAll('.buttons button').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.buttons button')[num - 1].classList.add('active');
}

document.addEventListener('DOMContentLoaded', function() {
  const foodSearch = document.getElementById('foodSearch');
  const searchButton = document.getElementById('searchButton');
  const searchSuggestions = document.getElementById('searchSuggestions');
  const menuCards = document.querySelectorAll('.menu-card');

  const menuItems = Array.from(menuCards).map(card => {
    return {
      element: card,
      name: card.dataset.name || card.querySelector('h3').textContent,
      category: card.dataset.category,
      price: card.querySelector('.price').textContent,
      image: card.dataset.image || card.querySelector('img').src,
      modalTarget: card.querySelector('.add-btn').dataset.bsTarget
    };
  });


  function showSuggestions(searchTerm) {
    const filteredItems = menuItems.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    searchSuggestions.innerHTML = '';

    if (searchTerm.length === 0) {
      searchSuggestions.classList.remove('active');
      return;
    }

    if (filteredItems.length === 0) {
      searchSuggestions.innerHTML = '<div class="no-results">No items found</div>';
      searchSuggestions.classList.add('active');
      return;
    }

    filteredItems.forEach(item => {
      const suggestionItem = document.createElement('div');
      suggestionItem.className = 'suggestion-item';
      suggestionItem.innerHTML = `
        <div>
          <span class="suggestion-name">${item.name}</span>
          <span class="suggestion-category">${item.category}</span>
        </div>
        <span class="suggestion-price">${item.price}</span>
      `;
      
      suggestionItem.addEventListener('click', () => {
        selectMenuItem(item);
      });
      
      searchSuggestions.appendChild(suggestionItem);
    });

    searchSuggestions.classList.add('active');
  }

  function selectMenuItem(item) {

    searchSuggestions.classList.remove('active');
    foodSearch.value = item.name;
 
    const card = item.element;
    
    const modalTarget = card.querySelector('.add-btn').dataset.bsTarget;
    const modal = document.querySelector(modalTarget);
    
    if (modal) {
   
      const name = card.querySelector('h3').textContent;
      const imgSrc = card.querySelector('img').src;
      const basePrice = parseInt(card.querySelector('.price').textContent.replace(/\D/g, ''));
      
      const modalTitle = modal.querySelector('h4');
      const modalImg = modal.querySelector('.pizza-img');
      const qtyEl = modal.querySelector('#qty');
      const totalEl = modal.querySelector('#total');
      
      let qty = 1;
      
      function resetModal() {
        qty = 1;
        qtyEl.textContent = qty;
        modal.querySelectorAll('.topping').forEach(chk => chk.checked = false);
        updateTotal();
      }
      
      function updateTotal() {
        let toppingTotal = 0;
        modal.querySelectorAll('.topping:checked').forEach(chk => toppingTotal += Number(chk.dataset.price));
        totalEl.textContent = 'Rs. ' + ((basePrice + toppingTotal) * qty);
      }
      
      modalTitle.textContent = name;
      modalImg.src = imgSrc;
      resetModal();
      
      modal.querySelector('#plus').onclick = () => { qty++; qtyEl.textContent = qty; updateTotal(); };
      modal.querySelector('#minus').onclick = () => { if(qty>1) qty--; qtyEl.textContent = qty; updateTotal(); };
      
      modal.querySelectorAll('.topping').forEach(chk => chk.onchange = updateTotal);
      
      modal.querySelectorAll('.topping-btn').forEach(tbtn => {
        tbtn.onclick = () => {
          const chk = tbtn.previousElementSibling.querySelector('.topping');
          chk.checked = !chk.checked;
          chk.dispatchEvent(new Event('change'));
        };
      });
      
      modal.querySelector('#addToCart').onclick = () => {
        let toppingsTotal = 0;
        const selectedToppings = [];
        modal.querySelectorAll('.topping:checked').forEach(chk => {
          toppingsTotal += parseInt(chk.dataset.price);
          selectedToppings.push(chk.nextElementSibling.textContent);
        });

        const instructions = modal.querySelector('textarea').value;

        const itemDetails = {
          name: name,
          basePrice: basePrice,
          toppings: selectedToppings,
          toppingsTotal: toppingsTotal,
          quantity: qty,
          instructions: instructions,
          image: imgSrc,
          totalPrice: (basePrice + toppingsTotal) * qty
        };

        addToCartFromModal(itemDetails);
      };
      
      modal.addEventListener('hidden.bs.modal', resetModal);
      
      const bsModal = new bootstrap.Modal(modal);
      bsModal.show();
    }
  }
  searchButton.addEventListener('click', function() {
    const searchTerm = foodSearch.value.trim();
    if (searchTerm) {
      const matchingItem = menuItems.find(item => 
        item.name.toLowerCase() === searchTerm.toLowerCase()
      );
      
      if (matchingItem) {
        selectMenuItem(matchingItem);
      } else {
        showSuggestions(searchTerm);
      }
    }
  });

  foodSearch.addEventListener('input', function() {
    showSuggestions(this.value);
  });

  foodSearch.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchButton.click();
    }
  });

  document.addEventListener('click', function(e) {
    if (!e.target.closest('.menu-search-container')) {
      searchSuggestions.classList.remove('active');
    }
  });

  foodSearch.addEventListener('input', function() {
    const searchTerm = this.value.toLowerCase().trim();
    
    menuCards.forEach(card => {
      const cardTitle = card.querySelector('h3').textContent.toLowerCase();
      const cardCategory = card.closest('.card-container').previousElementSibling.textContent.toLowerCase();
      
      if (cardTitle.includes(searchTerm) || cardCategory.includes(searchTerm)) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  });
});


document.addEventListener('DOMContentLoaded', function() {
  const foodSearch = document.getElementById('foodSearch');
  const menuCards = document.querySelectorAll('.menu-card');
  
  if (foodSearch) {
    foodSearch.addEventListener('input', function() {
      const searchTerm = this.value.toLowerCase().trim();
      
      menuCards.forEach(card => {
        const cardTitle = card.querySelector('h3').textContent.toLowerCase();
        const cardCategory = card.closest('.card-container').previousElementSibling.textContent.toLowerCase();
        
        if (cardTitle.includes(searchTerm) || cardCategory.includes(searchTerm)) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }
});


document.addEventListener("DOMContentLoaded", () => {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-link");

  window.addEventListener("scroll", () => {
    let currentSection = "";

    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120; 
      if (pageYOffset >= sectionTop) {
        currentSection = section.getAttribute("id");
      }
    });

    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${currentSection}`) {
        link.classList.add("active");
      }
    });
  });
});


document.addEventListener("DOMContentLoaded", () => {
  const menuLinks = document.querySelectorAll(".menu-nav a");

  const menuSections = [
    "pizzas",
    "garlic-breads",
    "sandwiches",
    "desserts",
    "beverages"
  ].map(id => document.getElementById(id));

  window.addEventListener("scroll", () => {
    let current = "";

    menuSections.forEach(section => {
      const sectionTop = section.offsetTop - 180; 
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute("id");
      }
    });

    menuLinks.forEach(link => {
      link.classList.remove("active");

      if (link.getAttribute("href") === `#${current}`) {
        link.classList.add("active");
      }
    });
  });
});

document.getElementById('menu-download').addEventListener('click', function(e) {

  setTimeout(function() {
      alert('Menu downloaded successfully! Check your downloads folder.');
  }, 500);
  
  console.log('Menu download initiated');
});


let cart = {
    items: [],
    subtotal: 0,
    delivery: 50,
    taxRate: 0.15
};


const cartIcon = document.querySelector('.cart-icon');
const cartSidebar = document.getElementById('cartSidebar');
const closeCart = document.getElementById('closeCart');
const overlay = document.getElementById('overlay');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const subtotalEl = document.getElementById('subtotal');
const deliveryEl = document.getElementById('delivery');
const taxEl = document.getElementById('tax');
const grandTotalEl = document.getElementById('grandTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const emptyCartMessage = document.getElementById('emptyCartMessage');


if (cartIcon && cartSidebar) {
    cartIcon.addEventListener('click', toggleCart);
    closeCart.addEventListener('click', closeCartSidebar);
    overlay.addEventListener('click', closeCartSidebar);
    checkoutBtn.addEventListener('click', checkout);
}


function toggleCart() {
    cartSidebar.classList.toggle('open');
    overlay.classList.toggle('active');
    document.body.style.overflow = cartSidebar.classList.contains('open') ? 'hidden' : 'auto';
}

function closeCartSidebar() {
    cartSidebar.classList.remove('open');
    overlay.classList.remove('active');
    document.body.style.overflow = 'auto';
}

function addToCartFromModal(itemDetails) {
    const item = {
        id: Date.now().toString(),
        name: itemDetails.name,
        basePrice: itemDetails.basePrice,
        toppings: itemDetails.toppings || [],
        toppingsTotal: itemDetails.toppingsTotal || 0,
        quantity: itemDetails.quantity,
        instructions: itemDetails.instructions || '',
        image: itemDetails.image,
        totalPrice: itemDetails.totalPrice
    };
    
    cart.items.push(item);
    updateCart();
    
    const toast = new bootstrap.Toast(document.getElementById('cartToast'));
    toast.show();
    
    const modalElement = document.querySelector('.modal.show');
    if (modalElement) {
        const modal = bootstrap.Modal.getInstance(modalElement);
        modal.hide();
    }
    
    toggleCart();
}

function updateCart() {
    cartItems.innerHTML = '';
    

    cart.subtotal = 0;
    

    if (cart.items.length === 0) {
        cartItems.appendChild(emptyCartMessage);
        emptyCartMessage.style.display = 'block';
    } else {
        emptyCartMessage.style.display = 'none';
        
        cart.items.forEach((item, index) => {
            cart.subtotal += item.totalPrice;
            
            const cartItemElement = document.createElement('div');
            cartItemElement.className = 'cart-item';
            cartItemElement.innerHTML = `
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <h5>${item.name}</h5>
                    <p class="mb-1">Base Price: Rs. ${item.basePrice}</p>
                    ${item.toppings.length > 0 ? `<p class="mb-1">Toppings: ${item.toppings.join(', ')}</p>` : ''}
                    ${item.instructions ? `<p class="mb-1"><small>Instructions: ${item.instructions}</small></p>` : ''}
                    <div class="item-quantity mt-2">
                        <div class="quantity-btn" onclick="changeCartItemQuantity(${index}, -1)">-</div>
                        <span>${item.quantity}</span>
                        <div class="quantity-btn" onclick="changeCartItemQuantity(${index}, 1)">+</div>
                        <span class="ms-3 fw-bold">Rs. ${item.totalPrice.toFixed(2)}</span>
                        <button class="remove-btn ms-3" onclick="removeCartItem(${index})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            `;
            
            cartItems.appendChild(cartItemElement);
        });
    }
    
    const totalItems = cart.items.reduce((total, item) => total + item.quantity, 0);
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
    
    if (subtotalEl) subtotalEl.textContent = `Rs. ${cart.subtotal.toFixed(2)}`;
    if (deliveryEl) deliveryEl.textContent = `Rs. ${cart.delivery.toFixed(2)}`;
    
    const tax = cart.subtotal * cart.taxRate;
    if (taxEl) taxEl.textContent = `Rs. ${tax.toFixed(2)}`;
    
    const grandTotal = cart.subtotal + cart.delivery + tax;
    if (grandTotalEl) grandTotalEl.textContent = `Rs. ${grandTotal.toFixed(2)}`;
}

function changeCartItemQuantity(index, change) {
    if (cart.items[index]) {
        cart.items[index].quantity += change;
        
        if (cart.items[index].quantity < 1) {
            cart.items.splice(index, 1);
        } else {
            const basePrice = cart.items[index].basePrice;
            const toppingsTotal = cart.items[index].toppingsTotal;
            cart.items[index].totalPrice = (basePrice + toppingsTotal) * cart.items[index].quantity;
        }
        
        updateCart();
    }
}

function removeCartItem(index) {
    if (cart.items[index]) {
        cart.items.splice(index, 1);
        updateCart();
    }
}

function checkout() {
    if (cart.items.length === 0) {
        alert('Your cart is empty. Please add items before checkout.');
        return;
    }
    
    alert('Thank you for your order! Your food will be delivered soon.');
    cart.items = [];
    updateCart();
    closeCartSidebar();
}


updateCart();






const contactForm = document.getElementById('contact-form');
const customAlert = document.getElementById('customAlert');
const closeAlert = document.getElementById('closeAlert');

// Show modal centered on form submit
contactForm.addEventListener('submit', function(event) {
  event.preventDefault();
  customAlert.classList.add('show');
});

// Close modal
closeAlert.addEventListener('click', function() {
  customAlert.classList.remove('show');
  setTimeout(() => contactForm.reset(), 300);
});

// Close modal when clicking outside content
customAlert.addEventListener('click', function(e) {
  if (e.target === customAlert) {
    customAlert.classList.remove('show');
    setTimeout(() => contactForm.reset(), 300);
  }
});


// --- 1. ПЕРЕМИКАЧ ТЕМНОЇ ТА СВІТЛОЇ ТЕМИ (🌙 / ☀️) ---
function toggleLightDarkMode() {
    document.body.classList.toggle("light-theme");
    var isLight = document.body.classList.contains("light-theme");
    localStorage.setItem("jackbox_light_mode", isLight ? "1" : "0");
    
    var modeBtn = document.getElementById("mode-btn");
    if (modeBtn) {
        modeBtn.textContent = isLight ? "☀️" : "🌙";
    }
}

if (localStorage.getItem("jackbox_light_mode") === "1") {
    document.body.classList.add("light-theme");
}
var initModeBtn = document.getElementById("mode-btn");
if (initModeBtn) {
    initModeBtn.textContent = document.body.classList.contains("light-theme") ? "☀️" : "🌙";
}

// --- 2. ЛОГІКА ЗМІНИ АКЦЕНТНОГО КОЛЬОРУ ---
var themes = [
    { name: "Блакитний", color: "#38bdf8", glow: "rgba(56, 189, 248, 0.25)" },
    { name: "Смарагдовий", color: "#34d399", glow: "rgba(52, 211, 153, 0.25)" },
    { name: "Фіолетовий", color: "#a855f7", glow: "rgba(168, 85, 247, 0.25)" },
    { name: "Бурштиновий", color: "#fbbf24", glow: "rgba(251, 191, 36, 0.25)" },
    { name: "Рожевий", color: "#f43f5e", glow: "rgba(244, 63, 94, 0.25)" }
];

var currentThemeIndex = parseInt(localStorage.getItem("jackbox_theme_index")) || 0;

function applyTheme(index) {
    var theme = themes[index];
    document.documentElement.style.setProperty("--accent", theme.color);
    document.documentElement.style.setProperty("--accent-glow", theme.glow);
    
    var themeNameEl = document.getElementById("theme-name");
    if (themeNameEl) {
        themeNameEl.textContent = theme.name;
    }
}

function cycleAccentColor() {
    currentThemeIndex = (currentThemeIndex + 1) % themes.length;
    localStorage.setItem("jackbox_theme_index", currentThemeIndex);
    applyTheme(currentThemeIndex);
}

applyTheme(currentThemeIndex);

// --- 3. ЛОГІКА КОШИКА + ЛІЧИЛЬНИК ---
var cart = JSON.parse(localStorage.getItem("jackbox_cart")) || [];

function saveCart() {
    localStorage.setItem("jackbox_cart", JSON.stringify(cart));
}

function addToCart(gameName) {
    if (cart.includes(gameName)) {
        alert("Ця гра вже додана до твого кошика!");
        return;
    }
    
    cart.push(gameName);
    saveCart();
    updateCartUI();
}

function removeFromCart(gameName) {
    var index = cart.indexOf(gameName);
    if (index > -1) {
        cart.splice(index, 1);
    }
    saveCart();
    updateCartUI();
}

function updateCartUI() {
    var cartItemsContainer = document.getElementById("cart-items");
    var cartTitle = document.querySelector(".cart-box h3");

    if (cartTitle) {
        cartTitle.textContent = "🛒 Твій Кошик ігор (" + cart.length + ")";
    }

    if (cartItemsContainer) {
        cartItemsContainer.innerHTML = "";

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<li class="empty-cart">Кошик поки що порожній</li>';
        } else {
            cart.forEach(function(game) {
                var li = document.createElement("li");
                li.innerHTML = '<span>🎮 ' + game + '</span> <button class="remove-btn" onclick="removeFromCart(\'' + game + '\')">❌</button>';
                cartItemsContainer.appendChild(li);
            });
        }
    }
}

updateCartUI();

// --- 4. ЕФЕКТ ПАДІННЯ СНІГУ ---
function startSnowfall() {
    var style = document.createElement("style");
    style.innerHTML = `
        .snowflake {
            position: fixed;
            top: -20px;
            color: #ffffff;
            text-shadow: 0 0 4px rgba(0, 0, 0, 0.3);
            user-select: none;
            pointer-events: none;
            z-index: 9999;
            animation: fall linear forwards;
        }
        body.light-theme .snowflake {
            color: #38bdf8;
            text-shadow: none;
        }
        @keyframes fall {
            to {
                transform: translateY(105vh) rotate(360deg);
            }
        }
    `;
    document.head.appendChild(style);

    var snowSymbols = ["❄", "❅", "❆", "•"];

    setInterval(function() {
        var flake = document.createElement("div");
        flake.className = "snowflake";
        flake.textContent = snowSymbols[Math.floor(Math.random() * snowSymbols.length)];
        
        var size = Math.random() * 12 + 10;
        var startPos = Math.random() * window.innerWidth;
        var duration = Math.random() * 5 + 5;
        var opacity = Math.random() * 0.5 + 0.3;

        flake.style.left = startPos + "px";
        flake.style.fontSize = size + "px";
        flake.style.opacity = opacity;
        flake.style.animationDuration = duration + "s";

        document.body.appendChild(flake);

        setTimeout(function() {
            flake.remove();
        }, duration * 1000);
    }, 300);
}

startSnowfall();

// --- 5. ЖИВИЙ ПОШУК ТА ШВИДКІ ФІЛЬТРИ В КАТАЛОЗІ ---
function filterGames() {
    var searchInput = document.getElementById("game-search");
    var clearBtn = document.getElementById("clear-search");
    var noResults = document.getElementById("no-results");
    if (!searchInput) return;

    var query = searchInput.value.toLowerCase().trim();
    if (clearBtn) {
        clearBtn.style.display = query.length > 0 ? "block" : "none";
    }

    var cards = document.querySelectorAll(".shop-item");
    var visibleCount = 0;

    cards.forEach(function(card) {
        var title = card.querySelector(".game-title").textContent.toLowerCase();
        var text = card.querySelector(".game-text").textContent.toLowerCase();

        if (title.includes(query) || text.includes(query)) {
            card.style.display = "flex";
            visibleCount++;
        } else {
            card.style.display = "none";
        }
    });

    if (noResults) {
        noResults.style.display = visibleCount === 0 ? "block" : "none";
    }
}

function quickFilter(keyword, btnElement) {
    var searchInput = document.getElementById("game-search");
    if (searchInput) {
        searchInput.value = keyword;
    }

    document.querySelectorAll(".tag-btn").forEach(function(btn) {
        btn.classList.remove("active");
    });
    if (btnElement) {
        btnElement.classList.add("active");
    }

    filterGames();
}

function resetSearch() {
    var firstTag = document.querySelector(".tag-btn");
    quickFilter("", firstTag);
}

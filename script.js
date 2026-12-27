const navbar = document.getElementById("navbar");
const openButton = document.getElementById("bar");
const closeButton = document.getElementById("mobile-close");
const menuOverlay = document.getElementById("menu-overlay");
const tabletQuery = window.matchMedia("(max-width: 1024px)");

function setMenu(open) {
    if (!navbar || !openButton) {
        return;
    }

    navbar.classList.toggle("active", open);
    document.body.classList.toggle("menu-open", open);
    openButton.setAttribute("aria-expanded", open ? "true" : "false");
    openButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");

    if (menuOverlay) {
        menuOverlay.classList.toggle("active", open);
        menuOverlay.setAttribute("aria-hidden", open ? "false" : "true");
    }
}

if (openButton) {
    openButton.addEventListener("click", function () {
        setMenu(true);
    });
}

if (closeButton) {
    closeButton.addEventListener("click", function (event) {
        event.preventDefault();
        setMenu(false);
    });
}

if (menuOverlay) {
    menuOverlay.addEventListener("click", function () {
        setMenu(false);
    });
}

if (navbar) {
    const links = navbar.querySelectorAll("a");

    for (let index = 0; index < links.length; index += 1) {
        if (links[index].closest("#mobile-close")) {
            continue;
        }

        links[index].addEventListener("click", function () {
            setMenu(false);
        });
    }
}

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        setMenu(false);
    }
});

if (typeof tabletQuery.addEventListener === "function") {
    tabletQuery.addEventListener("change", function (event) {
        if (!event.matches) {
            setMenu(false);
        }
    });
} else {
    tabletQuery.addListener(function (event) {
        if (!event.matches) {
            setMenu(false);
        }
    });
}

const cartDialog = document.getElementById("cart-dialog");
const cartItemsList = document.getElementById("cart-items");
const cartEmptyMessage = document.getElementById("cart-empty");
const cartTotal = document.getElementById("cart-total");
const cartMessage = document.getElementById("cart-message");
const placeOrderButton = document.getElementById("place-order");
const cart = new Map();
const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
});

function renderCart() {
    if (!cartItemsList || !cartTotal || !cartEmptyMessage || !placeOrderButton) {
        return;
    }

    cartItemsList.replaceChildren();
    let total = 0;
    let itemCount = 0;

    cart.forEach(function (item, key) {
        const lineTotal = item.price * item.quantity;
        total += lineTotal;
        itemCount += item.quantity;

        const row = document.createElement("li");
        const description = document.createElement("span");
        const removeButton = document.createElement("button");

        description.textContent = item.title + " × " + item.quantity + " — " + inrFormatter.format(lineTotal);
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        removeButton.setAttribute("aria-label", "Remove " + item.title + " from cart");
        removeButton.addEventListener("click", function () {
            cart.delete(key);
            renderCart();
        });

        row.append(description, removeButton);
        cartItemsList.appendChild(row);
    });

    cartTotal.textContent = inrFormatter.format(total);
    cartEmptyMessage.hidden = itemCount > 0;
    placeOrderButton.disabled = itemCount === 0;

    document.querySelectorAll(".cart-count").forEach(function (count) {
        count.textContent = String(itemCount);
    });
}

document.querySelectorAll("#product1 .pro > a").forEach(function (button) {
    const product = button.closest(".pro");
    const titleElement = product && product.querySelector(".des h5");
    const priceElement = product && product.querySelector(".des h4");

    if (!product || !titleElement || !priceElement) {
        return;
    }

    const image = product.querySelector("img");
    const title = titleElement.textContent.trim();
    const price = Number(priceElement.textContent.replace(/[^0-9.]/g, ""));
    const key = image ? image.getAttribute("src") : title;
    const imageName = image ? image.getAttribute("src").split("/").pop() : "";
    const itemTitle = imageName ? title + " (" + imageName + ")" : title;

    button.setAttribute("href", "#");
    button.setAttribute("aria-label", "Add " + itemTitle + " to cart");
    button.addEventListener("click", function (event) {
        event.preventDefault();
        const existingItem = cart.get(key);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.set(key, { title: itemTitle, price: price, quantity: 1 });
        }

        renderCart();
    });
});

document.querySelectorAll(".cart-link").forEach(function (link) {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        renderCart();
        if (cartDialog && typeof cartDialog.showModal === "function") {
            cartDialog.showModal();
        }
    });
});

document.querySelectorAll("#hero button, #banner button, #sm-banner button").forEach(function (button) {
    button.addEventListener("click", function () {
        const products = document.getElementById("product1");
        if (products) {
            products.scrollIntoView({ block: "start" });
        }
    });
});

if (cartDialog) {
    const closeCartButton = cartDialog.querySelector(".cart-close");

    if (closeCartButton) {
        closeCartButton.addEventListener("click", function () {
            cartDialog.close();
        });
    }
}

if (placeOrderButton) {
    placeOrderButton.addEventListener("click", function () {
        if (cart.size === 0) {
            return;
        }

        const orderLines = [];
        let total = 0;

        cart.forEach(function (item) {
            orderLines.push("- " + item.quantity + " x " + item.title + " (" + inrFormatter.format(item.price) + ")");
            total += item.price * item.quantity;
        });

        const message = [
            "Hello, I would like to place an order:",
            "",
            orderLines.join("\n"),
            "",
            "Total: " + inrFormatter.format(total),
            "Please confirm availability and delivery details."
        ].join("\n");
        const orderUrl = "https://wa.me/918457802263?text=" + encodeURIComponent(message);
        const orderWindow = window.open(orderUrl, "_blank");

        if (orderWindow) {
            orderWindow.opener = null;
            if (cartMessage) {
                cartMessage.textContent = "WhatsApp opened with your order details. Review and send the message to place your order.";
            }
        } else if (cartMessage) {
            cartMessage.textContent = "Your browser blocked the new tab. Allow pop-ups and try again.";
        }
    });
}

const newsletterForm = document.getElementById("newsletter-form");
const newsletterMessage = document.getElementById("newsletter-message");

if (newsletterForm && newsletterMessage) {
    newsletterForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const emailInput = newsletterForm.querySelector('input[type="email"]');
        const email = emailInput ? emailInput.value.trim().toLowerCase() : "";

        if (!email) {
            newsletterMessage.textContent = "Enter a valid email address.";
            return;
        }

        try {
            const storedSignups = window.localStorage.getItem("cara-newsletter-signups");
            const signups = storedSignups ? JSON.parse(storedSignups) : [];

            if (!Array.isArray(signups) || !signups.every(function (entry) {
                return typeof entry === "string";
            })) {
                throw new Error("Stored newsletter signups are invalid.");
            }

            if (!signups.includes(email)) {
                signups.push(email);
                window.localStorage.setItem("cara-newsletter-signups", JSON.stringify(signups));
            }

            newsletterMessage.textContent = "Email saved on this device. Newsletter delivery is not connected yet.";
            newsletterForm.reset();
        } catch (error) {
            newsletterMessage.textContent = "Could not save your signup in this browser. Please try again.";
            console.error("Newsletter signup could not be saved:", error);
        }
    });
}

renderCart();
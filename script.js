const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector(".main-nav");
const quoteForm = document.querySelector("#quote-form");
const formStatus = document.querySelector(".form-status");
const designOption = document.querySelector("#design-option");
const fileField = document.querySelector("#file-field");
const GOOGLE_SHEETS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxPUj4pWyCXkcH6GGj_5r-pD0h8LybR3ZrrK8zZBGj3npz-LG2GGmzyNh20f7H19cHZuA/exec";

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open menu");
    });
  });
}

if (designOption && fileField) {
  designOption.addEventListener("change", () => {
    fileField.hidden = designOption.value !== "I have a 3D file";
  });
}

if (quoteForm && formStatus) {
  const projectMessage = quoteForm.elements.namedItem("message");
  const requestedOrder = sessionStorage.getItem("requested-order");
  const submitButton = quoteForm.querySelector(".quote-submit");
  const sheetsFrame = document.querySelector(".sheets-response");
  if (requestedOrder && projectMessage) {
    projectMessage.value = `I'd like to request these ready-made prints:\n${requestedOrder}\n\n${projectMessage.value}`;
    sessionStorage.removeItem("requested-order");
  }

  let pendingSubmission = null;
  window.addEventListener("message", (event) => {
    if (!sheetsFrame || event.source !== sheetsFrame.contentWindow || !pendingSubmission) return;
    if (!event.data || event.data.type !== "aaa-prints-quote") return;

    window.clearTimeout(pendingSubmission.timeout);
    pendingSubmission.transportForm.remove();
    submitButton.disabled = false;
    submitButton.innerHTML = 'Request a quote <span>↗</span>';

    if (event.data.status === "success") {
      const name = new FormData(quoteForm).get("name").trim();
      formStatus.textContent = `Thanks, ${name}. Your quote request was added to our Google Sheet.`;
      quoteForm.reset();
      if (fileField) fileField.hidden = false;
    } else {
      formStatus.textContent = event.data.message || "We couldn't save your request. Please try again.";
    }
    pendingSubmission = null;
  });

  quoteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!GOOGLE_SHEETS_WEB_APP_URL) {
      formStatus.textContent = "The quote form isn't connected yet. Please try again later.";
      return;
    }
    if (pendingSubmission) return;

    const transportForm = document.createElement("form");
    transportForm.method = "post";
    transportForm.action = GOOGLE_SHEETS_WEB_APP_URL;
    transportForm.target = "sheets-response";
    transportForm.hidden = true;

    for (const [name, value] of new FormData(quoteForm)) {
      if (value instanceof File) continue;
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      transportForm.append(input);
    }

    document.body.append(transportForm);
    submitButton.disabled = true;
    submitButton.textContent = "Sending request...";
    formStatus.textContent = "Sending your request securely to our quote sheet...";
    const timeout = window.setTimeout(() => {
      if (!pendingSubmission) return;
      pendingSubmission.transportForm.remove();
      pendingSubmission = null;
      submitButton.disabled = false;
      submitButton.innerHTML = 'Request a quote <span>↗</span>';
      formStatus.textContent = "We couldn't confirm that your request was saved. Check with us before submitting it again.";
    }, 45000);
    pendingSubmission = { transportForm, timeout };
    transportForm.submit();
  });
}

document.querySelectorAll(".year, #year").forEach((year) => {
  year.textContent = new Date().getFullYear();
});

const cartPanel = document.querySelector("#cart-panel");
const cartBackdrop = document.querySelector("#cart-backdrop");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTriggerCount = document.querySelector("#cart-trigger-count");
const cartTotal = document.querySelector("#cart-total");

if (cartPanel && cartItems && cartCount && cartTriggerCount && cartTotal) {
  const cart = new Map();
  const openCart = () => {
    cartPanel.classList.add("open");
    cartBackdrop.classList.add("visible");
    cartPanel.setAttribute("aria-hidden", "false");
  };
  const closeCart = () => {
    cartPanel.classList.remove("open");
    cartBackdrop.classList.remove("visible");
    cartPanel.setAttribute("aria-hidden", "true");
  };

  const renderCart = () => {
    cartItems.replaceChildren();
    let count = 0;
    let total = 0;
    cart.forEach((item, name) => {
      count += item.quantity;
      total += item.price * item.quantity;
      const row = document.createElement("div");
      row.className = "cart-item";
      const info = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = name;
      const price = document.createElement("span");
      price.textContent = `$${item.price} each`;
      info.append(title, price);
      const controls = document.createElement("div");
      controls.className = "quantity-controls";
      const minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "−";
      minus.setAttribute("aria-label", `Remove one ${name}`);
      minus.addEventListener("click", () => {
        item.quantity -= 1;
        if (item.quantity === 0) cart.delete(name);
        renderCart();
      });
      const quantity = document.createElement("span");
      quantity.textContent = String(item.quantity);
      const plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      plus.setAttribute("aria-label", `Add one ${name}`);
      plus.addEventListener("click", () => {
        item.quantity += 1;
        renderCart();
      });
      controls.append(minus, quantity, plus);
      row.append(info, controls);
      cartItems.append(row);
    });
    if (count === 0) {
      const empty = document.createElement("p");
      empty.className = "cart-empty";
      empty.textContent = "Your cart is waiting for something useful.";
      cartItems.append(empty);
    }
    cartCount.textContent = String(count);
    cartTriggerCount.textContent = String(count);
    cartTotal.textContent = `$${total}`;
  };

  document.querySelectorAll(".add-to-cart").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.dataset.product;
      const price = Number(button.dataset.price);
      const item = cart.get(name) ?? { price, quantity: 0 };
      item.quantity += 1;
      cart.set(name, item);
      renderCart();
      openCart();
    });
  });

  document.querySelector("#cart-trigger").addEventListener("click", openCart);
  document.querySelector(".cart-close").addEventListener("click", closeCart);
  cartBackdrop.addEventListener("click", closeCart);
  document.querySelector(".cart-request").addEventListener("click", () => {
    const order = Array.from(cart, ([name, item]) => `${item.quantity} × ${name} — $${item.price * item.quantity}`).join("\n");
    if (order) sessionStorage.setItem("requested-order", `${order}\nSubtotal: $${Array.from(cart.values()).reduce((sum, item) => sum + item.price * item.quantity, 0)}`);
  });

  renderCart();
}

// Base API URL
const API_BASE = "";

// Wait until page loads
document.addEventListener("DOMContentLoaded", () => {

  // ===== AUTH CHECK =====
  const username = localStorage.getItem("username");

  if (!username) {
    alert("Please sign in first to place an order. If you don't have an account, please sign up.");
    window.location.href = "index.html";
    return;
  }

  // Pre-fill customer name from logged-in user
  const nameField = document.getElementById("name");
  if (nameField && username) {
    nameField.value = username;
  }

  // ===== LOAD PRODUCTS FROM DATABASE =====
  const productSelect = document.getElementById("product_id");
  const urlParams = new URLSearchParams(window.location.search);
  const productParam = urlParams.get("product");

  fetch(`${API_BASE}/products`)
    .then(res => res.json())
    .then(products => {
      productSelect.innerHTML = '<option value="" disabled selected>Select Product</option>';
      products.forEach(p => {
        const option = document.createElement("option");
        option.value = p.id;
        option.textContent = `${p.name} (${p.size}) - Rs.${Math.round(p.price)} per pack`;
        productSelect.appendChild(option);
      });

      // Pre-select product from URL parameter
      if (productParam) {
        productSelect.value = productParam;
      }
    })
    .catch(err => {
      console.error("Failed to load products:", err);
      productSelect.innerHTML = `
        <option value="" disabled selected>Select Product</option>
        <option value="1">Big Round Leaf Plate</option>
        <option value="2">Small Round Leaf Plate</option>
        <option value="3">Bowl Leaf Plate</option>
      `;
      if (productParam) {
        productSelect.value = productParam;
      }
    });

  // ===== ORDER FORM SUBMISSION =====
  const form = document.getElementById("orderForm");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const product_id = document.getElementById("product_id").value;
    const quantity = document.getElementById("quantity").value;
    const customer_name = document.getElementById("name").value;
    const phone = document.getElementById("phone").value;

    if (!product_id || !quantity || !customer_name || !phone) {
      alert("Please fill all required fields");
      return;
    }

    const submitBtn = document.getElementById("submitBtn");
    submitBtn.disabled = true;
    submitBtn.textContent = "Placing Order...";

    try {
      const response = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          product_id: parseInt(product_id),
          quantity: parseInt(quantity),
          customer_name,
          phone
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        form.style.display = "none";
        document.getElementById("order-success").style.display = "block";
      } else {
        alert(data.message || "Failed to place order");
        submitBtn.disabled = false;
        submitBtn.textContent = "Place Order";
      }

    } catch (error) {
      console.error("Order error:", error);
      alert("Something went wrong. Please try again.");
      submitBtn.disabled = false;
      submitBtn.textContent = "Place Order";
    }
  });

});

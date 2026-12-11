// ===============================================
// Personal Income and Expense Tracker - script.js
// ===============================================

// ---------- 1. Get elements from the HTML ----------
const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const formError = document.getElementById("form-error");

const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const balanceEl = document.getElementById("balance");

const searchInput = document.getElementById("search");
const filterSelect = document.getElementById("filter");
const transactionList = document.getElementById("transaction-list");
const emptyMessage = document.getElementById("empty-message");

// ---------- 2. Data ----------
// All transactions are stored in this array.
// Each transaction is an object: { id, description, amount, type, category, date }
// We load saved data from LocalStorage; if nothing is saved, we start with an empty array.
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// ---------- 3. Helper functions ----------

// Save the transactions array to LocalStorage (it only stores text, so we use JSON.stringify)
const saveTransactions = () => {
  localStorage.setItem("transactions", JSON.stringify(transactions));
};

// Format a number like 500 as ₹500.00
const formatMoney = (number) => {
  return `₹${number.toFixed(2)}`;
};

// Stop special characters in the description from being treated as HTML
const escapeHtml = (text) => {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
};

// Set the date input to today's date by default
const setTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  dateInput.value = `${year}-${month}-${day}`;
};

// ---------- 4. Validation ----------
// Returns an error message (text) if something is wrong, or "" if everything is fine.
const validateForm = (description, amount, type, category, date) => {
  if (description === "") {
    return "Please enter a description.";
  }
  if (amountInput.value === "" || isNaN(amount)) {
    return "Please enter an amount.";
  }
  if (amount <= 0) {
    return "Amount must be a positive number (greater than 0).";
  }
  if (type === "") {
    return "Please select a type (Income or Expense).";
  }
  if (category === "") {
    return "Please select a category.";
  }
  if (date === "") {
    return "Please select a date.";
  }
  return "";
};

// ---------- 5. Summary (totals and balance) ----------
const updateSummary = () => {
  // filter() picks only income items, reduce() adds up their amounts
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = totalIncome - totalExpense;

  totalIncomeEl.textContent = formatMoney(totalIncome);
  totalExpenseEl.textContent = formatMoney(totalExpense);
  balanceEl.textContent = formatMoney(balance);
};

// ---------- 6. Search + filter ----------
// Returns only the transactions that match the search text AND the selected filter
const getVisibleTransactions = () => {
  const searchText = searchInput.value.trim().toLowerCase();
  const filterValue = filterSelect.value;

  return transactions.filter((item) => {
    const matchesType = filterValue === "all" || item.type === filterValue;
    const matchesSearch =
      item.description.toLowerCase().includes(searchText) ||
      item.category.toLowerCase().includes(searchText);
    return matchesType && matchesSearch;
  });
};

// ---------- 7. Show transactions on the page ----------
const renderTransactions = () => {
  const visible = getVisibleTransactions();

  // Clear the old list before drawing again
  transactionList.innerHTML = "";

  // Show a friendly message if there is nothing to display
  if (visible.length === 0) {
    emptyMessage.style.display = "block";
    emptyMessage.textContent =
      transactions.length === 0
        ? "No transactions yet. Add your first one above!"
        : "No transactions match your search or filter.";
    return;
  }
  emptyMessage.style.display = "none";

  // Create one <li> for each transaction
  visible.forEach((item) => {
    const li = document.createElement("li");
    li.className = `transaction-item ${item.type}`;

    // "+" for income, "-" for expense
    const sign = item.type === "income" ? "+" : "-";

    li.innerHTML = `
      <div class="transaction-info">
        <strong>${escapeHtml(item.description)}</strong><br>
        <small>${escapeHtml(item.category)} | ${item.date}</small>
      </div>
      <div class="transaction-right">
        <span class="amount-${item.type}">${sign}${formatMoney(item.amount)}</span>
        <button class="btn-delete" data-id="${item.id}" aria-label="Delete ${escapeHtml(item.description)}">Delete</button>
      </div>
    `;

    transactionList.appendChild(li);
  });
};

// Update everything on the screen
const updateScreen = () => {
  updateSummary();
  renderTransactions();
};

// ---------- 8. Add a transaction ----------
const addTransaction = (event) => {
  event.preventDefault(); // stop the page from reloading

  const description = descriptionInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;
  const date = dateInput.value;

  // Check the form first
  const errorMessage = validateForm(description, amount, type, category, date);
  if (errorMessage !== "") {
    formError.textContent = errorMessage;
    return; // stop here, do not add
  }
  formError.textContent = "";

  // Create the new transaction object
  const newTransaction = {
    id: Date.now(), // current time in milliseconds works as a simple unique id
    description: description,
    amount: amount,
    type: type,
    category: category,
    date: date,
  };

  transactions.push(newTransaction);
  saveTransactions();
  updateScreen();

  // Reset the form for the next entry
  form.reset();
  setTodayDate();
};

// ---------- 9. Delete a transaction ----------
const deleteTransaction = (id) => {
  // Keep every transaction except the one with this id
  transactions = transactions.filter((item) => item.id !== id);
  saveTransactions();
  updateScreen();
};

// ---------- 10. Event listeners ----------
form.addEventListener("submit", addTransaction);

// Search and filter update the list while the user types or changes the option
searchInput.addEventListener("input", renderTransactions);
filterSelect.addEventListener("change", renderTransactions);

// One listener on the whole list handles every Delete button
// (this is called event delegation; the buttons are created later by JavaScript)
transactionList.addEventListener("click", (event) => {
  if (event.target.classList.contains("btn-delete")) {
    const id = Number(event.target.dataset.id);
    deleteTransaction(id);
  }
});

// ---------- 11. Start the app ----------
setTodayDate();
updateScreen();

"use strict";

const STORAGE_KEY = "spendwise-expenses";
const CATEGORIES = ["Food", "Coffee", "Transport", "Entertainment", "Shopping", "Bills", "Other"];
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const dateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

const expenseList = document.querySelector("#expense-list");
const emptyState = document.querySelector("#empty-state");
const filterSelect = document.querySelector("#category-filter");
const expenseDialog = document.querySelector("#expense-dialog");
const expenseForm = document.querySelector("#expense-form");
const toast = document.querySelector("#toast");
const formError = document.querySelector("#form-error");
let toastTimeout;
let expenses = loadExpenses();

function createStartingExpenses() {
  const date = localDateString(new Date());
  return [
    { id: "starter-food", name: "Food", amount: 150, category: "Food", date },
    { id: "starter-coffee", name: "Coffee", amount: 150, category: "Coffee", date },
    { id: "starter-transport", name: "Transport", amount: 20, category: "Transport", date },
    { id: "starter-entertainment", name: "Entertainment", amount: 100, category: "Entertainment", date },
    { id: "starter-transaction", name: "Transaction", amount: 50, category: "Other", date }
  ];
}

function isExpense(value) {
  return value !== null
    && typeof value === "object"
    && typeof value.id === "string"
    && typeof value.name === "string"
    && Number.isFinite(value.amount)
    && value.amount > 0
    && CATEGORIES.includes(value.category)
    && typeof value.date === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(value.date)
    && localDateString(new Date(`${value.date}T00:00:00`)) === value.date;
}

function loadExpenses() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      const startingExpenses = createStartingExpenses();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(startingExpenses));
      return startingExpenses;
    }

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(isExpense)) {
      showToast("Saved expense data is invalid. Add a new expense to start fresh.");
      return [];
    }
    return parsed;
  } catch (error) {
    showToast("Your browser couldn't read saved expenses. Check storage permissions.");
    return createStartingExpenses();
  }
}

function saveExpenses(nextExpenses) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextExpenses));
    expenses = nextExpenses;
    return true;
  } catch (error) {
    showToast("Couldn't save this change. Check your browser's storage settings.");
    return false;
  }
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 4000);
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isCurrentMonth(dateString, now) {
  const date = new Date(`${dateString}T00:00:00`);
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}

function renderSummary() {
  const now = new Date();
  const thisMonth = expenses.filter((expense) => isCurrentMonth(expense.date, now));
  const total = thisMonth.reduce((sum, expense) => sum + expense.amount, 0);

  document.querySelector("#month-total").textContent = currency.format(total);
  document.querySelector("#transaction-count").textContent = String(thisMonth.length);
  document.querySelector("#average-total").textContent = currency.format(thisMonth.length ? total / thisMonth.length : 0);
  document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(now);
  document.querySelector("#breakdown-month").textContent = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric"
  }).format(now);

  renderBreakdown(thisMonth, total);
}

function renderBreakdown(thisMonth, total) {
  const breakdown = document.querySelector("#category-breakdown");
  const empty = document.querySelector("#breakdown-empty");
  breakdown.replaceChildren();

  const amounts = new Map();
  thisMonth.forEach((expense) => {
    amounts.set(expense.category, (amounts.get(expense.category) || 0) + expense.amount);
  });
  const categories = [...amounts.entries()].sort((first, second) => second[1] - first[1]);
  empty.hidden = categories.length > 0;

  categories.forEach(([category, amount]) => {
    const item = document.createElement("div");
    item.className = "category-item";

    const line = document.createElement("div");
    line.className = "category-line";
    const name = document.createElement("span");
    name.className = "category-name";
    name.textContent = category;
    const value = document.createElement("span");
    value.className = "category-value";
    value.textContent = currency.format(amount);
    line.append(name, value);

    const track = document.createElement("div");
    track.className = "progress-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", `${category} spending`);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    const fill = document.createElement("div");
    fill.className = "progress-fill";
    const percentage = total > 0 ? Math.min((amount / total) * 100, 100) : 0;
    fill.style.width = `${percentage}%`;
    track.setAttribute("aria-valuenow", String(Math.round(percentage)));
    track.append(fill);
    item.append(line, track);
    breakdown.append(item);
  });
}

function renderTransactions() {
  const selectedCategory = filterSelect.value;
  const visibleExpenses = expenses
    .filter((expense) => selectedCategory === "all" || expense.category === selectedCategory)
    .slice()
    .sort((first, second) => second.date.localeCompare(first.date) || second.id.localeCompare(first.id));

  expenseList.replaceChildren();
  emptyState.hidden = visibleExpenses.length > 0;
  emptyState.textContent = expenses.length === 0
    ? "No expenses here yet. Add your first expense to get started."
    : "No expenses match this category.";

  visibleExpenses.forEach((expense) => {
    const row = document.createElement("li");
    row.className = "expense-row";

    const name = document.createElement("span");
    name.className = "expense-description";
    name.textContent = expense.name;
    const category = document.createElement("span");
    category.className = "category-pill";
    category.textContent = expense.category;
    const date = document.createElement("time");
    date.className = "expense-date";
    date.dateTime = expense.date;
    date.textContent = dateFormatter.format(new Date(`${expense.date}T00:00:00`));
    const amount = document.createElement("span");
    amount.className = "expense-amount";
    amount.textContent = `−${currency.format(expense.amount)}`;
    const remove = document.createElement("button");
    remove.className = "delete-expense";
    remove.type = "button";
    remove.dataset.expenseId = expense.id;
    remove.setAttribute("aria-label", `Delete ${expense.name}`);
    remove.textContent = "×";
    row.append(name, category, date, amount, remove);
    expenseList.append(row);
  });
}

function render() {
  renderSummary();
  renderTransactions();
}

function openDialog() {
  formError.textContent = "";
  document.querySelector("#expense-date").value = localDateString(new Date());
  expenseDialog.showModal();
  document.querySelector("#expense-name").focus();
}

document.querySelectorAll(".heading-button").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    openDialog();
  });
});

document.querySelectorAll(".close-dialog").forEach((button) => {
  button.addEventListener("click", () => expenseDialog.close());
});

expenseDialog.addEventListener("click", (event) => {
  if (event.target === expenseDialog) expenseDialog.close();
});

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formError.textContent = "";

  const formData = new FormData(expenseForm);
  const name = String(formData.get("name")).trim();
  const amount = Number(formData.get("amount"));
  const category = String(formData.get("category"));
  const date = String(formData.get("date"));

  if (!name || name.length > 60 || !Number.isFinite(amount) || amount <= 0 || !CATEGORIES.includes(category) || !isExpense({ id: "validation", name, amount, category, date })) {
    formError.textContent = "Enter a description, a positive amount, and a valid date.";
    return;
  }

  const expense = {
    id: window.crypto && typeof window.crypto.randomUUID === "function" ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name,
    amount: Math.round(amount * 100) / 100,
    category,
    date
  };
  if (saveExpenses([...expenses, expense])) {
    expenseForm.reset();
    expenseDialog.close();
    render();
    showToast("Expense added.");
  }
});

expenseList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-expense-id]");
  if (!button) return;

  const nextExpenses = expenses.filter((expense) => expense.id !== button.dataset.expenseId);
  if (saveExpenses(nextExpenses)) {
    render();
    showToast("Expense removed.");
  }
});

filterSelect.addEventListener("change", renderTransactions);

render();

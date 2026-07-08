const expenseForm = document.getElementById("expenseForm");
const expenseIdInput = document.getElementById("expenseId");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const categorySelect = document.getElementById("category");
const cancelEditBtn = document.getElementById("cancelEdit");

const categoryForm = document.getElementById("categoryForm");
const categoryNameInput = document.getElementById("categoryName");
const categoryBudgetInput = document.getElementById("categoryBudget");

const heroTotal = document.getElementById("heroTotal");
const heroStatus = document.getElementById("heroStatus");

let expenses = [];
let categories = [];
let editingExpenseId = null;
let expenseSearch = "";
let expenseFilterCategory = "";

let categoryChart = null;
let trendChart = null;

const defaultCategories = [
  { id: 1, name: "Food", budget: 300 },
  { id: 2, name: "Transport", budget: 120 },
  { id: 3, name: "Bills", budget: 250 },
  { id: 4, name: "Fun", budget: 100 },
  { id: 5, name: "Other", budget: 150 }
];

function safeRead(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function saveData() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
  localStorage.setItem("categories", JSON.stringify(categories));
}

function formatCurrency(value) {
  return "$" + Number(value).toFixed(2);
}

function getMonthExpenses() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  return expenses.filter((exp) => {
    const d = new Date(exp.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });
}

function getCategorySpend(name) {
  return expenses.filter((exp) => exp.category === name)
    .reduce((sum, exp) => sum + Number(exp.amount), 0);
}

function updateCategorySelect() {
  categorySelect.innerHTML = "";
  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat.name;
    option.textContent = cat.name;
    categorySelect.appendChild(option);
  });
  if (categories.length > 0) categorySelect.value = categories[0].name;
}

function renderHero() {
  const monthExpenses = getMonthExpenses();
  const total = monthExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const totalBudget = categories.reduce((sum, cat) => sum + Number(cat.budget || 0), 0);

  heroTotal.textContent = formatCurrency(total);

  if (monthExpenses.length === 0) {
    heroStatus.textContent = "No expenses yet";
  } else if (totalBudget > 0 && total > totalBudget) {
    heroStatus.textContent = "Over budget";
  } else {
    heroStatus.textContent = "On track";
  }
}

function renderCategories() {
  const categoryList = document.getElementById("categoryList");
  categoryList.innerHTML = "";

  if (categories.length === 0) {
    categoryList.innerHTML = '<div class="empty-state">No categories yet.</div>';
    return;
  }

  categories.forEach((cat) => {
    const used = getCategorySpend(cat.name);
    const percent = cat.budget > 0 ? Math.min((used / cat.budget) * 100, 100) : 0;

    const card = document.createElement("div");
    card.className = "category-card";
    card.innerHTML = `
      <div class="category-top">
        <div>
          <strong>${cat.name}</strong>
          <div class="category-meta">Budget: ${formatCurrency(cat.budget)} • Used: ${formatCurrency(used)}</div>
        </div>
        <span class="pill">${used > cat.budget && cat.budget > 0 ? "Over Budget" : "On Track"}</span>
      </div>
      <div class="progress"><span style="width:${percent}%"></span></div>
      <div class="actions" style="margin-top:10px;">
        <button class="ghost-btn danger delete-category" data-name="${cat.name}">Delete</button>
      </div>
    `;
    categoryList.appendChild(card);
  });
}

function renderSummary() {
  const summary = document.getElementById("summary");
  const monthExpenses = getMonthExpenses();

  const total = monthExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const count = monthExpenses.length;
  const average = count > 0 ? total / count : 0;

  const totalBudget = categories.reduce((sum, cat) => sum + Number(cat.budget || 0), 0);
  const budgetLeft = totalBudget - total;

  summary.innerHTML = `
    <div class="summary-item">
      <p>Total Spent</p>
      <strong>${formatCurrency(total)}</strong>
    </div>
    <div class="summary-item">
      <p>Transactions</p>
      <strong>${count}</strong>
    </div>
    <div class="summary-item">
      <p>Average</p>
      <strong>${formatCurrency(average)}</strong>
    </div>
    <div class="summary-item">
      <p>Budget Left</p>
      <strong>${formatCurrency(budgetLeft)}</strong>
    </div>
  `;
}

function renderCategoryChart() {
  const monthExpenses = getMonthExpenses();
  const totals = {};
  monthExpenses.forEach((exp) => {
    totals[exp.category] = (totals[exp.category] || 0) + Number(exp.amount);
  });

  const labels = Object.keys(totals);
  const data = Object.values(totals);

  if (categoryChart) categoryChart.destroy();

  const ctx = document.getElementById("categoryChart").getContext("2d");
  categoryChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: ["#5b8cff", "#22c55e", "#f59e0b", "#f87171", "#8b5cf6", "#2dd4bf"]
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: "#f5f7fb" } } }
    }
  });
}

function getTrendData() {
  const labels = [];
  const values = [];

  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth();

    const total = expenses
      .filter((exp) => {
        const date = new Date(exp.date);
        return date.getFullYear() === year && date.getMonth() === month;
      })
      .reduce((sum, exp) => sum + Number(exp.amount), 0);

    labels.push(d.toLocaleString("default", { month: "short" }));
    values.push(total);
  }

  return { labels, values };
}

function renderTrendChart() {
  const { labels, values } = getTrendData();

  if (trendChart) trendChart.destroy();

  const ctx = document.getElementById("trendChart").getContext("2d");
  trendChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Monthly Spending",
        data: values,
        backgroundColor: "#5b8cff",
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: "#f5f7fb" } } },
      scales: {
        x: { ticks: { color: "#d7e5f8" } },
        y: { ticks: { color: "#d7e5f8" }, beginAtZero: true }
      }
    }
  });
}

function renderExpenseFilterOptions() {
  const filterSelect = document.getElementById("expenseFilterCategory");
  filterSelect.innerHTML = '<option value="">All categories</option>';

  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat.name;
    option.textContent = cat.name;
    filterSelect.appendChild(option);
  });

  if (expenseFilterCategory) filterSelect.value = expenseFilterCategory;
}

function renderExpenses() {
  const expenseList = document.getElementById("expenseList");

  const visibleExpenses = expenses.filter((exp) => {
    const matchesSearch = exp.description.toLowerCase().includes(expenseSearch.toLowerCase());
    const matchesCategory = expenseFilterCategory === "" || exp.category === expenseFilterCategory;
    return matchesSearch && matchesCategory;
  });

  if (visibleExpenses.length === 0) {
    expenseList.innerHTML = '<div class="empty-state">No matching expenses found.</div>';
    return;
  }

  expenseList.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Category</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${visibleExpenses.map((exp) => `
            <tr>
              <td>${exp.description}</td>
              <td>${formatCurrency(exp.amount)}</td>
              <td>${exp.date}</td>
              <td>${exp.category}</td>
              <td>
                <div class="actions">
                  <button class="small-btn edit edit-expense" data-id="${exp.id}">Edit</button>
                  <button class="small-btn delete delete-expense" data-id="${exp.id}">Delete</button>
                </div>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function resetForm() {
  expenseForm.reset();
  expenseIdInput.value = "";
  editingExpenseId = null;
  cancelEditBtn.style.display = "none";
  dateInput.value = new Date().toISOString().slice(0, 10);
  if (categories.length > 0) categorySelect.value = categories[0].name;
}

function startEdit(id) {
  const exp = expenses.find((item) => item.id === id);
  if (!exp) return;

  editingExpenseId = id;
  expenseIdInput.value = id;
  descriptionInput.value = exp.description;
  amountInput.value = exp.amount;
  dateInput.value = exp.date;
  categorySelect.value = exp.category;
  cancelEditBtn.style.display = "inline-block";
}

function renderAll() {
  updateCategorySelect();
  renderExpenseFilterOptions();
  renderHero();
  renderCategories();
  renderSummary();
  renderCategoryChart();
  renderTrendChart();
  renderExpenses();
}

expenseForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;
  const category = categorySelect.value;

  if (!description || !date || !category || amount <= 0) {
    alert("Please fill all fields correctly.");
    return;
  }

  const newExpense = { id: editingExpenseId || Date.now(), description, amount, date, category };

  if (editingExpenseId) {
    expenses = expenses.map((exp) => (exp.id === editingExpenseId ? newExpense : exp));
  } else {
    expenses.unshift(newExpense);
  }

  saveData();
  resetForm();
  renderAll();
});

cancelEditBtn.addEventListener("click", resetForm);

categoryForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = categoryNameInput.value.trim();
  const budget = Number(categoryBudgetInput.value);

  if (!name) return;

  const exists = categories.some((cat) => cat.name.toLowerCase() === name.toLowerCase());
  if (exists) {
    alert("Category already exists.");
    return;
  }

  categories.push({ id: Date.now(), name, budget: budget > 0 ? budget : 0 });
  saveData();
  categoryForm.reset();
  renderAll();
});

document.getElementById("categoryList").addEventListener("click", (e) => {
  const target = e.target.closest(".delete-category");
  if (!target) return;

  const name = target.getAttribute("data-name");

  categories = categories.filter((cat) => cat.name !== name);
  expenses = expenses.map((exp) =>
    exp.category === name ? { ...exp, category: "Uncategorized" } : exp
  );

  saveData();
  renderAll();
});

document.getElementById("expenseList").addEventListener("click", (e) => {
  const editButton = e.target.closest(".edit-expense");
  const deleteButton = e.target.closest(".delete-expense");

  if (editButton) {
    startEdit(Number(editButton.getAttribute("data-id")));
  }

  if (deleteButton) {
    const id = Number(deleteButton.getAttribute("data-id"));
    expenses = expenses.filter((exp) => exp.id !== id);
    saveData();
    renderAll();
  }
});

document.getElementById("expenseSearch").addEventListener("input", (e) => {
  expenseSearch = e.target.value;
  renderExpenses();
});

document.getElementById("expenseFilterCategory").addEventListener("change", (e) => {
  expenseFilterCategory = e.target.value;
  renderExpenses();
});

function init() {
  expenses = safeRead("expenses", []);
  categories = safeRead("categories", defaultCategories);

  if (!categories.some((cat) => cat.name === "Uncategorized")) {
    categories.unshift({ id: Date.now(), name: "Uncategorized", budget: 0 });
  }

  saveData();
  resetForm();
  renderAll();
}

init();
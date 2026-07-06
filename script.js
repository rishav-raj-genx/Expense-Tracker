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

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let categories = JSON.parse(localStorage.getItem("categories")) || [
  { id: 1, name: "Food", budget: 300 },
  { id: 2, name: "Transport", budget: 100 },
  { id: 3, name: "Bills", budget: 200 },
  { id: 4, name: "Fun", budget: 80 },
  { id: 5, name: "Other", budget: 150 },
  { id: 6, name: "Uncategorized", budget: 0 }
];

let editingExpenseId = null;

function saveData() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
  localStorage.setItem("categories", JSON.stringify(categories));
}

function updateCategorySelect() {
  categorySelect.innerHTML = "";
  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat.name;
    option.textContent = cat.name;
    categorySelect.appendChild(option);
  });
}

function getMonthExpenses() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  return expenses.filter((exp) => {
    const expDate = new Date(exp.date);
    return expDate.getFullYear() === year && expDate.getMonth() === month;
  });
}

function renderCategories() {
  const categoryList = document.getElementById("categoryList");
  categoryList.innerHTML = "";

  if (categories.length === 0) {
    categoryList.innerHTML = "<p>No categories yet.</p>";
    return;
  }

  categories.forEach((cat) => {
    const used = expenses
      .filter((exp) => exp.category === cat.name)
      .reduce((sum, exp) => sum + Number(exp.amount), 0);

    const percent = cat.budget > 0 ? Math.min((used / cat.budget) * 100, 100) : 0;
    const over = cat.budget > 0 && used > cat.budget;

    const item = document.createElement("div");
    item.className = "category-item";
    item.innerHTML = `
      <div>
        <strong>${cat.name}</strong><br>
        Budget: $${Number(cat.budget).toFixed(2)}<br>
        Used: $${used.toFixed(2)}
      </div>
      <div class="right">
        <span class="badge ${over ? "danger" : ""}">${over ? "Over Budget" : "On Track"}</span>
        <div class="bar">
          <div class="bar-fill" style="width:${percent}%"></div>
        </div>
        <button class="delete small" data-name="${cat.name}">Delete</button>
      </div>
    `;
    categoryList.appendChild(item);
  });
}

function renderSummary() {
  const summary = document.getElementById("summary");
  const monthExpenses = getMonthExpenses();

  const total = monthExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const count = monthExpenses.length;
  const average = count > 0 ? total / count : 0;

  const categoryTotals = {};
  monthExpenses.forEach((exp) => {
    categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + Number(exp.amount);
  });

  let topCategory = "None";
  let topAmount = 0;

  Object.entries(categoryTotals).forEach(([name, amount]) => {
    if (amount > topAmount) {
      topCategory = name;
      topAmount = amount;
    }
  });

  summary.innerHTML = `
    <div class="summary-grid">
      <div class="summary-card">
        <h3>Total</h3>
        <p>$${total.toFixed(2)}</p>
      </div>
      <div class="summary-card">
        <h3>Expenses</h3>
        <p>${count}</p>
      </div>
      <div class="summary-card">
        <h3>Average</h3>
        <p>$${average.toFixed(2)}</p>
      </div>
      <div class="summary-card">
        <h3>Top Category</h3>
        <p>${topCategory} ($${topAmount.toFixed(2)})</p>
      </div>
    </div>
  `;
}

function renderChart() {
  const chart = document.getElementById("chart");
  const monthExpenses = getMonthExpenses();
  const totals = {};

  monthExpenses.forEach((exp) => {
    totals[exp.category] = (totals[exp.category] || 0) + Number(exp.amount);
  });

  const categoryNames = Object.keys(totals);

  if (categoryNames.length === 0) {
    chart.innerHTML = "<p>No expense data for this month yet.</p>";
    return;
  }

  const max = Math.max(...Object.values(totals));

  chart.innerHTML = categoryNames
    .map((name) => {
      const amount = totals[name];
      const width = max > 0 ? (amount / max) * 100 : 0;

      return `
        <div class="chart-row">
          <div class="chart-label">${name}</div>
          <div class="bar">
            <div class="bar-fill" style="width:${width}%"></div>
          </div>
          <div class="chart-amount">$${amount.toFixed(2)}</div>
        </div>
      `;
    })
    .join("");
}

function renderExpenses() {
  const expenseList = document.getElementById("expenseList");

  if (expenses.length === 0) {
    expenseList.innerHTML = "<p>No expenses yet.</p>";
    return;
  }

  expenseList.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th>Amount</th>
          <th>Date</th>
          <th>Category</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
  `;

  const tbody = expenseList.querySelector("tbody");

  expenses.forEach((exp) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${exp.description}</td>
      <td>$${Number(exp.amount).toFixed(2)}</td>
      <td>${exp.date}</td>
      <td>${exp.category}</td>
      <td>
        <button class="edit" data-id="${exp.id}">Edit</button>
        <button class="delete" data-id="${exp.id}">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function resetForm() {
  expenseForm.reset();
  expenseIdInput.value = "";
  editingExpenseId = null;
  cancelEditBtn.style.display = "none";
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
  renderCategories();
  renderSummary();
  renderChart();
  renderExpenses();
}

expenseForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const newExpense = {
    id: editingExpenseId || Date.now(),
    description: descriptionInput.value.trim(),
    amount: Number(amountInput.value),
    date: dateInput.value,
    category: categorySelect.value
  };

  if (editingExpenseId) {
    expenses = expenses.map((exp) => (exp.id === editingExpenseId ? newExpense : exp));
  } else {
    expenses.push(newExpense);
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

  categories.push({
    id: Date.now(),
    name,
    budget: budget || 0
  });

  saveData();
  categoryForm.reset();
  renderAll();
});

document.getElementById("categoryList").addEventListener("click", (e) => {
  if (e.target.classList.contains("delete")) {
    const name = e.target.getAttribute("data-name");

    categories = categories.filter((cat) => cat.name !== name);
    expenses = expenses.map((exp) =>
      exp.category === name ? { ...exp, category: "Uncategorized" } : exp
    );

    saveData();
    renderAll();
  }
});

document.getElementById("expenseList").addEventListener("click", (e) => {
  if (e.target.classList.contains("edit")) {
    startEdit(Number(e.target.getAttribute("data-id")));
  }

  if (e.target.classList.contains("delete")) {
    const id = Number(e.target.getAttribute("data-id"));
    expenses = expenses.filter((exp) => exp.id !== id);
    saveData();
    renderAll();
  }
});

function init() {
  if (!categories.some((cat) => cat.name === "Uncategorized")) {
    categories.unshift({ id: 0, name: "Uncategorized", budget: 0 });
  }

  resetForm();
  renderAll();
}

init();
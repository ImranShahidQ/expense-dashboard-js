const form = document.getElementById("form");
const textInput = document.getElementById("text");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const dateInput = document.getElementById("date");
const categoryInput = document.getElementById("category");

const list = document.getElementById("list");
const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");

const chartCanvas = document.getElementById("chart");
const categoryCanvas = document.getElementById("categoryChart");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

let chart;
let categoryChart;

// ADD
form.addEventListener("submit", function (e) {
    e.preventDefault();

    const text = textInput.value.trim();
    const amount = +amountInput.value;
    const type = typeInput.value;

    if (!text || !amount) return;

    const finalAmount = type === "expense"
        ? -Math.abs(amount)
        : Math.abs(amount);

    transactions.push({
        id: Date.now(),
        text,
        amount: finalAmount,
        category: categoryInput.value,
        date: dateInput.value
    });

    save();
    update();
    form.reset();
});

// UPDATE UI
function update() {
    list.innerHTML = "";

    let income = 0;
    let expense = 0;

    transactions.forEach(t => {

        const li = document.createElement("li");

        li.innerHTML = `
            ${t.text} (${t.category})
            <span>${t.amount}</span>
            <button onclick="remove(${t.id})">❌</button>
        `;

        list.appendChild(li);

        if (t.amount > 0) income += t.amount;
        else expense += t.amount;
    });

    balanceEl.innerText = "$" + (income + expense);
    incomeEl.innerText = "$" + income;
    expenseEl.innerText = "$" + Math.abs(expense);

    updateChart(income, Math.abs(expense));
    updateCategoryChart(); // 🔥 important fix
}

// DELETE
function remove(id) {
    transactions = transactions.filter(t => t.id !== id);
    save();
    update();
}

// SAVE
function save() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// DOUGHNUT CHART
function updateChart(income, expense) {

    if (chart) chart.destroy();

    chart = new Chart(chartCanvas, {
        type: "doughnut",
        data: {
            labels: ["Income", "Expense"],
            datasets: [{
                data: [income, expense]
            }]
        },
        options: {
            maintainAspectRatio: false
        }
    });
}

// CATEGORY BAR CHART
function updateCategoryChart() {

    const categories = {
        Food: 0,
        Shopping: 0,
        Travel: 0,
        Other: 0
    };

    transactions.forEach(t => {
        if (t.amount < 0) {
            categories[t.category] += Math.abs(t.amount);
        }
    });

    if (categoryChart) categoryChart.destroy();

    categoryChart = new Chart(categoryCanvas, {
        type: "bar",
        data: {
            labels: Object.keys(categories),
            datasets: [{
                label: "Expenses by Category",
                data: Object.values(categories),
                backgroundColor: [
                    "#ef4444",
                    "#f59e0b",
                    "#3b82f6",
                    "#10b981"
                ]
            }]
        },
        options: {
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// INIT
update();
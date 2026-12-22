// 1. DOM references
const addExpBtn = document.getElementById("add-exp-btn");
const editExpBtn = document.getElementById("edit-exp-btn");
const delExpBtn = document.getElementById("del-exp-btn");
const cancelExpBtn = document.getElementById("cancel-exp-btn");
const saveExpBtn = document.getElementById("save-exp-btn");

const expenseForm = document.querySelector(".expense-form");
const expDateInput = document.getElementById("exp-date");
const expAmtInput = document.getElementById("exp-amt");
const expCategoryInput = document.getElementById("exp-category");
const errorMsg = document.getElementById("error-msg");

const dayTotalEl = document.getElementById("day-total");
const monthTotalEl = document.getElementById("month-total");
const expenseList = document.getElementById("expense-list");

// 2. Single source of truth (state)
let expenses = [];
let editingId = null;
let selectedId = null;

// 3. Helper functions
function createId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatDateDMY(isoDate) {
    const [year, month, day] = isoDate.split("-");
    return `${day}-${month}-${year}`;
}

function openForm(expenseToEdit = null) {
    errorMsg.textContent = "";

    if (expenseToEdit) {
        editingId = expenseToEdit.id;
        expDateInput.value = expenseToEdit.date;
        expAmtInput.value = expenseToEdit.amount;
        if (expCategoryInput) {
            expCategoryInput.value = expenseToEdit.category;
        }
    } else {
        editingId = null;
        expDateInput.value = "";
        expAmtInput.value = "";
        if (expCategoryInput) {
            expCategoryInput.value = "";
        }
    }

    expenseForm.classList.remove("hidden");
    expDateInput.focus();
}

function closeForm() {
    editingId = null;
    expDateInput.value = "";
    expAmtInput.value = "";
    if (expCategoryInput) {
        expCategoryInput.value = "";
    }
    errorMsg.textContent = "";
    expenseForm.classList.add("hidden");
}

function deleteExpenseById(id) {
    expenses = expenses.filter((item) => item.id !== id);
    if (selectedId === id) {
        selectedId = null;
    }
    if (editingId === id) {
        closeForm();
    }
    renderExpenses();
}

function getSelectedOrFirstExpense() {
    return expenses.find((item) => item.id === selectedId) || expenses[0] || null;
}

// 4. Event listeners for top & form buttons
addExpBtn.addEventListener("click", () => openForm(null));

editExpBtn.addEventListener("click", () => {
    const target = getSelectedOrFirstExpense();
    if (!target) {
        errorMsg.textContent = "Add an expense first to edit.";
        expenseForm.classList.remove("hidden");
        return;
    }
    selectedId = target.id;
    openForm(target);
});

delExpBtn.addEventListener("click", () => {
    const target = getSelectedOrFirstExpense();
    if (!target) {
        errorMsg.textContent = "No expense available to delete.";
        expenseForm.classList.remove("hidden");
        return;
    }
    deleteExpenseById(target.id);
});

cancelExpBtn.addEventListener("click", closeForm);

saveExpBtn.addEventListener("click", () => {
    const date = expDateInput.value;
    const amount = Number(expAmtInput.value);
    const category = expCategoryInput ? expCategoryInput.value : "";

    if (!date || Number.isNaN(amount) || amount <= 0 || !category) {
        errorMsg.textContent = "Choose a date, an amount greater than 0, and a category.";
        return;
    }

    if (editingId) {
        expenses = expenses.map((item) =>
            item.id === editingId ? { ...item, date, amount, category } : item
        );
    } else {
        const newExpense = {
            id: createId(),
            date,
            amount,
            category
        };
        expenses.push(newExpense);
        selectedId = newExpense.id;
    }

    renderExpenses();
    closeForm();
});

// 5. Render UI & recalculate totals from state
function renderExpenses() {
    const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
    expenseList.innerHTML = "";

    const referenceDate =
        (selectedId && expenses.find((e) => e.id === selectedId)?.date) ||
        sorted[0]?.date ||
        "";
    const referenceMonth = referenceDate.slice(0, 7);

    let dayTotal = 0;
    let monthTotal = 0;

    sorted.forEach((expense) => {
        if (expense.date === referenceDate) {
            dayTotal += expense.amount;
        }
        if (referenceMonth && expense.date.startsWith(referenceMonth)) {
            monthTotal += expense.amount;
        }

        const li = document.createElement("li");
        if (expense.id === selectedId) {
            li.style.borderColor = "#60a5fa";
        }

        const text = document.createElement("span");
        text.textContent = `${formatDateDMY(expense.date)} · ${expense.category} · ${expense.amount.toFixed(2)}`;
        text.addEventListener("click", () => {
            selectedId = expense.id;
            renderExpenses();
        });

        const actions = document.createElement("div");
        actions.className = "row-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => {
            selectedId = expense.id;
            openForm(expense);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => {
            deleteExpenseById(expense.id);
        });

        actions.append(editBtn, deleteBtn);
        li.append(text, actions);
        expenseList.appendChild(li);
    });

    if (dayTotalEl) dayTotalEl.textContent = dayTotal.toFixed(2);
    if (monthTotalEl) monthTotalEl.textContent = monthTotal.toFixed(2);
}

renderExpenses();
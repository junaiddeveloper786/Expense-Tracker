const balance = document.getElementById("balance");
const money_plus = document.getElementById("money-plus");
const money_minus = document.getElementById("money-minus");
const list = document.getElementById("list");
const form = document.getElementById("form");
const text = document.getElementById("text");
const amount = document.getElementById("amount");
const notification = document.getElementById("notification");
const toggleBtn = document.getElementById("toggleMode");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editMode = false;
let currentEditId = null;

toggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

form.addEventListener("submit", handleFormSubmit);

function handleFormSubmit(e) {
  e.preventDefault();

  const textVal = text.value.trim();
  const amountVal = amount.value.trim();

  if (textVal === "" || amountVal === "") {
    showNotification("Please enter both description and amount!");
    return;
  }

  if (editMode) {
    transactions = transactions.map((transaction) =>
      transaction.id === currentEditId
        ? { ...transaction, text: textVal, amount: +amountVal }
        : transaction
    );
    editMode = false;
    currentEditId = null;
    showNotification("Transaction updated successfully!");
  } else {
    const newTransaction = {
      id: Date.now(),
      text: textVal,
      amount: +amountVal,
    };
    transactions.push(newTransaction);
    showNotification("Transaction added!");
  }

  updateLocalStorage();
  form.reset();
  init();
}

function addTransactionDOM(transaction) {
  const sign = transaction.amount < 0 ? "-" : "+";
  const item = document.createElement("li");
  item.classList.add(transaction.amount < 0 ? "minus" : "plus");

  item.innerHTML = `
    ${transaction.text}
    <span>${sign}₹${Math.abs(transaction.amount)}</span>
    <div>
      <button class="edit-btn" onclick="editTransaction(${transaction.id})">
        <i class="fas fa-pen"></i>
      </button>
      <button class="delete-btn" onclick="removeTransaction(${transaction.id})">
        <i class="fas fa-trash-alt"></i>
      </button>
    </div>
  `;

  list.appendChild(item);
}

function editTransaction(id) {
  const toEdit = transactions.find((t) => t.id === id);
  if (toEdit) {
    text.value = toEdit.text;
    amount.value = toEdit.amount;
    editMode = true;
    currentEditId = id;
  }
}

function removeTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  updateLocalStorage();
  showNotification("Transaction removed!");
  init();
}

function updateValues() {
  const amounts = transactions.map((t) => t.amount);
  const total = amounts.reduce((acc, val) => acc + val, 0).toFixed(2);
  const income = amounts
    .filter((val) => val > 0)
    .reduce((acc, val) => acc + val, 0)
    .toFixed(2);
  const expense = amounts
    .filter((val) => val < 0)
    .reduce((acc, val) => acc + val, 0)
    .toFixed(2);

  balance.innerText = `₹${total}`;
  money_plus.innerText = `+₹${income}`;
  money_minus.innerText = `-₹${Math.abs(expense)}`;
}

function showNotification(message) {
  notification.textContent = message;
  notification.classList.add("show");
  setTimeout(() => {
    notification.classList.remove("show");
  }, 3000);
}

function updateLocalStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function init() {
  list.innerHTML = "";
  transactions.forEach(addTransactionDOM);
  updateValues();
}

init();

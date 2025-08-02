document.addEventListener("DOMContentLoaded", () => {
  // Get form and result elements
  const loanForm = document.getElementById("loan-form");
  const amountInput = document.getElementById("amount");
  const interestInput = document.getElementById("interest");
  const monthsInput = document.getElementById("months");
  const currencySelector = document.getElementById("currency-selector");
  const customControlButtons = document.querySelectorAll(".control-btn");
  const allInputs = [amountInput, interestInput, monthsInput];
  const newLoanBtn = document.getElementById("new-loan-btn");

  // Get result and loading elements
  const loadingSpinner = document.getElementById("loading");
  const resultsContainer = document.getElementById("results");
  const monthlyPaymentEl = document.getElementById("monthly-payment");
  const totalPaymentEl = document.getElementById("total-payment");
  const errorMessageEl = document.getElementById("error-message");

  // Currency options
  const currencies = [
    { code: "USD", icon: "fas fa-dollar-sign" },
    { code: "EUR", icon: "fas fa-euro-sign" },
    { code: "TRY", icon: "fas fa-lira-sign" },
    { code: "RUB", icon: "fas fa-ruble-sign" },
    { code: "GBP", icon: "fas fa-sterling-sign" },
    { code: "CNY", icon: "fas fa-yen-sign" },
  ];

  let selectedCurrency = "USD"; // Default currency

  // Function to create currency options
  function createCurrencyOptions() {
    currencySelector.innerHTML = "";
    currencies.forEach((currency) => {
      const optionEl = document.createElement("div");
      optionEl.classList.add("currency-option");
      if (currency.code === selectedCurrency) {
        optionEl.classList.add("selected");
      }
      optionEl.dataset.currency = currency.code;
      optionEl.innerHTML = `
        <i class="${currency.icon}"></i>
        <span>${currency.code}</span>
      `;
      currencySelector.appendChild(optionEl);
    });
  }

  // Initial render of currency options
  createCurrencyOptions();

  // Event listener for currency selection
  currencySelector.addEventListener("click", (e) => {
    const option = e.target.closest(".currency-option");
    if (!option) return;

    // Remove selected class from all and add to the clicked one
    document.querySelectorAll(".currency-option").forEach((el) => {
      el.classList.remove("selected");
    });
    option.classList.add("selected");
    selectedCurrency = option.dataset.currency;
  });

  // Event listener for custom input buttons
  customControlButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetId = button.dataset.target;
      const targetInput = document.getElementById(targetId);
      if (!targetInput) return;

      let value = parseFloat(targetInput.value);
      const step = targetId === "interest" ? 0.1 : 1;
      const min = parseFloat(targetInput.min);
      const max = parseFloat(targetInput.max);

      if (isNaN(value)) {
        value = min;
      }

      if (button.classList.contains("increase")) {
        value += step;
      } else if (button.classList.contains("decrease")) {
        value -= step;
      }

      // Ensure value stays within limits
      if (value < min) {
        value = min;
      } else if (value > max) {
        value = max;
      }

      targetInput.value = value.toFixed(targetId === "interest" ? 1 : 0);

      // Check and update border color
      checkInputValidity(targetInput);
    });
  });

  // Event listeners for input validation on change/blur
  allInputs.forEach((input) => {
    input.addEventListener("input", () => {
      checkInputValidity(input);
    });
    input.addEventListener("blur", () => {
      checkInputValidity(input);
    });
  });

  // Helper function to validate input and set border color
  function checkInputValidity(input) {
    const value = parseFloat(input.value);
    const min = parseFloat(input.min);
    const max = parseFloat(input.max);

    if (isNaN(value) || value < min || value > max) {
      input.classList.add("invalid");
      return false;
    } else {
      input.classList.remove("invalid");
      return true;
    }
  }

  // Event listener for form submission
  loanForm.addEventListener("submit", (e) => {
    e.preventDefault();

    // Validate all inputs before proceeding
    let formIsValid = true;
    allInputs.forEach((input) => {
      if (!checkInputValidity(input)) {
        formIsValid = false;
      }
    });

    if (!formIsValid) {
      showError("Please correct the invalid fields before calculating.");
      resultsContainer.style.display = "none";
      return;
    }

    // Get input values
    const principal = parseFloat(amountInput.value);
    const calculatedInterest = parseFloat(interestInput.value);
    const calculatedMonths = parseFloat(monthsInput.value);
    const currency = selectedCurrency;

    // Hide form and error message, show loading spinner
    loanForm.style.display = "none";
    resultsContainer.style.display = "none";
    loadingSpinner.style.display = "flex";
    hideError();

    // Simulate a calculation delay
    setTimeout(() => {
      // Hide loading spinner and show results
      loadingSpinner.style.display = "none";

      // Calculate monthly and total payments
      const monthlyInterestRate = calculatedInterest / 100 / 12;
      const numberOfPayments = calculatedMonths;

      let monthlyPayment;
      let totalPayment;

      if (monthlyInterestRate === 0) {
        monthlyPayment = principal / numberOfPayments;
        totalPayment = principal;
      } else {
        const x = Math.pow(1 + monthlyInterestRate, numberOfPayments);
        monthlyPayment = (principal * x * monthlyInterestRate) / (x - 1);
        totalPayment = monthlyPayment * numberOfPayments;
      }

      // Display the results
      monthlyPaymentEl.textContent = `${monthlyPayment.toFixed(2)} ${currency}`;
      totalPaymentEl.textContent = `${totalPayment.toFixed(2)} ${currency}`;
      resultsContainer.style.display = "block";
    }, 1500); // 1.5 second delay for loading effect
  });

  // Function to reset the form to its initial state
  function resetForm() {
    // Hide results and show the form again
    resultsContainer.style.display = "none";
    loanForm.style.display = "block";
    hideError();

    // Reset input values to their default values (from the HTML `value` attribute)
    amountInput.value = amountInput.getAttribute("value");
    interestInput.value = interestInput.getAttribute("value");
    monthsInput.value = monthsInput.getAttribute("value");

    // Remove any invalid classes
    allInputs.forEach((input) => input.classList.remove("invalid"));
  }

  // Event listener for the "Calculate New Loan" button
  newLoanBtn.addEventListener("click", resetForm);

  // Helper function to display error message
  function showError(message) {
    errorMessageEl.textContent = message;
    errorMessageEl.style.display = "block";
  }

  // Helper function to hide error message
  function hideError() {
    errorMessageEl.style.display = "none";
  }
});

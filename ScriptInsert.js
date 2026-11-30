document.addEventListener("DOMContentLoaded", () => {

    let mode = null;
    let step = 0;

    let cash = 0;
    let credit = 0;
    let tips = 0;

    let day = null;
    let month = "";
    let year = null;

    let expenseValues = {};

    const expenseFields = [
        "gas", "electricity", "water", "rent", "phoneWifi", "cellphone",
        "website", "trash", "accountedFees", "tax", "salary", "repair",
        "supplies", "merchantFees", "other"
    ];

    const expenseLabels = {
        gas: "Gas",
        electricity: "Electricity",
        water: "Water",
        rent: "Rent",
        phoneWifi: "Phone & Wifi",
        cellphone: "Cellphone",
        website: "Website",
        trash: "Trash",
        accountedFees: "Accounted Fees",
        tax: "Tax",
        salary: "Staff Salary",
        repair: "Repairs",
        supplies: "Supplies",
        merchantFees: "Merchant Fees",
        other: "Other"
    };

    const modeSelect = document.getElementById("modeSelect");
    const modeGroup = document.getElementById("modeGroup");

    const incomePanel = document.getElementById("incomePanel");
    const expensePanel = document.getElementById("expensePanel");

    const input = document.getElementById("inputField");
    const daySelect = document.getElementById("daySelect");

    const incomeMonthSelect = document.getElementById("incomeMonthSelect");
    const incomeYearInput = document.getElementById("incomeYearInput");

    const expenseMonthSelect = document.getElementById("expenseMonthSelect");
    const expenseYearInput = document.getElementById("expenseYearInput");

    const label = document.getElementById("questionLabel");
    const submit = document.getElementById("submitBtn");

    const confirmBox = document.getElementById("confirmBox");
    const confirmText = document.getElementById("confirmText");
    const confirmYes = document.getElementById("confirmYes");
    const confirmNo = document.getElementById("confirmNo");

    const stepDisplay = document.getElementById("stepDisplay");

    const cashInput = document.getElementById("cashInput");
    const creditInput = document.getElementById("creditInput");
    const tipsInput = document.getElementById("tipsInput");

    const cashGroup = document.getElementById("cashGroup");
    const creditGroup = document.getElementById("creditGroup");
    const tipsGroup = document.getElementById("tipsGroup");

    const dayLabel = document.getElementById("dayLabel");
    const incomeMonthLabel = document.getElementById("incomeMonthLabel");
    const incomeYearLabel = document.getElementById("incomeYearLabel");

    const expenseGrid = document.getElementById("expenseGrid");
    const expenseTotal = document.getElementById("expenseTotal");

    // Create day options
    for (let i = 1; i <= 31; i++) {
        const option = document.createElement("option");
        option.value = i;
        option.textContent = i;
        daySelect.appendChild(option);
    }

    // Create expense inputs
    expenseFields.forEach(key => {
        const card = document.createElement("div");
        card.className = "expense-card";

        const expenseLabel = document.createElement("label");
        expenseLabel.textContent = expenseLabels[key];
        expenseLabel.htmlFor = `expense-${key}`;

        const expenseInput = document.createElement("input");
        expenseInput.type = "number";
        expenseInput.min = "0";
        expenseInput.step = "0.01";
        expenseInput.placeholder = "Not entered";
        expenseInput.id = `expense-${key}`;
        expenseInput.dataset.expense = key;

        expenseInput.addEventListener("input", updateExpenseTotal);

        const small = document.createElement("small");
        small.textContent = "Leave blank if not received";

        card.appendChild(expenseLabel);
        card.appendChild(expenseInput);
        card.appendChild(small);

        expenseGrid.appendChild(card);
    });

    function getStorageKey() {
        const activeUser =
            (localStorage.getItem("currentUser") || "guest").toLowerCase();

        return `records_${activeUser}`;
    }

    function getRecords() {
        return JSON.parse(localStorage.getItem(getStorageKey())) || [];
    }

    function saveRecords(records) {
        localStorage.setItem(getStorageKey(), JSON.stringify(records));

        // Preserve compatibility with existing pages
        localStorage.setItem("records", JSON.stringify(records));
    }

    function hideIncomeInputs() {
        input.style.display = "none";
        daySelect.style.display = "none";

        cashGroup.style.display = "none";
        creditGroup.style.display = "none";
        tipsGroup.style.display = "none";

        dayLabel.style.display = "none";
        incomeMonthLabel.style.display = "none";
        incomeMonthSelect.style.display = "none";
        incomeYearLabel.style.display = "none";
        incomeYearInput.style.display = "none";
    }

    function validAmount(value) {
        return value.trim() !== "" &&
            Number.isFinite(Number(value)) &&
            Number(value) >= 0;
    }

    function renderIncomeStep() {
        hideIncomeInputs();

        const steps = [
            "Cash",
            "Credit",
            "Tips",
            "Day",
            "Month",
            "Year"
        ];

        stepDisplay.textContent = `Step ${step + 1} of 6`;
        label.textContent = steps[step];

        if (step === 0) {
            cashGroup.style.display = "block";
            cashInput.value = cash;
        } else if (step === 1) {
            creditGroup.style.display = "block";
            creditInput.value = credit;
        } else if (step === 2) {
            tipsGroup.style.display = "block";
            tipsInput.value = tips;
        } else if (step === 3) {
            dayLabel.style.display = "block";
            daySelect.style.display = "block";
            daySelect.value = day || "";
        } else if (step === 4) {
            incomeMonthLabel.style.display = "block";
            incomeMonthSelect.style.display = "block";
            incomeMonthSelect.value = month;
        } else if (step === 5) {
            incomeYearLabel.style.display = "block";
            incomeYearInput.style.display = "block";
            incomeYearInput.value = year || "";
        }
    }

    function clearExpenseInputs() {
        expenseFields.forEach(key => {
            document.getElementById(`expense-${key}`).value = "";
        });
    }

    function updateExpenseTotal() {
        let total = 0;

        expenseFields.forEach(key => {
            const value = document.getElementById(`expense-${key}`).value;

            if (value !== "") {
                total += Number(value);
            }
        });

        expenseTotal.textContent = `$${total.toFixed(2)}`;
    }

    function getExistingMonthRecord(selectedMonth, selectedYear) {
        const records = getRecords();

        return records.find(record =>
            record.month === selectedMonth &&
            Number(record.year) === Number(selectedYear)
        );
    }

    function loadExpensesForMonth() {
        const selectedMonth = expenseMonthSelect.value;
        const selectedYear = expenseYearInput.value;

        clearExpenseInputs();

        if (!selectedMonth || !selectedYear) {
            updateExpenseTotal();
            return;
        }

        const existingRecord =
            getExistingMonthRecord(selectedMonth, selectedYear);

        if (!existingRecord || !Array.isArray(existingRecord.entries)) {
            updateExpenseTotal();
            return;
        }

        // Load all previously saved monthly expenses
        const existingBills = {};

        existingRecord.entries.forEach(entry => {
            if (entry.mode === "expenses" && entry.bills) {
                Object.assign(existingBills, entry.bills);
            }
        });

        expenseFields.forEach(key => {
            if (
                existingBills[key] !== undefined &&
                existingBills[key] !== null &&
                existingBills[key] !== ""
            ) {
                document.getElementById(`expense-${key}`).value =
                    existingBills[key];
            }
        });

        updateExpenseTotal();
    }

    expenseMonthSelect.addEventListener("change", loadExpensesForMonth);
    expenseYearInput.addEventListener("input", loadExpensesForMonth);

    function collectExpenseInputs() {
        const entered = {};

        expenseFields.forEach(key => {
            const value = document.getElementById(`expense-${key}`).value;

            // Blank means the bill hasn't been entered.
            // Do not overwrite an existing value with blank.
            if (value !== "") {
                entered[key] = Number(value);
            }
        });

        return entered;
    }

    function showIncomeConfirmation() {
        const total = cash + credit + tips;

        let summary = "";

        summary += "Category: Daily Income\n";
        summary += `Date: ${month} ${day}, ${year}\n\n`;
        summary += `Cash: $${cash.toFixed(2)}\n`;
        summary += `Credit: $${credit.toFixed(2)}\n`;
        summary += `Tips: $${tips.toFixed(2)}\n`;
        summary += "----------------------\n";
        summary += `Total Daily Earnings: $${total.toFixed(2)}`;

        confirmText.textContent = summary;

        document.querySelector(".insert-container").style.display = "none";
        confirmBox.style.display = "block";
    }

    function showExpenseConfirmation() {
        const enteredExpenses = collectExpenseInputs();

        let total = 0;
        let summary = "";

        summary += "Category: Monthly Expenses\n";
        summary += `Month: ${month}\n`;
        summary += `Year: ${year}\n\n`;

        expenseFields.forEach(key => {
            if (enteredExpenses[key] !== undefined) {
                total += enteredExpenses[key];

                summary += `${expenseLabels[key]}: `;
                summary += `$${enteredExpenses[key].toFixed(2)}\n`;
            }
        });

        summary += "\n----------------------\n";
        summary += `Entered Expenses Total: $${total.toFixed(2)}\n`;

        summary += "\nBlank expenses will not overwrite previously saved bills.";

        confirmText.textContent = summary;

        document.querySelector(".insert-container").style.display = "none";
        confirmBox.style.display = "block";
    }

    // Select record type
    modeSelect.addEventListener("change", () => {
        mode = modeSelect.value;

        incomePanel.style.display = "none";
        expensePanel.style.display = "none";

        if (mode === "earnings") {
            incomePanel.style.display = "block";
            step = 0;

            stepDisplay.textContent = "Daily Income";
            renderIncomeStep();

        } else if (mode === "expenses") {
            expensePanel.style.display = "block";

            stepDisplay.textContent = "Monthly Expenses";
            expenseMonthSelect.value = "";
            expenseYearInput.value = "";
            clearExpenseInputs();
            updateExpenseTotal();
        }
    });

    // Continue button
    submit.addEventListener("click", () => {

        if (mode === "earnings") {

            if (step === 0) {
                if (!validAmount(cashInput.value)) {
                    alert("Enter a valid cash amount.");
                    return;
                }

                cash = Number(cashInput.value);

            } else if (step === 1) {
                if (!validAmount(creditInput.value)) {
                    alert("Enter a valid credit amount.");
                    return;
                }

                credit = Number(creditInput.value);

            } else if (step === 2) {
                if (!validAmount(tipsInput.value)) {
                    alert("Enter a valid tips amount.");
                    return;
                }

                tips = Number(tipsInput.value);

            } else if (step === 3) {
                day = Number(daySelect.value);

                if (!day) {
                    alert("Please choose a day.");
                    return;
                }

            } else if (step === 4) {
                month = incomeMonthSelect.value;

                if (!month) {
                    alert("Please choose a month.");
                    return;
                }

            } else if (step === 5) {
                year = Number(incomeYearInput.value);

                if (!Number.isInteger(year) || year < 1900 || year > 9999) {
                    alert("Enter a valid year.");
                    return;
                }
            }

            step++;

            if (step < 6) {
                renderIncomeStep();
            } else {
                showIncomeConfirmation();
            }

        } else if (mode === "expenses") {

            month = expenseMonthSelect.value;
            year = Number(expenseYearInput.value);

            if (!month) {
                alert("Please choose a month.");
                return;
            }

            if (!Number.isInteger(year) || year < 1900 || year > 9999) {
                alert("Enter a valid year.");
                return;
            }

            const enteredExpenses = collectExpenseInputs();

            if (Object.keys(enteredExpenses).length === 0) {
                alert("Enter at least one expense before continuing.");
                return;
            }

            // Validate all entered values
            for (const key of expenseFields) {
                const value = document.getElementById(`expense-${key}`).value;

                if (value !== "" && !validAmount(value)) {
                    alert(`Enter a valid amount for ${expenseLabels[key]}.`);
                    return;
                }
            }

            showExpenseConfirmation();
        }
    });

    // Save record
    confirmYes.addEventListener("click", () => {

        let records = getRecords();

        let index = records.findIndex(record =>
            record.month === month &&
            Number(record.year) === Number(year)
        );

        const totalEarnings = cash + credit + tips;

        if (mode === "earnings") {

            const entry = {
                mode: "earnings",
                earnings: totalEarnings,
                cash: cash,
                credit: credit,
                tips: tips,
                bills: null,
                day: day
            };

            if (index !== -1) {
                if (!Array.isArray(records[index].entries)) {
                    records[index].entries = [];
                }

                records[index].entries.push(entry);

            } else {
                records.push({
                    month: month,
                    year: Number(year),
                    totalCost: totalEarnings,
                    entries: [entry]
                });
            }

        } else if (mode === "expenses") {

            const newBills = collectExpenseInputs();

            let existingBills = {};

            if (index !== -1 && Array.isArray(records[index].entries)) {

                // Merge previous expenses for this month
                records[index].entries.forEach(entry => {
                    if (entry.mode === "expenses" && entry.bills) {
                        Object.assign(existingBills, entry.bills);
                    }
                });
            }

            // New entered values overwrite existing values.
            // Blank values remain untouched.
            Object.assign(existingBills, newBills);

            // Calculate expense total from saved bill values
            let totalBills = 0;

            expenseFields.forEach(key => {
                if (existingBills[key] !== undefined) {
                    totalBills += Number(existingBills[key] || 0);
                }
            });

            const expenseEntry = {
                mode: "expenses",
                earnings: null,
                cash: null,
                credit: null,
                tips: null,
                bills: existingBills,
                day: null
            };

            if (index !== -1) {

                if (!Array.isArray(records[index].entries)) {
                    records[index].entries = [];
                }

                // Remove previous monthly expense entries.
                // Keep income entries untouched.
                records[index].entries = records[index].entries.filter(
                    entry => entry.mode !== "expenses"
                );

                // Add one updated expense entry
                records[index].entries.push(expenseEntry);

            } else {

                records.push({
                    month: month,
                    year: Number(year),
                    totalCost: -totalBills,
                    entries: [expenseEntry]
                });
            }
        }

        // Recalculate monthly net total to keep the existing Past/Chart
        // pages compatible with the records format.
        const savedRecord = records.find(record =>
            record.month === month &&
            Number(record.year) === Number(year)
        );

        if (savedRecord && Array.isArray(savedRecord.entries)) {

            let monthlyNet = 0;

            savedRecord.entries.forEach(entry => {
                if (entry.mode === "earnings") {
                    monthlyNet += Number(entry.earnings || 0);
                }

                if (entry.mode === "expenses" && entry.bills) {
                    expenseFields.forEach(key => {
                        monthlyNet -= Number(entry.bills[key] || 0);
                    });
                }
            });

            savedRecord.totalCost = monthlyNet;
        }

        saveRecords(records);

        alert("Record saved successfully!");

        resetAll();
    });

    // Go back to editing
    confirmNo.addEventListener("click", () => {
        confirmBox.style.display = "none";
        document.querySelector(".insert-container").style.display = "block";
    });

    function resetAll() {
        mode = null;
        step = 0;

        cash = 0;
        credit = 0;
        tips = 0;

        day = null;
        month = "";
        year = null;

        expenseValues = {};

        cashInput.value = "";
        creditInput.value = "";
        tipsInput.value = "";
        input.value = "";

        daySelect.value = "";
        incomeMonthSelect.value = "";
        incomeYearInput.value = "";

        expenseMonthSelect.value = "";
        expenseYearInput.value = "";

        clearExpenseInputs();
        updateExpenseTotal();

        hideIncomeInputs();

        incomePanel.style.display = "none";
        expensePanel.style.display = "none";

        modeSelect.value = "";
        modeGroup.style.display = "block";

        label.textContent = "Choose Category";
        stepDisplay.textContent = "Choose a record category";

        submit.textContent = "Continue";

        document.querySelector(".insert-container").style.display = "block";
        confirmBox.style.display = "none";
    }

    hideIncomeInputs();

});

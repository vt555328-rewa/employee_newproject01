const form = document.getElementById("employeeForm");
const table = document.getElementById("employeeTable");
const search = document.getElementById("search");

let employees = [];
let editId = null;


// =====================================
// ADD / UPDATE EMPLOYEE
// =====================================

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const employee = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value,
        department: document.getElementById("department").value,
        position: document.getElementById("position").value,
        salary: document.getElementById("salary").value
    };

    try {

        let response;

        if (editId === null) {

            // ADD
            response = await fetch("http://localhost:3000/employees", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(employee)
            });

        } else {

            // UPDATE
            response = await fetch(
                `http://localhost:3000/employees/${editId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(employee)
                }
            );

        }

        const data = await response.json();

        if (!response.ok) {
            alert("❌ " + data.message);
            return;
        }

        // SUCCESS POPUP
        alert("✅ " + data.message);

        // Clear form
        form.reset();

        editId = null;

        document.querySelector(
            "#employeeForm button[type='submit']"
        ).textContent = "Add Employee";

        // IMPORTANT:
        // Get fresh employees from MySQL
        await loadEmployees();

    } catch (error) {

        console.error(error);

        alert("❌ Server connection error!");

    }

});


// =====================================
// LOAD EMPLOYEES FROM MYSQL
// =====================================

async function loadEmployees() {

    try {

        const response = await fetch(
            "http://localhost:3000/employees"
        );

        if (!response.ok) {
            throw new Error("Failed to load employees");
        }

        employees = await response.json();

        console.log("Employees from MySQL:", employees);

        showEmployees(employees);

    } catch (error) {

        console.error(error);

        table.innerHTML = `
            <tr>
                <td colspan="8" class="empty">
                    Cannot load employees.
                </td>
            </tr>
        `;

    }

}


// =====================================
// SHOW EMPLOYEES IN TABLE
// =====================================

function showEmployees(data) {

    table.innerHTML = "";

    if (data.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="8" class="empty">
                    No employees found.
                </td>
            </tr>
        `;

        return;
    }

    data.forEach(employee => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${employee.id}</td>
            <td>${employee.name}</td>
            <td>${employee.email}</td>
            <td>${employee.phone}</td>
            <td>${employee.department}</td>
            <td>${employee.position}</td>
            <td>₹${employee.salary}</td>

            <td>
                <button
                    class="edit-btn"
                    onclick="editEmployee(${employee.id})">
                    Edit
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteEmployee(${employee.id})">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);

    });

}


// =====================================
// EDIT
// =====================================

function editEmployee(id) {

    const employee = employees.find(
        emp => emp.id == id
    );

    if (!employee) {
        return;
    }

    document.getElementById("name").value =
        employee.name;

    document.getElementById("email").value =
        employee.email;

    document.getElementById("phone").value =
        employee.phone;

    document.getElementById("department").value =
        employee.department;

    document.getElementById("position").value =
        employee.position;

    document.getElementById("salary").value =
        employee.salary;

    editId = id;

    document.querySelector(
        "#employeeForm button[type='submit']"
    ).textContent = "Update Employee";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// =====================================
// DELETE
// =====================================

async function deleteEmployee(id) {

    if (!confirm("Are you sure you want to delete this employee?")) {
        return;
    }

    try {

        const response = await fetch(
            `http://localhost:3000/employees/${id}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert("❌ " + data.message);
            return;
        }

        alert("✅ Employee deleted successfully!");

        await loadEmployees();

    } catch (error) {

        console.error(error);

        alert("❌ Delete failed!");

    }

}


// =====================================
// SEARCH
// =====================================

search.addEventListener("input", function () {

    const text = search.value.toLowerCase();

    const filtered = employees.filter(employee => {

        return (
            employee.name.toLowerCase().includes(text) ||
            employee.email.toLowerCase().includes(text) ||
            employee.phone.toLowerCase().includes(text) ||
            employee.department.toLowerCase().includes(text) ||
            employee.position.toLowerCase().includes(text)
        );

    });

    showEmployees(filtered);

});


// =====================================
// LOAD WHEN PAGE OPENS
// =====================================

loadEmployees();
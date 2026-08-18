const express = require("express");
const { Pool } = require("pg");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;


// ======================================
// MIDDLEWARE
// ======================================

app.use(express.json());
app.use(express.static(__dirname));


// ======================================
// POSTGRESQL
// ======================================

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});


// Test PostgreSQL connection
pool.query("SELECT NOW()")
    .then(() => {
        console.log("✅ PostgreSQL connected successfully!");
    })
    .catch((error) => {
        console.error("❌ PostgreSQL connection failed:");
        console.error(error.message);
    });


// ======================================
// WEBSITE
// ======================================

app.get("/", (req, res) => {

    res.sendFile(
        path.join(__dirname, "index.html")
    );

});


// ======================================
// GET EMPLOYEES
// ======================================

app.get("/employees", async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT *
            FROM employees
            ORDER BY id DESC
        `);

        res.json(result.rows);

    } catch (error) {

        console.error("GET EMPLOYEES ERROR:");
        console.error(error.message);

        res.status(500).json({
            message: "Failed to load employees"
        });

    }

});


// ======================================
// ADD EMPLOYEE
// ======================================

app.post("/employees", async (req, res) => {

    try {

        const {
            name,
            email,
            phone,
            department,
            position,
            salary
        } = req.body;


        if (
            !name ||
            !email ||
            !phone ||
            !department ||
            !position ||
            !salary
        ) {

            return res.status(400).json({
                message: "Please fill all fields"
            });

        }


        const result = await pool.query(

            `INSERT INTO employees
            (
                name,
                email,
                phone,
                department,
                position,
                salary
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,

            [
                name,
                email,
                phone,
                department,
                position,
                salary
            ]

        );


        console.log(
            "✅ Employee added:",
            result.rows[0]
        );


        res.status(201).json({

            success: true,

            message:
                "Employee added successfully!",

            employee:
                result.rows[0]

        });

    } catch (error) {

        console.error("INSERT ERROR:");
        console.error(error.message);

        res.status(500).json({

            success: false,

            message:
                "Employee could not be saved"

        });

    }

});


// ======================================
// UPDATE EMPLOYEE
// ======================================

app.put("/employees/:id", async (req, res) => {

    try {

        const id = req.params.id;

        const {
            name,
            email,
            phone,
            department,
            position,
            salary
        } = req.body;


        await pool.query(

            `UPDATE employees
             SET
                name = $1,
                email = $2,
                phone = $3,
                department = $4,
                position = $5,
                salary = $6
             WHERE id = $7`,

            [
                name,
                email,
                phone,
                department,
                position,
                salary,
                id
            ]

        );


        res.json({

            success: true,

            message:
                "Employee updated successfully!"

        });

    } catch (error) {

        console.error("UPDATE ERROR:");
        console.error(error.message);

        res.status(500).json({

            message:
                "Employee update failed"

        });

    }

});


// ======================================
// DELETE EMPLOYEE
// ======================================

app.delete("/employees/:id", async (req, res) => {

    try {

        const id = req.params.id;


        await pool.query(

            "DELETE FROM employees WHERE id = $1",

            [id]

        );


        res.json({

            success: true,

            message:
                "Employee deleted successfully!"

        });

    } catch (error) {

        console.error("DELETE ERROR:");
        console.error(error.message);

        res.status(500).json({

            message:
                "Employee delete failed"

        });

    }

});


// ======================================
// START SERVER
// ======================================

app.listen(PORT, () => {

    console.log("");
    console.log("==============================");
    console.log("🚀 EMPLOYEE MANAGEMENT");
    console.log("==============================");
    console.log(
        `Running at http://localhost:${PORT}`
    );
    console.log("==============================");
    console.log("");

});
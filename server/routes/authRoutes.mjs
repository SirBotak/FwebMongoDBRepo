import express from "express";
import db from "../db/conn.mjs";
import bcrypt from "bcrypt";

const router = express.Router();

router.post("/login", async (req, res) => {
    try {
        const { adminNo, password } = req.body;

        // Find member by adminNo
        let collection = await db.collection("members");
        const member = await collection.findOne({ adminNo });

        // If member doesn't exist
        if (!member) {
            return res.status(404).send("Member not found.");
        }

        // Compare the password with the hashed password in DB
        const isPasswordValid = await bcrypt.compare(password, member.password);
        if (!isPasswordValid) {
            return res.status(401).send("Invalid password.");
        }

        // If successful, respond with a success message
        res.status(200).send({
            message: "Login successful.",
            member: {
                id: member._id,
                name: member.name,
                adminNo: member.adminNo,
                role: member.role,
            },
        });
    } catch (error) {
        res.status(500).send("Error logging in: " + error.message);
    }
});

export default router;

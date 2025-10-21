import express from "express";
import db from "../db/conn.mjs";
import { ObjectId } from "mongodb";
import bcrypt from "bcrypt";

const router = express.Router();

// This section will help you get a list of all the members.
router.get("/", async (req, res) => {
    try {
        let collection = await db.collection("members");
        let results = await collection.find({}).toArray();
        res.status(200).send(results);
    } catch (error) {
        res.status(500).send("Error fetching members: " + error.message);
    }

});

// This section will help you get a single record by id (I want each member to have a unique id).
router.get("/:id", async (req, res) => {
    try {
        let collection = await db.collection("members");
        let query = { _id: new ObjectId(req.params.id) };
        let result = await collection.findOne(query);

        if (!result) {
            return res.status(404).send("Member not found");
        }
        res.status(200).send(result);
    } catch (error) {
        res.status(400).send("Invalid ID format: " + error.message);
    }
});


// This section will help you create new members
router.post("/", async (req, res) => {
    try {
        let newMember = {
            name: req.body.name,
            adminNo: req.body.adminNo,
            role: req.body.role, // "Exco" or "Member"
            password: req.body.password,
        };

        let collection = await db.collection("members");

        // Check if adminNo already exists in the database
        const existingMember = await collection.findOne({ adminNo: newMember.adminNo });

        if (existingMember) {
            return res.status(400).send("Error: Admin No. must be unique. This Admin No. already exists.");
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(newMember.password, 10); // Hashing with a salt round of 10
        newMember.password = hashedPassword; // Replace the plain text password with the hashed password

        // Insert the new member if adminNo is unique
        let result = await collection.insertOne(newMember);
        res.status(201).send(result); // Use status 201 for successful creation
    } catch (error) {
        res.status(500).send("Error adding member: " + error.message);
    }
});


// This section will help you delete members
router.delete("/:id", async (req, res) => {
    try {
        // Check if the requester is an Exco member
        const role = req.body.role;
        if (role !== "Exco") {
            return res.status(403).send("Forbidden: Only Exco members can delete other members.");
        }

        // Query to find the member by ID
        const query = { _id: new ObjectId(req.params.id) };

        // Access the collection
        const collection = db.collection("members");

        // Perform the deletion
        let result = await collection.deleteOne(query);

        // Check if the member exists
        if (result.deletedCount === 0) {
            return res.status(404).send("Member not found.");
        }

        // Send success response
        res.status(200).send({ message: "Member deleted successfully.", result });
    } catch (error) {
        // Handle errors
        res.status(500).send("Error deleting member: " + error.message);
    }
});


export default router;
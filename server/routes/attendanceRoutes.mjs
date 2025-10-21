import express from "express";
import db from "../db/conn.mjs";
import { ObjectId } from "mongodb";

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        let collection = await db.collection("attendance");
        let results = await collection.find({}).toArray();
        res.status(200).send(results);
    } catch (error) {
        res.status(500).send("Error fetching attendance records: " + error.message);
    }
});


router.post("/", async (req, res) => {
    try {
        // Log the incoming request data to check what is being sent
        console.log("Received Data for Adding Attendance:", req.body);

        const { adminNo, name, date, present } = req.body;

        // Log to check if any field is missing
        if (!adminNo || !name || !date || !present) {
            console.log("Missing fields: ", { adminNo, name, date, present });
            return res.status(400).send("Missing required fields: adminNo, name, date, or present.");
        }

        const newAttendance = { adminNo, name, date, present };
        console.log("New Attendance to be added:", newAttendance); // Log the attendance data to be inserted

        let collection = await db.collection("attendance");
        let result = await collection.insertOne(newAttendance);
        console.log("Inserted Attendance Record:", result); // Log the inserted record

        res.status(201).send({ ...newAttendance, _id: result.insertedId }); // Return the inserted record with the correct _id
    } catch (error) {
        console.error("Error adding attendance:", error); // Log the server error
        res.status(500).send("Error adding attendance: " + error.message);
    }
});


// This section will help you update a member attendance by id


// Add new attendance entry to the DB
router.patch("/:id", async (req, res) => {
    try {
        const { role, adminNo, date, present } = req.body;
        const attendanceRecord = await db.collection("attendance").findOne({ _id: new ObjectId(req.params.id) });

        if (!attendanceRecord) {
            return res.status(404).send("Attendance record not found.");
        }

        // Check if the user is attempting to edit their own attendance
        if (attendanceRecord.adminNo !== adminNo) {
            return res.status(403).send("Members cannot alter others' attendance.");
        }

        // Check if the update is within 2 hours of the recorded attendance
        const currentTime = new Date();
        const attendanceTime = new Date(attendanceRecord.date);
        const timeDifference = (currentTime - attendanceTime) / 1000 / 60; // in minutes

        if (timeDifference > 120) {
            return res.status(403).send("You can only alter your attendance within 2 hours of the recorded time.");
        }

        // If valid, allow updating attendance
        const query = { _id: new ObjectId(req.params.id) };
        const updates = { $set: { present, date } };

        let result = await db.collection("attendance").updateOne(query, updates);

        // Log the action in Action Log
        await db.collection("actionLog").insertOne({
            adminNo,
            action: `Updated attendance to ${present}`,
            timestamp: new Date(),
        });

        res.status(200).send({ message: "Attendance updated successfully" });
    } catch (error) {
        console.error("Error updating attendance:", error);
        res.status(500).send("Error updating attendance: " + error.message);
    }
});



export default router;
import express from "express";
import db from "../db/conn.mjs";
import { ObjectId } from "mongodb";

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        let collection = await db.collection("events");
        let results = await collection.find({}).toArray();
        res.status(200).send(results);
    } catch (error) {
        res.status(500).send("Error fetching events: " + error.message);
    }
});

router.post("/", async (req, res) => {
    if (req.body.role !== "Exco") {
        return res.status(403).send("Forbidden: Only Exco Members can add events.");
    }

    let newEvent = {
        itemName: req.body.itemName,
    };

    let collection = await db.collection("events");
    let result = await collection.insertOne(newEvent);
    res.send(result).status(204);
});


// This section will help Exco members update Events on the main screen
router.patch("/:id", async (req, res) => {
    try {
        // Check role
        const role = req.body.role;
        if (role !== "Exco") {
            return res.status(403).send("Forbidden: Only Exco members can update events.");
        }

        // Query to find the event by ID
        const query = { _id: new ObjectId(req.params.id) };

        // Fields to update
        const updates = {
            $set: {
                itemName: req.body.itemName, // Event name
                date: req.body.date,        // Event date
                description: req.body.description, // Optional field
            },
        };

        // Perform the update
        let collection = await db.collection("events");
        let result = await collection.updateOne(query, updates);

        // Check if the event exists
        if (result.matchedCount === 0) {
            return res.status(404).send("Event not found.");
        }

        // Send success response
        res.status(200).send(result);
    } catch (error) {
        res.status(500).send("Error updating event: " + error.message);
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const role = req.body.role;
        if (role !== "Exco") {
            return res.status(403).send("Forbidden: Only Exco members can delete events.");
        }

        const query = { _id: new ObjectId(req.params.id) };
        let collection = await db.collection("events");
        let result = await collection.deleteOne(query);

        if (result.deletedCount === 0) {
            return res.status(404).send("Event not found.");
        }

        res.status(200).send({ message: "Event deleted successfully.", result });
    } catch (error) {
        res.status(500).send("Error deleting event: " + error.message);
    }
});

export default router;
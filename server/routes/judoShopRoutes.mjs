import express from "express";
import db from "../db/conn.mjs";
import { ObjectId } from "mongodb";

const router = express.Router();


router.get("/", async (req, res) => {
    try {
        let collection = await db.collection("judoShop");
        let results = await collection.find({}).toArray();
        res.status(200).send(results);
    } catch (error) {
        res.status(500).send("Error fetching shop items: " + error.message);
    }
});

router.post("/", async (req, res) => {
    if (req.body.role !== "Exco") {
        return res.status(403).send("Forbidden: Only Exco Members can add items.");
    }

    let newItem = {
        itemName: req.body.itemName,
        price: req.body.price,
        photo: req.body.photo,
    };

    let collection = await db.collection("judoShop");
    let result = await collection.insertOne(newItem);
    res.send(result).status(204);
});

// This section will help Exco members update a Judo Shop items
router.patch("/:id", async (req, res) => {
    try {
        // Check role
        const role = req.body.role;
        if (role !== "Exco") {
            return res.status(403).send("Forbidden: Only Exco members can update shop items.");
        }

        // Query to find the item by ID
        const query = { _id: new ObjectId(req.params.id) };

        // Fields to update
        const updates = {
            $set: {
                itemName: req.body.itemName, // Optional field
                price: req.body.price,      // Optional field
                photo: req.body.photo       // Optional field
            },
        };

        // Perform the update
        let collection = await db.collection("judoShop");
        let result = await collection.updateOne(query, updates);

        // Check if the item exists
        if (result.matchedCount === 0) {
            return res.status(404).send("Shop item not found.");
        }

        // Send success response
        res.status(200).send(result);
    } catch (error) {
        res.status(500).send("Error updating shop item: " + error.message);
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const role = req.body.role;
        if (role !== "Exco") {
            return res.status(403).send("Forbidden: Only Exco members can delete shop items.");
        }

        const query = { _id: new ObjectId(req.params.id) };
        let collection = await db.collection("judoShop");
        let result = await collection.deleteOne(query);

        if (result.deletedCount === 0) {
            return res.status(404).send("Shop item not found.");
        }

        res.status(200).send({ message: "Shop item deleted successfully.", result });
    } catch (error) {
        res.status(500).send("Error deleting shop item: " + error.message);
    }
});


export default router;
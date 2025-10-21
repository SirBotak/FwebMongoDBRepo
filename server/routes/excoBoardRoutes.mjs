import express from "express";
import db from "../db/conn.mjs";
import { ObjectId } from "mongodb";

const router = express.Router();


router.get("/", async (req, res) => {
    try {
        let collection = await db.collection("excoBoard");
        let results = await collection.find({}).toArray();
        res.status(200).send(results);
    } catch (error) {
        res.status(500).send("Error fetching Exco images: " + error.message);
    }
});

router.post("/", async (req, res) => {
    if (req.body.role !== "Exco") {
        return res.status(403).send("Forbidden: Only Exco Members can add Exco Images.");
    }

    let newItem = {
        excoName: req.body.excoName, // Optional field
        currentGrade: req.body.currentGrade,      // Optional field
        favourites: req.body.favourites,
        photo: req.body.photo,
    };

    let collection = await db.collection("excoBoard");
    let result = await collection.insertOne(newItem);
    res.send(result).status(204);
});

router.delete("/:id", async (req, res) => {
    try {
        const role = req.body.role;
        if (role !== "Exco") {
            return res.status(403).send("Forbidden: Only Exco members can delete Exco images.");
        }

        const query = { _id: new ObjectId(req.params.id) };
        let collection = await db.collection("excoBoard");
        let result = await collection.deleteOne(query);

        if (result.deletedCount === 0) {
            return res.status(404).send("Exco image not found.");
        }

        res.status(200).send({ message: "Exco images deleted successfully.", result });
    } catch (error) {
        res.status(500).send("Error deleting Exco images: " + error.message);
    }
});


export default router;
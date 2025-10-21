import { MongoClient } from "mongodb";

const client = new MongoClient("mongodb://localhost:27017");

let conn;
try {
    console.log("Connecting to Local MongoDB");
    conn = await client.connect();
    console.log("Connected successfully to MongoDB");
} catch (e) {
    console.error("Failed to connect to MongoDB", e);
    process.exit(1); // Exit the process with an error code
}

const db = conn.db("fweb_proj_db");

// Optional: Use event listeners to monitor connection status
client.on('serverOpening', () => console.log('MondoDB server connection opened'));
client.on('serverClosed', () => console.log('MondoDB server connection closed'));
client.on('serverDescriptionChanged', (event) => console.log('MondoDB server connection description changed:', event));


export default db;
import express from "express";
import cors from "cors";
import membersRoutes from "./routes/memberRoutes.mjs";
import attendanceRoutes from "./routes/attendanceRoutes.mjs";
import eventsRoutes from "./routes/eventsRoutes.mjs";
import judoShopRoutes from "./routes/judoShopRoutes.mjs";
import authRoutes from "./routes/authRoutes.mjs";
import excoBoardRoutes from "./routes/excoBoardRoutes.mjs";


const PORT = process.env.PORT || 5050;
const app = express();

const whitelist = ['http://localhost:5050', 'http://localhost:5173', 'http://127.0.0.1:5500', 'http://127.0.0.1:5000', 'http://localhost', 'http://web'];

const corsOptions = {
    origin: function (origin, callback) {
        if (whitelist.indexOf(origin) !== -1 || !origin) {
            callback(null, true);
        } else {
            const error = new Error("URL not permitted!");
            error.status = 403;
            callback(error);
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
};

app.use(cors(corsOptions));
app.use(express.json());

app.use("/members", membersRoutes);
app.use("/attendance", attendanceRoutes);
app.use("/events", eventsRoutes);
app.use("/judoShop", judoShopRoutes);
app.use("/auth", authRoutes);
app.use("/excoBoard", excoBoardRoutes);

app.get("/", async (req, res) => {
    res.send(`
    <h2>Backend is running 🚀</h2>
    <p>Go to <a href="http://localhost:5173">the frontend</a> to access the web app.</p>
  `).status(200)
});

// start the Express server
app.listen(PORT, () => {
    console.log(`Server is running on port: http://localhost:${PORT}`);
});
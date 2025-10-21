import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import './home.css';
import './header.css';

const Home = () => {
    const navigate = useNavigate();

    const handleLogin = () => navigate("/login");
    const handleRegister = () => navigate("/register");
    const handleAttendance = () => navigate("/attendance");
    const handleMembers = () => navigate("/members");
    const handleJudoShop = () => navigate("/judoShop"); // Navigation to Judo Shop page
    const handleExcoBoard = () => navigate("/excoBoard");


    const [events, setEvents] = useState([]);
    const [userName, setUserName] = useState("");
    const [adminNumber, setAdminNumber] = useState("");

    const handleLogout = () => {
        localStorage.removeItem("userName");
        localStorage.removeItem("adminNumber");
        localStorage.removeItem("userRole");
        setUserName("");
        setAdminNumber("");
    };

    useEffect(() => {
        fetch("http://localhost:5050/events")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch events");
                }
                return response.json();
            })
            .then((data) => setEvents(data))
            .catch((error) => console.error("Error fetching events:", error));

        const name = localStorage.getItem("userName");
        const adminNo = localStorage.getItem("adminNumber");

        if (name && adminNo) {
            setUserName(name);
            setAdminNumber(adminNo);
        }
    }, []);

    return (
        <div
            style={{
                backgroundColor: "#333333",
                color: "#FFFFFF",
                fontFamily: "Arial, sans-serif",
                minHeight: "100vh",
                padding: "20px",
            }}
        >
            {/* Welcome Section */}
            <div className="welcome-container">
                <p>Welcome to TP Judo!</p>
                <p>Here you can assign your attendance</p>
                <p>and check out current events.</p>
            </div>


            {/* Header Section */}
            <div className="tp-judo-container">
                <h1 className="tp-judo-title">
                    <span className="tp">TP</span>
                    <span className="judo">Judo</span>
                </h1>
                <img src="/images/tpLogo/TP Logo.png" alt="TP Logo" className="tp-logo" />
            </div>

            {/* User Info */}
            {userName && adminNumber && (
                <div className="user-info-container">
                    <p>
                        <strong>{adminNumber} {userName}</strong>
                    </p>
                    <button onClick={handleLogout} className="logout-button">
                        Logout
                    </button>
                </div>
            )}

            <hr className="section-divider" />



            {/* Buttons Section */}
            <div style={{ textAlign: "left", marginBottom: "40px" }}>
                {!userName && !adminNumber && (
                    <>
                        <div className="loginh-container">
                            <button className="loginh-button" onClick={handleLogin}>
                                Login
                            </button>
                        </div>

                        <div className="register-container">
                            <button className="register-button" onClick={handleRegister}>
                                Register
                            </button>
                        </div>

                    </>
                )}
                <div className="button-group-container">
                    <div className="attendance-container">
                        <button className="attendance-button" onClick={handleAttendance}>
                            Attendance
                        </button>
                    </div>
                    <div className="members-container">
                        <button className="members-button" onClick={handleMembers}>
                            View Members
                        </button>
                    </div>
                    <div className="judoShoph-container">
                        <button className="judoShoph-button" onClick={handleJudoShop}>
                            Judo Shop
                        </button>
                    </div>
                    <div className="excoBoardh-container">
                        <button className="excoBoard-button" onClick={handleExcoBoard}>
                            Board of Exco
                        </button>
                    </div>

                </div>

            </div>

            {/* Events Section */}
            <div className="events-container">
                <h2 style={{ textAlign: "center" }}>Events</h2>
                {events.length > 0 ? (
                    <ul>
                        {events.map((event) => (
                            <li key={event._id}>{event.itemName}</li>
                        ))}
                    </ul>
                ) : (
                    <p>No events available.</p>
                )}
            </div>

        </div>
    );
};

export default Home;

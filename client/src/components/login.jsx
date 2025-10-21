import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import "./login.css";

const Login = () => {
    const [adminNumber, setAdminNumber] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate(); // Initialize useNavigate

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // Send login details to the server
            const response = await fetch("http://localhost:5050/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ adminNo: adminNumber, password }),
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem("userName", data.member.name);
                localStorage.setItem("adminNumber", data.member.adminNo);
                localStorage.setItem("userRole", data.member.role); // Save the role in localStorage
                alert(`Welcome ${data.member.name} (${data.member.role})`); // Display popup with name and role

                // Redirect to home page
                navigate("/");

                // Clear the form
                setAdminNumber("");
                setPassword("");
            } else {
                const error = await response.json();
                alert(`Login failed: ${error.message}`);
            }
        } catch (error) {
            console.error("Error during login:", error);
            alert("An error occurred. Please try again later.");
        }
    };

    return (
        <div className="loginl-container">
            <div className="image-container">
                <img src="/images/loginRegister/judoWord.png" alt="Judo" className="login-image" />
            </div>
            <div className="form-container">
                <h2>Login</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="adminNumber">Admin Number:</label>
                        <input
                            type="text"
                            id="adminNumber"
                            value={adminNumber}
                            onChange={(e) => setAdminNumber(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Password:</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="login-btn">
                        Login
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;

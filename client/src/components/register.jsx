import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import "./register.css";

const Register = () => {
    const [formData, setFormData] = useState({
        adminNo: "",
        role: "",
        name: "",
        password: "",
        confirmPassword: "",
    });

    const navigate = useNavigate(); // Initialize useNavigate

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        try {
            const response = await fetch("http://localhost:5050/members", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    adminNo: formData.adminNo,
                    role: formData.role,
                    name: formData.name,
                    password: formData.password,
                }),
            });

            if (response.ok) {
                alert("Registration successful!");
                setFormData({
                    adminNo: "",
                    role: "",
                    name: "",
                    password: "",
                    confirmPassword: "",
                });

                // Redirect to the login page
                navigate("/login");
            } else {
                const error = await response.json();
                alert(`Error: ${error.message}`);
            }
        } catch (error) {
            console.error("Error registering user:", error);
            alert("An error occurred. Please try again later.");
        }
    };

    return (
        <div className="registerr-container">
            <div className="image-container">
                <img src="/images/loginRegister/judoWord.png" alt="Judo" className="login-image" />
            </div>
            <div className="form-container">
                <h2>Register</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="adminNo">Admin Number:</label>
                        <input
                            type="text"
                            id="adminNo"
                            name="adminNo"
                            value={formData.adminNo}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="role">Role:</label>
                        <select
                            id="role"
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Role</option>
                            <option value="Exco">Exco</option>
                            <option value="Member">Member</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="name">Name:</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Password:</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm Password:</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <button type="submit">Register</button>
                </form>
            </div>
        </div>
    );
};

export default Register;

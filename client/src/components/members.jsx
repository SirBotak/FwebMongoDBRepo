// member.jsx
import React, { useState, useEffect } from 'react';
import './members.css';
import './header.css';

const Member = () => {
    const [members, setMembers] = useState([]);
    const [currentUserRole, setCurrentUserRole] = useState(null);

    useEffect(() => {
        // Retrieve the current user's role from local storage
        const role = localStorage.getItem('userRole');
        setCurrentUserRole(role);

        // Fetch members from the backend
        fetch("http://localhost:5050/members")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch members");
                }
                return response.json();
            })
            .then((data) => setMembers(data))
            .catch((error) => console.error("Error fetching members:", error));
    }, []);

    const handleDelete = (id) => {
        fetch(`http://localhost:5050/members/${id}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ role: localStorage.getItem("userRole") }), // Pass the role
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to delete member");
                }
                return response.json();
            })
            .then((data) => {
                console.log(data.message);
                // Refresh members list
                setMembers((prev) => prev.filter((member) => member._id !== id));
            })
            .catch((error) => {
                console.error("Error deleting member:", error);
            });
    };


    return (
        <div className="member-container">
            {/* Header Section */}
            <div className="tp-judo-container">
                <h1 className="tp-judo-title">
                    <span className="tp">TP</span>
                    <span className="judo">Judo</span>
                </h1>
                <img src="/images/tpLogo/TP Logo.png" alt="TP Logo" className="tp-logo" />
            </div>

            {/* Page Title */}
            <div className="page-title">
                <p>Members</p>
            </div>

            <hr className="section-divider" />
            <button className="back-button" onClick={() => window.history.back()}>Back</button>

            <h1 className="member-sheet">Member Sheet </h1>
            <table className="member-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Admin Number</th>
                        <th>Role</th>
                        {currentUserRole === "Exco" && <th>Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {members.map((member) => (
                        <tr key={member._id}>
                            <td>{member.name}</td>
                            <td>{member.adminNo}</td>
                            <td>{member.role}</td>
                            {currentUserRole === "Exco" && (
                                <td>
                                    <button
                                        className="delete-button"
                                        onClick={() => handleDelete(member._id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Member;

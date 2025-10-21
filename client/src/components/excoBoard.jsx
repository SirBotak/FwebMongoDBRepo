import React, { useState, useEffect } from "react";
import "./excoBoard.css";
import "./header.css"; // Import header styles

const ExcoBoard = () => {
    const [excoMembers, setExcoMembers] = useState([]);
    const [currentUserRole, setCurrentUserRole] = useState(null);
    const [newExcoMember, setNewExcoMember] = useState({ excoName: "", currentGrade: "", favourites: "", photo: "" });
    const [showAddPopup, setShowAddPopup] = useState(false);

    useEffect(() => {
        const role = localStorage.getItem("userRole");
        setCurrentUserRole(role);

        fetch("http://localhost:5050/excoBoard")
            .then((response) => response.json())
            .then((data) => setExcoMembers(data))
            .catch((error) => console.error("Error fetching Exco members:", error));
    }, []);

    const handleAddExcoMember = () => {
        fetch("http://localhost:5050/excoBoard", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...newExcoMember, role: currentUserRole }),
        })
            .then((response) => response.json())
            .then((data) => {
                setExcoMembers((prev) => [...prev, data]);
                setNewExcoMember({ excoName: "", currentGrade: "", favourites: "", photo: "" });
                setShowAddPopup(false);
            })
            .catch((error) => console.error("Error adding Exco member:", error));
    };

    const handleDeleteExcoMember = (id) => {
        fetch(`http://localhost:5050/excoBoard/${id}`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role: currentUserRole }),
        })
            .then(() => {
                setExcoMembers((prev) => prev.filter((member) => member._id !== id));
            })
            .catch((error) => console.error("Error deleting Exco member:", error));
    };

    return (
        <div className="excoBoard-container">
            <div className="tp-judo-container">
                <h1 className="tp-judo-title">
                    <span className="tp">TP</span>
                    <span className="judo">Judo</span>
                </h1>
                <img src="/images/tpLogo/TP Logo.png" alt="TP Logo" className="tp-logo" />
            </div>
            <div className="page-title">
                <h1>Board of Exco</h1>
            </div>
            <hr className="section-divider" />

            {currentUserRole === "Exco" && (
                <>
                    <button className="add-button" onClick={() => setShowAddPopup(true)}>Add Exco Member</button>
                    {showAddPopup && (
                        <div className="popup-overlay">
                            <div className="popup-content">
                                <h2>Add Exco Member</h2>
                                <input type="text" placeholder="Exco Name" value={newExcoMember.excoName} onChange={(e) => setNewExcoMember({ ...newExcoMember, excoName: e.target.value })} />
                                <input type="text" placeholder="Current Grade" value={newExcoMember.currentGrade} onChange={(e) => setNewExcoMember({ ...newExcoMember, currentGrade: e.target.value })} />
                                <input type="text" placeholder="Favourite Throw" value={newExcoMember.favourites} onChange={(e) => setNewExcoMember({ ...newExcoMember, favourites: e.target.value })} />
                                <input type="text" placeholder="Photo URL" value={newExcoMember.photo} onChange={(e) => setNewExcoMember({ ...newExcoMember, photo: e.target.value })} />
                                <div className="popup-actions">
                                    <button className="confirm-button" onClick={handleAddExcoMember}>Add Member</button>
                                    <button className="cancel-button" onClick={() => setShowAddPopup(false)}>Cancel</button>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}

            <div className="exco-grid">
                {excoMembers.map((member) => (
                    <div key={member._id} className="exco-card">
                        <img src={`/images/excoMember/${member.photo}`} alt={member.excoName} className="exco-photo" />
                        <h2 className="exco-role">{member.role}</h2>
                        <p className="exco-name">{member.excoName}</p>
                        <p className="exco-grade">Current Grade: {member.currentGrade}</p>
                        <p className="exco-favourites">Favourites: {member.favourites}</p>
                        {currentUserRole === "Exco" && (
                            <button className="delete-button" onClick={() => handleDeleteExcoMember(member._id)}>Delete</button>
                        )}
                    </div>
                ))}
            </div>
            <button className="back-button" onClick={() => window.history.back()}>Back</button>
        </div>
    );
};

export default ExcoBoard;

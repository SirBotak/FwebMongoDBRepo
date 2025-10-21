import { useEffect, useState } from "react";
import "./attendance.css";
import './header.css';
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

function Attendance() {
    const [attendance, setAttendance] = useState([]);
    const [currentUserRole, setCurrentUserRole] = useState(""); // State for the user role
    const [editingRow, setEditingRow] = useState(null); // State for the row being edited
    const [showAddAttendancePopup, setShowAddAttendancePopup] = useState(false); // State for showing the add attendance popup
    const [newAttendance, setNewAttendance] = useState({ name: "", adminNo: "", date: "", present: "Yes" }); // New attendance state

    const handleExportToExcel = async () => {
        if (!attendance || attendance.length === 0) {
            console.error("No attendance data available for export.");
            return;
        }

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("AttendanceSheet");

        worksheet.columns = [
            { header: "Name", key: "name", width: 20 },
            { header: "Admin Number", key: "adminNumber", width: 15 },
            { header: "Date", key: "date", width: 12 },
            { header: "Present", key: "present", width: 10 }
        ];

        attendance.forEach((record) => {
            worksheet.addRow({
                name: record.name,
                adminNumber: record.adminNo,
                date: record.date,
                present: record.present ? "Yes" : "No"
            });
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        saveAs(blob, "TP_Judo_Attendance.xlsx");
    };

    useEffect(() => {
        const role = localStorage.getItem("userRole");
        console.log("User Role Retrieved:", role);
        setCurrentUserRole(role);

        fetch("http://localhost:5050/attendance")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch attendance");
                }
                return response.json();
            })
            .then((data) => setAttendance(data))
            .catch((error) => console.error("Error fetching attendance:", error));
    }, []);

    const handleEditClick = (id) => {
        if (currentUserRole !== "Exco") {
            alert("Only Excos can perform this request!");
            return;
        }
        setEditingRow(id);
    };

    const handleSaveClick = (id) => {
        const updatedRecord = attendance.find((record) => record._id === id);
        const currentTime = new Date();
        const attendanceTime = new Date(updatedRecord.date);
        const timeDifference = (currentTime - attendanceTime) / 1000 / 60; // in minutes

        if (timeDifference > 120) {
            alert("You can only alter your attendance within 2 hours of the recorded time.");
            return;
        }

        const formatDate = (date) => {
            const d = new Date(date);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, "0");
            const day = String(d.getDate()).padStart(2, "0");
            return `${year}-${month}-${day}`;
        };

        fetch(`http://localhost:5050/attendance/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                date: formatDate(updatedRecord.date),
                present: updatedRecord.present,
                role: currentUserRole,
                adminNo: updatedRecord.adminNo,
            }),
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to update attendance");
                }
                return response.json();
            })
            .then(() => {
                setEditingRow(null);
            })
            .catch((error) => console.error("Error updating attendance:", error));
    };



    const handleAddAttendance = () => {
        console.log("Adding Attendance Data:", { ...newAttendance, role: currentUserRole }); // Log the data being sent
        console.log("User Role:", currentUserRole); // Log the role to ensure it's properly set

        fetch(`http://localhost:5050/attendance`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ ...newAttendance, role: currentUserRole }),
        })
            .then((response) => {
                return response.text() // Change to text to capture raw response
                    .then((data) => {
                        console.log("Server Response:", data); // Log raw response from the server

                        if (!response.ok) {
                            console.error("Error response data:", data); // Log the error response for debugging
                            throw new Error("Failed to add attendance");
                        }
                        return JSON.parse(data); // Parse JSON after logging
                    });
            })
            .then((data) => {
                setAttendance((prev) => [...prev, data]);
                setNewAttendance({ adminNo: "", name: "", date: "", present: "" });
                setShowAddAttendancePopup(false);
            })
            .catch((error) => {
                console.error("Error adding attendance:", error); // Log any errors in the frontend
            });
    };

    const handleInputChange = (id, field, value) => {
        setAttendance((prev) =>
            prev.map((record) =>
                record._id === id ? { ...record, [field]: value } : record
            )
        );
    };

    return (
        <div className="attendancea-container">
            <div className="attendance-background">
                <div className="tp-judo-container">
                    <h1 className="tp-judo-title">
                        <span className="tp">TP</span>
                        <span className="judo">Judo</span>
                    </h1>
                    <img src="/images/tpLogo/TP Logo.png" alt="TP Logo" className="tp-logo" />
                </div>
                <div className="page-title">
                    <p>Attendance</p>
                </div>
                <hr className="section-divider" />
                <h1 className="attendance-sheet">Attendance Sheet </h1>
                <div className="export-container">
                    {currentUserRole === "Exco" && (
                        <button className="export-button" onClick={handleExportToExcel}>
                            Export as Excel
                        </button>
                    )}
                </div>

                <div className="attendance-table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Admin No</th>
                                <th>Date</th>
                                <th>Present</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attendance.map((record) => (
                                <tr key={record._id}>
                                    <td>{record.name}</td>
                                    <td>{record.adminNo}</td>
                                    <td>
                                        {editingRow === record._id ? (
                                            <input
                                                type="date"
                                                value={record.date}
                                                onChange={(e) =>
                                                    handleInputChange(record._id, "date", e.target.value)
                                                }
                                            />
                                        ) : (
                                            record.date
                                        )}
                                    </td>
                                    <td>
                                        {editingRow === record._id ? (
                                            <select
                                                value={record.present}
                                                onChange={(e) =>
                                                    handleInputChange(record._id, "present", e.target.value)
                                                }
                                            >
                                                <option value="Yes">Yes</option>
                                                <option value="No">No</option>
                                            </select>
                                        ) : (
                                            record.present
                                        )}
                                    </td>
                                    <td>
                                        {currentUserRole === "Exco" && editingRow === record._id ? (
                                            <button onClick={() => handleSaveClick(record._id)}>
                                                Save
                                            </button>
                                        ) : currentUserRole !== "Exco" && editingRow !== record._id ? (
                                            <span>Only Excos can edit</span>
                                        ) : (
                                            <button onClick={() => handleEditClick(record._id)}>
                                                Edit
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Add Attendance Button */}
                {currentUserRole === "Exco" || currentUserRole === "Member" ? (
                    <button className="add-attendance-button" onClick={() => setShowAddAttendancePopup(true)}>
                        Add Attendance
                    </button>
                ) : null}

                {/* Add Attendance Popup */}
                {showAddAttendancePopup && (
                    <div className="popup">
                        <div className="popup-content">
                            <h2>Add Attendance</h2>
                            <input
                                type="text"
                                placeholder="Name"
                                value={newAttendance.name}
                                onChange={(e) =>
                                    setNewAttendance({ ...newAttendance, name: e.target.value })
                                }
                            />
                            <input
                                type="text"
                                placeholder="Admin No"
                                value={newAttendance.adminNo}
                                onChange={(e) =>
                                    setNewAttendance({ ...newAttendance, adminNo: e.target.value })
                                }
                            />
                            <input
                                type="date"
                                value={newAttendance.date}
                                onChange={(e) =>
                                    setNewAttendance({ ...newAttendance, date: e.target.value })
                                }
                            />
                            <select
                                value={newAttendance.present}
                                onChange={(e) =>
                                    setNewAttendance({ ...newAttendance, present: e.target.value })
                                }
                            >
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                            </select>
                            <div className="popup-actions">
                                <button className="confirm-button" onClick={handleAddAttendance}>
                                    Add Attendance
                                </button>
                                <button
                                    className="cancel-button"
                                    onClick={() => setShowAddAttendancePopup(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                <button className="back-button" onClick={() => window.history.back()}>Back</button>
            </div>
        </div>
    );
}

export default Attendance;

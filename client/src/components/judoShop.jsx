import React, { useState, useEffect } from "react";
import "./judoShop.css";
import "./header.css";

const JudoShop = () => {
    const [products, setProducts] = useState([]);
    const [currentUserRole, setCurrentUserRole] = useState(null);
    const [newProduct, setNewProduct] = useState({ itemName: "", price: "", photo: "" });
    const [editProduct, setEditProduct] = useState(null);
    const [showAddPopup, setShowAddPopup] = useState(false);
    const [showEditPopup, setShowEditPopup] = useState(false);

    useEffect(() => {
        const role = localStorage.getItem("userRole");
        setCurrentUserRole(role);

        // Fetch products from the backend
        fetch("http://localhost:5050/judoShop")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch products");
                }
                return response.json();
            })
            .then((data) => setProducts(data))
            .catch((error) => console.error("Error fetching products:", error));
    }, []);

    const handleAddProduct = () => {
        fetch("http://localhost:5050/judoShop", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ ...newProduct, role: currentUserRole }),
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to add product");
                }
                return response.json();
            })
            .then((data) => {
                setProducts((prev) => [...prev, data]);
                setNewProduct({ itemName: "", price: "", photo: "" });
                setShowAddPopup(false);
            })
            .catch((error) => console.error("Error adding product:", error));
    };

    const handleEditProduct = () => {
        fetch(`http://localhost:5050/judoShop/${editProduct._id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ ...editProduct, role: currentUserRole }),
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to update product");
                }
                return response.json();
            })
            .then(() => {
                setProducts((prev) =>
                    prev.map((product) =>
                        product._id === editProduct._id ? editProduct : product
                    )
                );
                setShowEditPopup(false);
                setEditProduct(null);
            })
            .catch((error) => console.error("Error updating product:", error));
    };

    const handleDeleteProduct = (id) => {
        fetch(`http://localhost:5050/judoShop/${id}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ role: currentUserRole }),
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to delete product");
                }
                return response.json();
            })
            .then(() => {
                setProducts((prev) => prev.filter((product) => product._id !== id));
            })
            .catch((error) => console.error("Error deleting product:", error));
    };

    return (
        <div className="judoShop-container">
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
                <p>Judo Shop</p>
            </div>

            <hr className="section-divider" />
            <button className="back-button" onClick={() => window.history.back()}>Back</button>
            {currentUserRole === "Exco" && (
                <>
                    <button className="add-button" onClick={() => setShowAddPopup(true)}>
                        Add Product
                    </button>
                    {showAddPopup && (
                        <div className="popup">
                            <div className="popup-content">
                                <h2>Add Product</h2>
                                <input
                                    type="text"
                                    placeholder="Product Name"
                                    value={newProduct.itemName}
                                    onChange={(e) =>
                                        setNewProduct({ ...newProduct, itemName: e.target.value })
                                    }
                                />
                                <input
                                    type="number"
                                    placeholder="Price"
                                    value={newProduct.price}
                                    onChange={(e) =>
                                        setNewProduct({ ...newProduct, price: e.target.value })
                                    }
                                />
                                <input
                                    type="text"
                                    placeholder="Photo URL"
                                    value={newProduct.photo}
                                    onChange={(e) =>
                                        setNewProduct({ ...newProduct, photo: e.target.value })
                                    }
                                />
                                <div className="popup-actions">
                                    <button className="confirm-button" onClick={handleAddProduct}>
                                        Add Product
                                    </button>
                                    <button
                                        className="cancel-button"
                                        onClick={() => setShowAddPopup(false)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
            <table className="judoShop-table">
                <thead>
                    <tr>
                        <th>Product Name</th>
                        <th>Price</th>
                        <th>Photo</th>
                        {currentUserRole === "Exco" && <th>Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {products.map((product) => (
                        <tr key={product._id}>
                            <td>{product.itemName}</td>
                            <td>${product.price}</td>
                            <td><img
                                src={`/images/judoShop/${product.photo}`}
                                alt={product.itemName}
                                className="judo-product-image"
                            /></td>
                            {currentUserRole === "Exco" && (
                                <td>
                                    <button
                                        className="edit-button"
                                        onClick={() => {
                                            setEditProduct(product);
                                            setShowEditPopup(true);
                                        }}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        className="delete-button"
                                        onClick={() => handleDeleteProduct(product._id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
            {showEditPopup && (
                <div className="popup">
                    <div className="popup-content">
                        <h2>Edit Product</h2>
                        <input
                            type="text"
                            placeholder="Product Name"
                            value={editProduct.itemName}
                            onChange={(e) =>
                                setEditProduct({ ...editProduct, itemName: e.target.value })
                            }
                        />
                        <input
                            type="number"
                            placeholder="Price"
                            value={editProduct.price}
                            onChange={(e) =>
                                setEditProduct({ ...editProduct, price: e.target.value })
                            }
                        />
                        <input
                            type="text"
                            placeholder="Photo URL"
                            value={editProduct.photo}
                            onChange={(e) =>
                                setEditProduct({ ...editProduct, photo: e.target.value })
                            }
                        />
                        <div className="popup-actions">
                            <button className="confirm-button" onClick={handleEditProduct}>
                                Save Changes
                            </button>
                            <button
                                className="cancel-button"
                                onClick={() => {
                                    setShowEditPopup(false);
                                    setEditProduct(null);
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JudoShop;

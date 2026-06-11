import React from 'react'
import { useAuth } from "../context/AuthContext";

const Logout = () => {
    const { logout, isAuthenticated } = useAuth();

    return (
        isAuthenticated && (
            <button onClick={logout}>
                Sign Out
            </button>
        )
    )
}

export default Logout

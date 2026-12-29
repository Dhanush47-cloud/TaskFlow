import { createContext, useContext, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(sessionStorage.getItem("user"));
        } catch {
            return null;
        }
    });

    const [token, setToken] = useState(
        () => sessionStorage.getItem("token")
    );

    const saveSession = (data) => {
        const userData = {
            name: data.name,
            email: data.email,
            role: data.role,
        };

        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem(
            "user",
            JSON.stringify(userData)
        );

        setToken(data.token);
        setUser(userData);
    };

    const login = async (email, password) => {
        const response = await api.post("/auth/login", {
            email,
            password,
        });

        saveSession(response.data);

        return response.data;
    };

    const register = async (name, email, password) => {
        const response = await api.post("/auth/register", {
            name,
            email,
            password,
        });

        saveSession(response.data);

        return response.data;
    };

    const logout = () => {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                login,
                register,
                logout,
                isAuthenticated: Boolean(token && user),
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
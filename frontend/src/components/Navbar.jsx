import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { user } = useAuth();

    return (
        <header className="navbar">
            <div className="navbar-title">
                TaskFlow Workspace
            </div>

            <div className="user-profile">
                <div className="user-avatar">
                    {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>

                <div>
                    <div className="user-name">
                        {user?.name || "User"}
                    </div>
                    <div className="user-role">
                        {user?.role || "USER"}
                    </div>
                </div>
            </div>
        </header>
    );
}
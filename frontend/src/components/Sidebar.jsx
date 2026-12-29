import { NavLink, useNavigate } from "react-router-dom";
import {
    Layers,
    LayoutDashboard,
    ListTodo,
    PlusSquare,
    History,
    LogOut
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const links = [
        { path: "/dashboard", name: "Overview", icon: LayoutDashboard },
        { path: "/jobs", name: "All Jobs", icon: ListTodo },
        { path: "/jobs/create", name: "Create Job", icon: PlusSquare },
        { path: "/executions", name: "Execution History", icon: History },
    ];

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <Layers size={28} />
                <span>TaskFlow</span>
            </div>

            <div className="sidebar-caption">WORKSPACE</div>

            <nav className="sidebar-nav">
                {links.map(({ path, name, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end
                        className={({ isActive }) =>
                            `nav-item ${isActive ? "active" : ""}`
                        }
                    >
                        <Icon size={19} />
                        <span>{name}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-bottom">
                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    <LogOut size={19} />
                    Sign out
                </button>
                <small>TaskFlow v1.0</small>
            </div>
        </aside>
    );
}
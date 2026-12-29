import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Layers,
    CheckCircle2,
    Clock,
    AlertCircle,
    Activity,
    Plus,
    RefreshCw
} from "lucide-react";

import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip
} from "recharts";

import api from "../api/axios";

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [lastUpdated, setLastUpdated] = useState(null);

    const fetchStats = async () => {
        try {
            const response = await api.get("/dashboard/stats");

            setStats(response.data);
            setLastUpdated(new Date());
            setError("");
        } catch {
            setError("Unable to load dashboard statistics.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();

        const interval = setInterval(fetchStats, 10000);

        return () => clearInterval(interval);
    }, []);

    const cards = [
        {
            label: "Total jobs",
            value: stats?.totalJobs,
            icon: Layers,
            color: "#2563eb",
            background: "#eff6ff"
        },
        {
            label: "Completed",
            value: stats?.completedJobs,
            icon: CheckCircle2,
            color: "#16a34a",
            background: "#f0fdf4"
        },
        {
            label: "Pending",
            value: stats?.pendingJobs,
            icon: Clock,
            color: "#d97706",
            background: "#fffbeb"
        },
        {
            label: "Running",
            value: stats?.runningJobs,
            icon: Activity,
            color: "#0891b2",
            background: "#ecfeff"
        },
        {
            label: "Failed",
            value: stats?.failedJobs,
            icon: AlertCircle,
            color: "#dc2626",
            background: "#fef2f2"
        }
    ];

    const chartData = [
        {
            name: "Completed",
            value: stats?.completedJobs || 0,
            color: "#16a34a"
        },
        {
            name: "Pending",
            value: stats?.pendingJobs || 0,
            color: "#f59e0b"
        },
        {
            name: "Running",
            value: stats?.runningJobs || 0,
            color: "#0891b2"
        },
        {
            name: "Failed",
            value: stats?.failedJobs || 0,
            color: "#ef4444"
        }
    ];

    return (
        <div className="dashboard-page">

            <div className="page-heading">
                <div>
                    <h1>Overview</h1>
                    <p>
                        Monitor and manage your scheduled jobs.
                    </p>
                </div>

                <Link
                    to="/jobs/create"
                    className="action-button"
                >
                    <Plus size={18} />
                    New job
                </Link>
            </div>

            {error && (
                <div className="auth-error" role="alert">
                    {error}
                </div>
            )}

            <div className="dashboard-toolbar">
                <span>
                    {lastUpdated
                        ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
                        : "Waiting for statistics"}
                </span>

                <button
                    className="secondary-button"
                    onClick={fetchStats}
                >
                    <RefreshCw size={15} />
                    Refresh
                </button>
            </div>

            <div className="stats-grid">
                {cards.map((card) => (
                    <div
                        className="stat-card"
                        key={card.label}
                    >
                        <div
                            className="stat-icon"
                            style={{
                                color: card.color,
                                background: card.background
                            }}
                        >
                            <card.icon size={22} />
                        </div>

                        <p>{card.label}</p>

                        <h2>
                            {loading ? "..." : card.value ?? "—"}
                        </h2>
                    </div>
                ))}
            </div>

            <div className="dashboard-grid">

                <section className="panel">
                    <h3>Job distribution</h3>
                    <p className="panel-description">
                        Current status of all scheduled jobs.
                    </p>

                    {stats?.totalJobs > 0 ? (
                        <div className="chart-container">
                            <ResponsiveContainer
                                width="100%"
                                height={250}
                            >
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        dataKey="value"
                                        nameKey="name"
                                        innerRadius={65}
                                        outerRadius={95}
                                        paddingAngle={2}
                                    >
                                        {chartData.map((entry) => (
                                            <Cell
                                                key={entry.name}
                                                fill={entry.color}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <p className="empty-state">
                            {loading
                                ? "Loading statistics..."
                                : stats
                                    ? "No jobs available yet."
                                    : "Statistics unavailable."}
                        </p>
                    )}

                    <div className="chart-legend">
                        {chartData.map((item) => (
                            <div key={item.name}>
                                <span
                                    className="legend-dot"
                                    style={{
                                        background: item.color
                                    }}
                                />
                                {item.name}
                                <strong>
                                    {stats ? item.value : "—"}
                                </strong>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="panel">
                    <h3>Execution performance</h3>
                    <p className="panel-description">
                        Overall job processing statistics.
                    </p>

                    <div className="performance-item">
                        <span>Success rate</span>
                        <h2 className="success-text">
                            {stats
                                ? `${stats.successRate}%`
                                : "—"}
                        </h2>

                        <div className="performance-track">
                            <div
                                style={{
                                    width: `${Math.min(
                                        100,
                                        Math.max(0, stats?.successRate || 0)
                                    )}%`
                                }}
                            />
                        </div>
                    </div>

                    <div className="performance-item">
                        <span>Total execution attempts</span>
                        <h2>
                            {stats?.totalExecutions ?? "—"}
                        </h2>
                    </div>

                    <Link
                        className="text-link"
                        to="/executions"
                    >
                        View execution history →
                    </Link>
                </section>
            </div>

            <section className="panel quick-actions">
                <h3>Quick actions</h3>

                <div className="quick-action-links">
                    <Link to="/jobs/create">
                        <Plus size={19} />
                        Schedule a new job
                    </Link>

                    <Link to="/jobs">
                        <Layers size={19} />
                        Manage existing jobs
                    </Link>

                    <Link to="/executions">
                        <Activity size={19} />
                        Review execution logs
                    </Link>
                </div>
            </section>

        </div>
    );
}
import { useEffect, useState } from "react";
import {
    Search,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Activity,
    Clock,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import api from "../api/axios";

export default function ExecutionHistory() {

    const [executions, setExecutions] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("ALL");
    const [worker, setWorker] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);

    const pageSize = 10;

    const fetchExecutions = async () => {

        try {

            const response = await api.get("/executions");

            const data = Array.isArray(response.data)
                ? response.data
                : response.data.content;

            if (!Array.isArray(data)) {
                throw new Error("Unexpected response format");
            }

            setExecutions(data);
            setError("");

        } catch {

            setError(
                "Unable to load execution history. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {

        fetchExecutions();

        const interval = setInterval(
            fetchExecutions,
            10000
        );

        return () => clearInterval(interval);

    }, []);

    const completed = executions.filter(
        (item) => item.status === "COMPLETED"
    ).length;

    const failed = executions.filter(
        (item) => item.status === "FAILED"
    ).length;

    const running = executions.filter(
        (item) => item.status === "RUNNING"
    ).length;

    const finishedExecutions = executions.filter(
        (item) =>
            item.status === "COMPLETED" &&
            item.executionTimeMs != null
    );

    const averageDuration = finishedExecutions.length
        ? finishedExecutions.reduce(
            (sum, item) => sum + item.executionTimeMs,
            0
        ) / finishedExecutions.length
        : null;

    const workers = [
        ...new Set(
            executions
                .map((item) => item.workerId)
                .filter(Boolean)
        )
    ].sort();

    const filteredExecutions = executions
        .filter((item) => {

            const keyword = search.trim().toLowerCase();

            const matchesSearch =
                String(item.jobId).includes(keyword) ||
                String(item.id).includes(keyword) ||
                (item.workerId || "")
                    .toLowerCase()
                    .includes(keyword) ||
                (item.errorMessage || "")
                    .toLowerCase()
                    .includes(keyword);

            const matchesStatus =
                status === "ALL" ||
                item.status === status;

            const matchesWorker =
                worker === "ALL" ||
                item.workerId === worker;

            return matchesSearch &&
                matchesStatus &&
                matchesWorker;
        })
        .sort((a, b) => b.id - a.id);

    const totalPages = Math.max(
        1,
        Math.ceil(
            filteredExecutions.length / pageSize
        )
    );

    const currentPage = Math.min(page, totalPages);

    const visibleExecutions = filteredExecutions.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const formatDate = (value) => {

        if (!value) return "—";

        return new Date(value).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });
    };

    const formatDuration = (value) => {

        if (value == null) return "—";

        if (value < 1000) {
            return `${value} ms`;
        }

        return `${(value / 1000).toFixed(2)} s`;
    };

    const metrics = [
        {
            label: "Successful attempts",
            value: completed,
            icon: CheckCircle2,
            color: "green"
        },
        {
            label: "Failed attempts",
            value: failed,
            icon: XCircle,
            color: "red"
        },
        {
            label: "Running attempts",
            value: running,
            icon: Activity,
            color: "blue"
        },
        {
            label: "Avg. successful duration",
            value: formatDuration(averageDuration),
            icon: Clock,
            color: "orange"
        }
    ];

    return (
        <div>

            <div className="page-heading">
                <div>
                    <h1>Execution History</h1>
                    <p>
                        Monitor job attempts, worker activity
                        and execution performance.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    onClick={fetchExecutions}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="auth-error" role="alert">
                    {error}
                </div>
            )}

            <div className="execution-metrics">

                {metrics.map((metric) => {

                    const Icon = metric.icon;

                    return (
                        <div
                            className="execution-metric"
                            key={metric.label}
                        >
                            <div className={
                                `execution-icon ${metric.color}`
                            }>
                                <Icon size={21} />
                            </div>

                            <span>{metric.label}</span>

                            <strong>
                                {loading ? "—" : metric.value}
                            </strong>
                        </div>
                    );
                })}

            </div>

            <section className="panel jobs-panel">

                <div className="jobs-toolbar">

                    <div className="search-field">

                        <Search size={18} />

                        <input
                            aria-label="Search executions"
                            placeholder="Search job ID, worker or error..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />

                    </div>

                    <select
                        aria-label="Filter by status"
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="ALL">All statuses</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="FAILED">Failed</option>
                        <option value="RUNNING">Running</option>
                    </select>

                    <select
                        aria-label="Filter by worker"
                        value={worker}
                        onChange={(e) => {
                            setWorker(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="ALL">All workers</option>

                        {workers.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}

                    </select>

                </div>

                <div className="table-summary">

                    {loading
                        ? "Loading execution history..."
                        : `${filteredExecutions.length} execution records`}

                </div>

                <div className="table-wrapper">

                    <table className="data-table">

                        <thead>
                            <tr>
                                <th>Execution ID</th>
                                <th>Job ID</th>
                                <th>Worker</th>
                                <th>Attempt</th>
                                <th>Status</th>
                                <th>Started at</th>
                                <th>Duration</th>
                                <th>Error details</th>
                            </tr>
                        </thead>

                        <tbody>

                            {visibleExecutions.map((item) => (

                                <tr key={item.id}>

                                    <td>#{item.id}</td>

                                    <td>
                                        <span className="execution-job-id">
                                            #{item.jobId}
                                        </span>
                                    </td>

                                    <td>
                                        {item.workerId || "—"}
                                    </td>

                                    <td>
                                        Attempt {item.attemptNumber}
                                    </td>

                                    <td>
                                        <span className={
                                            `status-pill ${item.status?.toLowerCase()}`
                                        }>
                                            {item.status}
                                        </span>
                                    </td>

                                    <td>
                                        {formatDate(item.startedAt)}
                                    </td>

                                    <td>
                                        {formatDuration(
                                            item.executionTimeMs
                                        )}
                                    </td>

                                    <td>
                                        <div
                                            className="execution-error"
                                            title={item.errorMessage || ""}
                                        >
                                            {item.errorMessage || "—"}
                                        </div>
                                    </td>

                                </tr>
                            ))}

                            {loading && (
                                <tr>
                                    <td colSpan={8} className="empty-state">
                                        Loading execution history...
                                    </td>
                                </tr>
                            )}

                            {!loading &&
                                visibleExecutions.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="empty-state">
                                        {error
                                            ? "Execution history unavailable."
                                            : "No matching executions found."}
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>

                </div>

                <div className="pagination">

                    <span>
                        Page {currentPage} of {totalPages}
                    </span>

                    <div className="pagination-buttons">

                        <button
                            className="secondary-button"
                            disabled={currentPage === 1}
                            onClick={() =>
                                setPage(currentPage - 1)
                            }
                        >
                            <ChevronLeft size={16} />
                            Previous
                        </button>

                        <button
                            className="secondary-button"
                            disabled={currentPage === totalPages}
                            onClick={() =>
                                setPage(currentPage + 1)
                            }
                        >
                            Next
                            <ChevronRight size={16} />
                        </button>

                    </div>

                </div>

            </section>

        </div>
    );
}
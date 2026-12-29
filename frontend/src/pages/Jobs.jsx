import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import api from "../api/axios";

export default function Jobs() {
    const [jobs, setJobs] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("ALL");
    const [priority, setPriority] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);

    const pageSize = 10;

    const fetchJobs = async () => {
        try {
            const response = await api.get("/jobs");

            const data = Array.isArray(response.data)
                ? response.data
                : response.data.content;

            if (!Array.isArray(data)) {
                throw new Error("Unexpected response format");
            }

            setJobs(data);
            setError("");
        } catch {
            setError("Unable to load jobs. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();

        const interval = setInterval(fetchJobs, 10000);

        return () => clearInterval(interval);
    }, []);

    const filteredJobs = jobs
        .filter((job) => {
            const keyword = search.trim().toLowerCase();

            const matchesSearch =
                String(job.id).includes(keyword) ||
                (job.name || "").toLowerCase().includes(keyword) ||
                (job.jobType || "").toLowerCase().includes(keyword);

            const matchesStatus =
                status === "ALL" || job.status === status;

            const matchesPriority =
                priority === "ALL" || job.priority === priority;

            return matchesSearch &&
                matchesStatus &&
                matchesPriority;
        })
        .sort((a, b) => b.id - a.id);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredJobs.length / pageSize)
    );

    const currentPage = Math.min(page, totalPages);

    const visibleJobs = filteredJobs.slice(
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
            minute: "2-digit"
        });
    };

    return (
        <div>
            <div className="page-heading">
                <div>
                    <h1>All Jobs</h1>
                    <p>
                        View and monitor your scheduled jobs.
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

            <section className="panel jobs-panel">

                <div className="jobs-toolbar">

                    <div className="search-field">
                        <Search size={18} />

                        <input
                            aria-label="Search jobs"
                            placeholder="Search jobs..."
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
                        <option value="PENDING">Pending</option>
                        <option value="RUNNING">Running</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="FAILED">Failed</option>
                    </select>

                    <select
                        aria-label="Filter by priority"
                        value={priority}
                        onChange={(e) => {
                            setPriority(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="ALL">All priorities</option>
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="CRITICAL">Critical</option>
                    </select>

                    <button
                        className="secondary-button"
                        onClick={fetchJobs}
                    >
                        <RefreshCw size={15} />
                        Refresh
                    </button>
                </div>

                <div className="table-summary">
                    {loading
                        ? "Loading jobs..."
                        : `${filteredJobs.length} jobs found`}
                </div>

                <div className="table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Job name</th>
                                <th>Status</th>
                                <th>Priority</th>
                                <th>Scheduled at</th>
                                <th>Worker</th>
                                <th>Retries</th>
                            </tr>
                        </thead>

                        <tbody>
                            {visibleJobs.map((job) => (
                                <tr key={job.id}>
                                    <td>#{job.id}</td>

                                    <td>
                                        <div className="job-name">
                                            {job.name}
                                        </div>

                                        <div className="job-type">
                                            {job.jobType?.replaceAll("_", " ")}
                                        </div>
                                    </td>

                                    <td>
                                        <span className={
                                            `status-pill ${job.status?.toLowerCase()}`
                                        }>
                                            {job.status}
                                        </span>
                                    </td>

                                    <td>
                                        <span className={
                                            `priority-pill ${job.priority?.toLowerCase()}`
                                        }>
                                            {job.priority}
                                        </span>
                                    </td>

                                    <td>
                                        {formatDate(job.scheduledAt)}
                                    </td>

                                    <td>
                                        {job.workerId || "Unassigned"}
                                    </td>

                                    <td>
                                        {job.retryCount} / {job.maxRetries}
                                    </td>
                                </tr>
                            ))}

                            {!loading && visibleJobs.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="empty-state">
                                        {error
                                            ? "Jobs are currently unavailable."
                                            : "No matching jobs found."}
                                    </td>
                                </tr>
                            )}

                            {loading && (
                                <tr>
                                    <td colSpan={7} className="empty-state">
                                        Loading jobs...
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
                            onClick={() => setPage(currentPage - 1)}
                        >
                            <ChevronLeft size={16} />
                            Previous
                        </button>

                        <button
                            className="secondary-button"
                            disabled={currentPage === totalPages}
                            onClick={() => setPage(currentPage + 1)}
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
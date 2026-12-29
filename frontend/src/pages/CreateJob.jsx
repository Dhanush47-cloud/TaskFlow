import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, CalendarClock, Info } from "lucide-react";
import api from "../api/axios";

export default function CreateJob() {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        name: "",
        description: "",
        jobType: "REPORT_GENERATION",
        priority: "MEDIUM",
        scheduledAt: "",
        maxRetries: 3,
        payload: "{}"
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");

        if (!form.name.trim()) {
            setError("Please enter a job name.");
            return;
        }

        if (
            !form.scheduledAt ||
            new Date(form.scheduledAt) <= new Date()
        ) {
            setError("Please select a future date and time.");
            return;
        }

        try {
            JSON.parse(form.payload);
        } catch {
            setError("Payload must contain valid JSON.");
            return;
        }

        setLoading(true);

        try {

            await api.post("/jobs", {
                ...form,
                name: form.name.trim(),
                maxRetries: Number(form.maxRetries),
                scheduledAt: form.scheduledAt.length === 16
                    ? form.scheduledAt + ":00"
                    : form.scheduledAt
            });

            navigate("/jobs");

        } catch (err) {

            const message = err.response?.data?.message;

            setError(
                typeof message === "string"
                    ? message
                    : "Unable to create job. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div>

            <Link to="/jobs" className="back-link">
                <ArrowLeft size={16} />
                Back to all jobs
            </Link>

            <div className="page-heading">
                <div>
                    <h1>Create Job</h1>
                    <p>
                        Configure and schedule a new automated job.
                    </p>
                </div>
            </div>

            <div className="create-job-layout">

                <section className="panel create-job-panel">

                    <h2>Job configuration</h2>
                    <p className="form-subtitle">
                        Enter the details of the job you want to schedule.
                    </p>

                    {error && (
                        <div className="auth-error" role="alert">
                            {error}
                        </div>
                    )}

                    <form
                        className="job-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="job-form-field">
                            <label htmlFor="name">Job name *</label>
                            <input
                                id="name"
                                name="name"
                                placeholder="e.g. Daily Sales Report"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="job-form-field">
                            <label htmlFor="description">
                                Description
                            </label>

                            <textarea
                                id="description"
                                name="description"
                                placeholder="Describe what this job should do..."
                                value={form.description}
                                onChange={handleChange}
                                rows={3}
                            />
                        </div>

                        <div className="job-form-row">

                            <div className="job-form-field">
                                <label htmlFor="jobType">
                                    Job type *
                                </label>

                                <select
                                    id="jobType"
                                    name="jobType"
                                    value={form.jobType}
                                    onChange={handleChange}
                                >
                                    <option value="REPORT_GENERATION">
                                        Report Generation
                                    </option>

                                    <option value="EMAIL_NOTIFICATION">
                                        Email Notification
                                    </option>

                                    <option value="DATA_PROCESSING">
                                        Data Processing
                                    </option>
                                </select>
                            </div>

                            <div className="job-form-field">
                                <label htmlFor="priority">
                                    Priority *
                                </label>

                                <select
                                    id="priority"
                                    name="priority"
                                    value={form.priority}
                                    onChange={handleChange}
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                    <option value="CRITICAL">Critical</option>
                                </select>
                            </div>

                        </div>

                        <div className="job-form-row">

                            <div className="job-form-field">
                                <label htmlFor="scheduledAt">
                                    Scheduled date and time *
                                </label>

                                <input
                                    id="scheduledAt"
                                    type="datetime-local"
                                    name="scheduledAt"
                                    value={form.scheduledAt}
                                    onChange={handleChange}
                                    required
                                />

                                <small>
                                    Select a future date and time.
                                </small>
                            </div>

                            <div className="job-form-field">
                                <label htmlFor="maxRetries">
                                    Maximum retries *
                                </label>

                                <input
                                    id="maxRetries"
                                    type="number"
                                    name="maxRetries"
                                    min="0"
                                    max="10"
                                    value={form.maxRetries}
                                    onChange={handleChange}
                                    required
                                />

                                <small>
                                    Number of retry attempts after failure.
                                </small>
                            </div>

                        </div>

                        <div className="job-form-field">
                            <label htmlFor="payload">
                                Payload (JSON)
                            </label>

                            <textarea
                                id="payload"
                                className="json-input"
                                name="payload"
                                value={form.payload}
                                onChange={handleChange}
                                rows={5}
                            />

                            <small>
                                Additional parameters required by the job.
                            </small>
                        </div>

                        <div className="job-form-actions">

                            <Link
                                to="/jobs"
                                className="secondary-button"
                            >
                                Cancel
                            </Link>

                            <button
                                type="submit"
                                className="action-button"
                                disabled={loading}
                            >
                                <CalendarClock size={18} />

                                {loading
                                    ? "Scheduling..."
                                    : "Schedule job"}
                            </button>

                        </div>

                    </form>
                </section>

                <aside className="panel job-help-panel">

                    <div className="job-help-title">
                        <Info size={20} />
                        <h3>Scheduling guide</h3>
                    </div>

                    <h4>Job types</h4>

                    <p>
                        <strong>Report Generation</strong>
                        <br />
                        Generate scheduled business reports.
                    </p>

                    <p>
                        <strong>Email Notification</strong>
                        <br />
                        Process automated notification tasks.
                    </p>

                    <p>
                        <strong>Data Processing</strong>
                        <br />
                        Execute background data processing tasks.
                    </p>

                    <hr />

                    <h4>Priority levels</h4>

                    <p>Critical — Highest priority</p>
                    <p>High — Important tasks</p>
                    <p>Medium — Standard tasks</p>
                    <p>Low — Non-urgent tasks</p>

                    <hr />

                    <h4>Automatic retries</h4>

                    <p>
                        Failed jobs can be automatically retried
                        according to your retry configuration.
                    </p>

                    <hr />

                    <h4>Demo environment</h4>

                    <p>
                        Job types currently simulate background
                        processing for demonstration purposes.
                    </p>

                </aside>

            </div>

        </div>
    );
}
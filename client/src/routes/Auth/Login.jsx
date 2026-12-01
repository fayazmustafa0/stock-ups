import { useState } from "react";
import { Link, useLocation, useNavigate, useOutletContext } from "react-router";
import { login } from "../../api";
import "./Auth.css";

const Login = () => {
    const { onLogin } = useOutletContext();
    const navigate = useNavigate();
    const location = useLocation();

    const [form, setForm] = useState({ username: "", password: "" });
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    /* Set by the signup page after an account is created */
    const notice = location.state?.notice;

    const handleChange = (event) => {
        setForm({ ...form, [event.target.name]: event.target.value });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setBusy(true);
        try {
            /* The server stores usernames in lowercase */
            const user = await login(form.username.trim().toLowerCase(), form.password);
            onLogin(user);
            navigate("/");
        } catch (err) {
            setError(err.message);
            setBusy(false);
        }
    };

    return (
        <main className="container auth">
            <h1>Log in</h1>
            <p className="auth-lede">Welcome back. Log in to see your watchlist.</p>

            {notice && <p className="form-notice" role="status">{notice}</p>}

            <form className="auth-form" onSubmit={handleSubmit}>
                <div className="field">
                    <label htmlFor="username">Username</label>
                    <input id="username" name="username" className="input" autoComplete="username"
                        value={form.username} onChange={handleChange} required />
                </div>
                <div className="field">
                    <label htmlFor="password">Password</label>
                    <input id="password" name="password" type="password" className="input"
                        autoComplete="current-password" value={form.password} onChange={handleChange} required />
                </div>

                {error && <p className="form-error" role="alert">{error}</p>}

                <button type="submit" className="btn btn-primary" disabled={busy}>
                    {busy ? "Logging in..." : "Log in"}
                </button>
            </form>

            <p className="auth-switch">
                New to StockUp? <Link to="/signup">Create an account</Link>
            </p>
        </main>
    );
};

export default Login;

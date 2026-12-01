import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { signup } from "../../api";
import "./Auth.css";

const Signup = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({ firstname: "", lastname: "", username: "", password: "" });
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const handleChange = (event) => {
        setForm({ ...form, [event.target.name]: event.target.value });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setBusy(true);
        try {
            const message = await signup(form);
            /* Account created: send them to log in, with the server's confirmation */
            navigate("/login", { state: { notice: message } });
        } catch (err) {
            setError(err.status === 409 ? "That username is taken. Try another." : err.message);
            setBusy(false);
        }
    };

    return (
        <main className="container auth">
            <h1>Create your account</h1>
            <p className="auth-lede">Save the stocks you follow in one place.</p>

            <form className="auth-form" onSubmit={handleSubmit}>
                <div className="field-row">
                    <div className="field">
                        <label htmlFor="firstname">First name</label>
                        <input id="firstname" name="firstname" className="input" autoComplete="given-name"
                            value={form.firstname} onChange={handleChange} required />
                    </div>
                    <div className="field">
                        <label htmlFor="lastname">Last name</label>
                        <input id="lastname" name="lastname" className="input" autoComplete="family-name"
                            value={form.lastname} onChange={handleChange} required />
                    </div>
                </div>
                <div className="field">
                    <label htmlFor="username">Username</label>
                    <input id="username" name="username" className="input" autoComplete="username"
                        value={form.username} onChange={handleChange} required />
                </div>
                <div className="field">
                    <label htmlFor="password">Password</label>
                    <input id="password" name="password" type="password" className="input"
                        autoComplete="new-password" value={form.password} onChange={handleChange} required />
                </div>

                {error && <p className="form-error" role="alert">{error}</p>}

                <button type="submit" className="btn btn-primary" disabled={busy}>
                    {busy ? "Creating account..." : "Create account"}
                </button>
            </form>

            <p className="auth-switch">
                Already have an account? <Link to="/login">Log in</Link>
            </p>
        </main>
    );
};

export default Signup;

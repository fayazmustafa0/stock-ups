import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import Ticker from "../components/ticker/Ticker";
import finnhubLogo from "../assets/finnhub.png";
import "./Layout.css";

/* Remember the user login across page refreshes */
const STORAGE_KEY = "stockup-user";

const readStoredUser = () => {
    try {
        return JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    } catch {
        return null;
    }
};

const Layout = () => {
    const navigate = useNavigate();

    /* Login state: the user object returned by the server, or null */
    const [user, setUser] = useState(readStoredUser);

    /* Sets the logged-in user */
    const handleLogin = (loggedInUser) => {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(loggedInUser));
        setUser(loggedInUser);
    };

    /* Logs out the user and navigates to the home page */
    const handleLogout = () => {
        sessionStorage.removeItem(STORAGE_KEY);
        setUser(null);
        navigate("/");
    };

    /* JSX */
    return (
        <div className="app">
            <Ticker />

            <nav className="nav" aria-label="Main">
                <div className="container nav-inner">
                    <ul className="nav-links">
                        <li><NavLink to="/" end>Home</NavLink></li>
                        <li><NavLink to="/browse">Browse</NavLink></li>
                        <li><NavLink to="/watchlist">Watchlist</NavLink></li>
                    </ul>

                    {user ? (
                        <div className="nav-user">
                            <span className="nav-name">{user.f_name}</span>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                                Log out
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-primary btn-sm">Log in</Link>
                    )}
                </div>
            </nav>

            <div className="app-body">
                <Outlet context={{ user, onLogin: handleLogin }} />
            </div>

            <footer className="footer">
                <div className="container footer-inner">
                    <img src={finnhubLogo} alt="" className="footer-logo" />
                    <span>
                        Market data from <a href="https://finnhub.io" target="_blank" rel="noreferrer">Finnhub</a>
                    </span>
                </div>
            </footer>
        </div>
    );
};

export default Layout;

import { Link, useOutletContext } from "react-router";

const Watchlist = () => {
    const { user } = useOutletContext();

    return (
        <main className="container page">
            <h1>Your watchlist</h1>

            {user ? (
                <p className="page-lede">
                    Nothing here yet. <Link to="/browse">Browse stocks</Link> to find ones you want to follow.
                </p>
            ) : (
                <>
                    <p className="page-lede">Log in to see the stocks you follow.</p>
                    <p style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
                        <Link to="/login" className="btn btn-primary">Log in</Link>
                        <Link to="/signup" className="btn btn-ghost">Create account</Link>
                    </p>
                </>
            )}
        </main>
    );
};

export default Watchlist;

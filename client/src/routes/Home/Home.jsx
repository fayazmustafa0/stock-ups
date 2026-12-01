import { Link, useOutletContext } from "react-router";
import SearchBar from "../../components/search/SearchBar";
import "./Home.css";

const Home = () => {
    const { user } = useOutletContext();

    return (
        <main className="container">
            <div className="home">
                <section className="hero">
                    <h1>Keep the stocks you care about in sight.</h1>
                    <p className="hero-lede">
                        StockUp helps you follow the companies you&rsquo;re interested in. Look up any
                        stock, see how it&rsquo;s trading, and save your picks to a watchlist you can
                        come back to.
                    </p>
                </section>

                <section className="signup-prompt" aria-label="Account">
                    {user ? (
                        <>
                            <p>
                                <strong>Welcome back, {user.f_name}.</strong> Pick up where you left off.
                            </p>
                            <Link to="/watchlist" className="btn btn-primary">Open your watchlist</Link>
                        </>
                    ) : (
                        <>
                            <p>
                                <strong>New to StockUp?</strong> Create an account to start your watchlist.
                            </p>
                            <Link to="/signup" className="btn btn-primary">Create account</Link>
                        </>
                    )}
                </section>

                <section className="home-search">
                    <h2>Browse stock data</h2>
                    <SearchBar />
                </section>
            </div>
        </main>
    );
};

export default Home;

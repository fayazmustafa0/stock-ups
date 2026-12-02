import { useState } from "react";
import { useNavigate } from "react-router";
import Icon from "../Icon";
import searchIcon from "../../assets/search.svg";
import "./SearchBar.css";

/* Sends the visitor to /browse?q=... where the results are listed */
const SearchBar = ({ initialValue = "" }) => {
    const navigate = useNavigate();
    const [value, setValue] = useState(initialValue);

    const handleSubmit = (event) => {
        event.preventDefault();
        const query = value.trim();
        if (query) {
            navigate(`/browse?q=${encodeURIComponent(query)}`);
        }
    };

    return (
        <form className="search-bar" role="search" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="stock-search">Search for a stock</label>
            <input
                id="stock-search"
                className="input"
                type="search"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="Company name or ticker"
                autoComplete="off"
                maxLength={50}
            />
            <button type="submit" className="btn btn-primary">Search</button>
        </form>
    );
};

export default SearchBar;

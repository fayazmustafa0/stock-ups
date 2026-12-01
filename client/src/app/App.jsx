/* Browser router */
import { createBrowserRouter, RouterProvider } from "react-router";
/* Layout for the app (ticker & nav bar are persistent) */
import Layout from "./Layout";
/* Route pages */
import Home from "../routes/Home/Home";
import Browse from "../routes/Search/Browse";
import Watchlist from "../routes/Watchlist/Watchlist";
import Login from "../routes/Auth/Login";
import Signup from "../routes/Auth/Signup";

const router = createBrowserRouter([
    { path: "/",
        /* Always display the layout */
        Component: Layout,
        /* Nest routes as children of the layout */
        children: [
            { index: true, Component: Home },
            { path: "browse", Component: Browse },
            { path: "watchlist", Component: Watchlist },
            { path: "login", Component: Login },
            { path: "signup", Component: Signup }
        ]
    }
]);

/* Final app consists only of the router */
const App = () => <RouterProvider router={router} />;
export default App;

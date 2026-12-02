import "./Icon.css";
/* Icon drawn from an svg file but colored with the surrounding text color */
const Icon = ({ src }) => (
    <span
        className="icon"
        style={{ "--icon": `url("${src.replace(/"/g, "%22")}")` }}
    />
);

export default Icon;
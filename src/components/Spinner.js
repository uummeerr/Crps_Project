// A small, thin ring that turns while something is saving. Takes the colour
// and size of the text around it. Styles in src/app/globals.css (.spinner).
export default function Spinner({ className }) {
  return <span className={className ? `spinner ${className}` : "spinner"} aria-hidden="true" />;
}

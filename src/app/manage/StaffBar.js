import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "./actions";

// The strip at the top of each staff page: who is logged in, and log out.
export default function StaffBar({ role, children }) {
  return (
    <div className="staff-bar">
      <p>
        Logged in as <strong>{role === "doctor" ? "Doctor" : "Receptionist"}</strong>
      </p>
      <div className="staff-bar-actions">
        {children}
        <Link className="link" href="/">
          View site
        </Link>
        <form action={logout}>
          <button type="submit" className="btn btn-light btn-small">
            <LogOut aria-hidden="true" />
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}

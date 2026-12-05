import "../manage.css";

// The staff area: login at /manage, the doctor's blog editor at
// /manage/doctor and the receptionist's booking requests at
// /manage/receptionist. Logins are in src/lib/auth.js.

export const metadata = {
  title: { default: "Staff", template: "%s | Staff" },
  robots: { index: false, follow: false },
};

export default function ManageLayout({ children }) {
  return children;
}

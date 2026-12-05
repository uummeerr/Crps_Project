import PageHeader from "@/components/PageHeader";
import PageTransition from "@/components/chrome/PageTransition";
import LoginForm from "./LoginForm";

export const metadata = { title: "Login" };

// The staff login. Someone already logged in is sent on to their own page by
// src/proxy.js before this is shown.
export default function ManageLoginPage() {
  return (
    <PageTransition>
      <PageHeader
        className="page-head-compact manage-head"
        title="Staff login."
        accent="login."
        intro="For the clinic team. Doctors manage the blog; receptionists see the call requests from the contact page."
      />
      <section className="section white tight">
        <div className="wrap manage-narrow">
          <LoginForm />
        </div>
      </section>
    </PageTransition>
  );
}

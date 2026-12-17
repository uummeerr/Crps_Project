import Headline from "@/components/Headline";
import { achievements } from "@/content/doctor";
import { isGranted, patents } from "@/content/patents";

// Two plain lists under the header of the Expertise page: the doctor's patents
// with the countries they were filed in, then his notable achievements.

// The countries of a patent's filings, each once. "International" (a PCT
// filing) is a route to many countries, not a country, so it is left out.
function countries(filings) {
  return [...new Set(filings.map(([country]) => country))].filter((country) => country !== "International").join(", ");
}

export default function DoctorShowcase() {
  return (
    <section className="section showcase" aria-labelledby="patents-title">
      <div className="wrap">
        <h2 id="patents-title">
          <Headline text="Patent portfolio." accent="portfolio" />
        </h2>
        <ul>
          {patents.map(({ title, filings }) => {
            const granted = countries(filings.filter(([, , , status]) => isGranted(status)));
            return (
              <li key={title}>
                <h3>{title}</h3>
                <div>
                  <p>Filed in: {countries(filings)}</p>
                  {granted ? <p className="granted">Granted in: {granted}</p> : null}
                </div>
              </li>
            );
          })}
        </ul>

        <h2 id="achievements-title">
          <Headline text="Notable achievements." accent="achievements" />
        </h2>
        <ul aria-labelledby="achievements-title">
          {achievements.map(({ title, status }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{status}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import PageHeader from "@/components/PageHeader";
import PageTransition from "@/components/chrome/PageTransition";
import { footage, stock } from "@/content/stock";

export const metadata = { title: "Media credits" };

export default function MediaCreditsPage() {
  return (
    <PageTransition>
      <PageHeader crumb="Media credits" title="Media credits" />
      <section className="section tight white">
        <div className="wrap media-credits">
          <div>
            <h2>Sample photos</h2>
            <ul>
              {Object.values(stock).map((photo) => (
                <li key={photo.src}>
                  <a href={photo.source}>{photo.credit}</a> ({photo.licence}), via Wikimedia Commons.
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Film footage</h2>
            <ul>
              {footage.map((clip) => (
                <li key={clip.source}>
                  <a href={clip.source}>{clip.credit}</a>, via Pexels.
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

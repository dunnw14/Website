import { Link, Navigate, useParams } from "react-router-dom";
import { getCaseStudy, getNeighbours, isRetired, metaLine, sizeRatio } from "../data/content.js";
import { Artefact } from "../components/Media.jsx";
import Reveal from "../components/Reveal.jsx";
import useTitle from "../components/useTitle.js";
import NotFound from "./NotFound.jsx";
import "./CaseStudyDetail.css";

function Section({ label, children }) {
  return (
    <Reveal as="section" className="split">
      <h2>{label}</h2>
      <div>{children}</div>
    </Reveal>
  );
}

/** A beat that makes a point: the point as a headline, then the evidence. */
function Point({ headline, body, rows }) {
  return (
    <>
      <h3 className="cs-point">{headline}</h3>
      {body.map((text) => (
        <p className="lead measure cs-para" key={text}>
          {text}
        </p>
      ))}
      <dl className="cs-rows">
        {rows.map((row) => (
          <div key={row.title}>
            <dt>{row.title}</dt>
            <dd>{row.desc}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** Artefacts that back up the beat directly above them. */
function Evidence({ items }) {
  if (!items?.length) return null;
  return (
    <section className="cs-band cs-samples" aria-label="Evidence">
      <div className="shell">
        <div className="cs-sample-grid">
          {items.map((item) => {
            // Very wide artefacts (journey maps, process strips) take the
            // full width; squarer ones sit two-up.
            const wide = sizeRatio(item) > 1.95 || items.length === 1;
            return (
              <Reveal key={item.src} className={wide ? "is-wide" : ""}>
                <Artefact
                  item={item}
                  sizes={wide ? "(max-width: 1480px) 94vw, 1400px" : "(max-width: 820px) 94vw, 46vw"}
                />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * One template for every case study, told in four beats:
 * the ask → what I found → what I decided → what happened.
 */
export default function CaseStudyDetail() {
  const { slug } = useParams();
  const item = getCaseStudy(slug);
  useTitle(item?.title ?? "Page not found");

  if (isRetired(slug)) return <Navigate to="/case-studies" replace />;
  if (!item) return <NotFound />;

  const { previous, next } = getNeighbours(slug);

  return (
    <article className="cs">
      <div className="shell">
        <Link to="/case-studies" className="link grey cs-back">
          <span aria-hidden="true">←</span> All case studies
        </Link>

        <header className="cs-head">
          <p className="eyebrow">{metaLine(item)}</p>
          <h1 className="display">{item.title}</h1>
          <p className="lead cs-overview">{item.summary}</p>
          <dl className="cs-facts">
            {Object.entries(item.facts).map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </header>
      </div>

      <div className="cs-band">
        <div className="shell">
          <Artefact item={item.media.hero} sizes="(max-width: 1480px) 94vw, 1400px" eager />
        </div>
      </div>

      <div className="shell cs-body">
        <Section label="The ask">
          {item.ask.map((text) => (
            <p className="lead measure" key={text}>
              {text}
            </p>
          ))}
        </Section>

        <Section label="What I led">
          <p className="lead measure">{item.part.intro}</p>
          <dl className="cs-rows">
            {item.part.rows.map((row) => (
              <div key={row.title}>
                <dt>{row.title}</dt>
                <dd>{row.desc}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section label="What I found">
          <Point {...item.found} />
        </Section>
      </div>

      <Evidence items={item.media.found} />

      <div className="shell cs-body">
        <Section label="What I decided">
          <Point {...item.decided} />
        </Section>
      </div>

      <Evidence items={item.media.decided} />

      <div className="shell cs-body">
        <Section label="What happened">
          {item.happened.body.map((text) => (
            <p className="lead measure" key={text}>
              {text}
            </p>
          ))}
        </Section>

        <Section label="What I took from it">
          <p className="cs-point measure">{item.happened.took}</p>
        </Section>

        <nav className="cs-pager" aria-label="Case study navigation">
          {previous ? (
            <Link to={`/case-studies/${previous.slug}`} className="cs-pager-link">
              <span className="grey">
                <span aria-hidden="true">←</span> Previous
              </span>
              <span className="cs-pager-title">{previous.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={`/case-studies/${next.slug}`} className="cs-pager-link is-next">
              <span className="grey">
                Next <span aria-hidden="true">→</span>
              </span>
              <span className="cs-pager-title">{next.title}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </div>
    </article>
  );
}

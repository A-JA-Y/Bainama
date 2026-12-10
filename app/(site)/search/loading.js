export default function SearchLoading() {
  return (
    <>
      <section className="page-hero search-hero">
        <div className="container page-hero__inner">
          <h1>Search property, just ask</h1>
          <p className="page-hero__lede" role="status">
            Reading your question…
          </p>
        </div>
      </section>
      <section className="section section--tight search-results" aria-hidden="true">
        <div className="container">
          <div className="search-grid search-grid--loading">
            <div />
            <div />
            <div />
          </div>
        </div>
      </section>
    </>
  );
}

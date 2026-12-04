function PagePlaceholder({ icon: Icon, eyebrow, title, description, note }) {
  return (
    <section className="page">
      <header className="page__header">
        {Icon && (
          <span className="page__icon" aria-hidden="true">
            <Icon size={26} strokeWidth={2} />
          </span>
        )}
        {eyebrow && <p className="page__eyebrow">{eyebrow}</p>}
        <h1 className="page__title">{title}</h1>
        <p className="page__lead">{description}</p>
      </header>

      <div className="card placeholder-panel">
        <p className="placeholder-panel__label">Foundation ready</p>
        <p className="placeholder-panel__text">
          {note ??
            'This page is a placeholder. Layout, routing, data and cart state are wired up and ready for the next build phase.'}
        </p>
      </div>
    </section>
  )
}

export default PagePlaceholder

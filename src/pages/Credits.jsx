import { Camera, ExternalLink } from 'lucide-react'
import { productPhotoCredits } from '../data/imageCredits'

const LICENCE_GROUPS = [
  {
    label: 'Attribution required',
    description:
      'CC BY and CC BY-SA photographs are credited to their authors below, as the licences require.',
  },
  {
    label: 'Public domain',
    description:
      'CC0 and public-domain photographs carry no attribution requirement and are credited for completeness.',
  },
]

function isPublicDomain(credit) {
  return credit.licence.startsWith('CC0') || credit.licence === 'Public domain'
}

function Credits() {
  return (
    <section className="container section page credits-page">
      <header className="page__header">
        <span className="page__icon" aria-hidden="true">
          <Camera size={24} strokeWidth={2} />
        </span>
        <p className="page__eyebrow">Image credits</p>
        <h1 className="page__title">Photography and licences</h1>
        <p className="page__lead">
          CYPHERGEAR is a university course project. The hardware brands shown
          in this store are fictional, so product photography uses openly
          licensed images from Wikimedia Commons. Each photograph keeps its
          original author, licence and source page here.
        </p>
      </header>

      <div className="card credits-note">
        <p className="credits-note__title">How the images are used</p>
        <p>
          Files were resized, cropped and re-compressed for the storefront.
          Where a photograph shows a different model or capacity than the
          fictional listing, the product page describes the item honestly and
          the table below records the difference. Products without a suitable
          openly licensed photograph keep the original CYPHERGEAR illustration
          instead of borrowing a misleading image.
        </p>
        <p>
          The complete audit trail, including original files and modification
          notes, is in <code>docs/ASSET-MANIFEST.md</code> in the project
          repository.
        </p>
      </div>

      <div className="credits-legend">
        {LICENCE_GROUPS.map((group) => (
          <div key={group.label} className="credits-legend__item">
            <p className="credits-legend__label">{group.label}</p>
            <p className="credits-legend__text">{group.description}</p>
          </div>
        ))}
      </div>

      <ul className="credits-list">
        {productPhotoCredits.map((credit) => (
          <li key={credit.slug} className="card credits-item">
            <div className="credits-item__head">
              <h2>{credit.product}</h2>
              <span
                className={`credits-tag${
                  isPublicDomain(credit) ? ' credits-tag--pd' : ''
                }`}
              >
                {credit.licence}
              </span>
            </div>

            <p className="credits-item__subject">{credit.subject}</p>
            <dl className="credits-item__meta">
              <div>
                <dt>Photographer</dt>
                <dd>{credit.author}</dd>
              </div>
              <div>
                <dt>Source</dt>
                <dd>
                  <a
                    href={credit.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {credit.title}
                    <ExternalLink
                      size={13}
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                  </a>
                </dd>
              </div>
              <div>
                <dt>Licence</dt>
                <dd>
                  <a
                    href={credit.licenceUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {credit.licence} deed
                    <ExternalLink
                      size={13}
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                  </a>
                </dd>
              </div>
              <div>
                <dt>File</dt>
                <dd>
                  <code>/images/products/{credit.file}</code>
                </dd>
              </div>
            </dl>

            {credit.note && (
              <p className="credits-item__note">{credit.note}</p>
            )}
          </li>
        ))}
      </ul>

      <p className="credits-footer">
        Product illustrations in <code>/images/products/art/</code> are original
        CYPHERGEAR artwork drawn for this project.
      </p>
    </section>
  )
}

export default Credits

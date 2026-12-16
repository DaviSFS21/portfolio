import React from './react';

export interface ProjectCardImage {
  src: string;
  alt: string;
  /** Image width inside the card. Default: "80%" on wide cards; half cards size the logo by height so logos side by side match. */
  width?: string;
  /** A brand mark, not a screenshot: sized by height like in the half card, also in the wide card. Half cards always do this. */
  logo?: boolean;
  /** A screenshot in a half card: full width at its own height, instead of sized like a logo. */
  shot?: boolean;
  /** Inline SVG markup in place of src, for a mark animated with CSS. Decorative: the title names the project. */
  markup?: string;
}

export interface ProjectCardProps {
  /** 'wide': image left, text right, full row. 'half': logo on top, text centered, half a row. Default: 'half'. */
  variant?: 'wide' | 'half';
  /** Project name in the "Name - Type" format, e.g. "Sabor do Reino - Branding". */
  title: string;
  /** One or two sentences: what was done, for whom, with what. An array renders one paragraph per item. */
  description?: string | string[];
  image?: ProjectCardImage;
  href: string;
  /** Open in a new tab, like the site. Default: true. */
  newTab?: boolean;
  className?: string;
  /** Card background in place of the dark surface, e.g. the project's brand color. Hover keeps it. */
  background?: string;
}

/** Project card: dark surface on gradient-projects; on hover it turns primary, lifts 5px and casts shadow-card. */
export function ProjectCard({ variant = 'half', title, description, image, href, newTab = true, className, background }: ProjectCardProps) {
  const paragraphs = description == null ? [] : Array.isArray(description) ? description : [description];
  return (
    <a
      className={`ds-card ds-card--${variant}` + (background ? ' ds-card--brand' : '') + (className ? ' ' + className : '')}
      style={background ? ({ '--card-bg': background } as Record<string, string>) : undefined}
      data-reveal="up"
      href={href}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener' : undefined}
    >
      {image && (
        <div className={'ds-card-media' + (image.markup ? ' ds-card-media--markup' : image.logo ? ' ds-card-media--logo' : '') + (image.shot ? ' ds-card-media--shot' : '')}>
          {image.markup ? (
            <div className="ds-card-markup" style={image.width ? { width: image.width } : undefined} dangerouslySetInnerHTML={{ __html: image.markup }} />
          ) : (
            <img src={image.src} alt={image.alt} style={image.width ? { width: image.width } : undefined} loading="lazy" />
          )}
        </div>
      )}
      <div className="ds-card-body">
        <h3 className="ds-card-title">{title}</h3>
        {paragraphs.map((p, i) => (
          <p key={i} className="ds-card-text">{p}</p>
        ))}
      </div>
    </a>
  );
}

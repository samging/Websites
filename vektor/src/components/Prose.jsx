/** A part of a page; its [id] is what the side menu and other pages link to */
export function Section({ id, children }) {
  return <section id={id} className="section">{children}</section>;
}

/** One thing explained: a [name] in code (a call, a file) or a [title] in words, and what there is to say under it */
export function Entry({ id, name, title, children }) {
  return (
    <div className="entry" id={id}>
      {name && <h4 className="entry-name">{name}</h4>}
      {title && <h4 className="entry-title">{title}</h4>}
      {children}
    </div>
  );
}

/** The signature of a call, under its name */
export const Signature = ({ children }) => <p className="signature"><code>{children}</code></p>;

/** A field of a type: its signature and its words on one line */
export const Field = ({ children }) => <p className="field">{children}</p>;

/** The word before a fact: "Returns:", "Default:" */
export const Label = ({ children }) => <span className="label">{children}</span>;

/** A notice in a box, said before the page */
export const Note = ({ children }) => <aside className="note"><p>{children}</p></aside>;

export const Table = ({ children, className }) => <div className="table-box"><table className={className}>{children}</table></div>;

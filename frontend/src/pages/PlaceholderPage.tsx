interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps): JSX.Element {
  return (
    <section>
      <h1>{title}</h1>
      <p className="muted">{description}</p>
    </section>
  );
}

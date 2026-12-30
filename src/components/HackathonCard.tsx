type HackathonCardProps = {
  backgroundImageUrl: string;
  header: string;
  description: string;
  href?: string;
};

export default function HackathonCard({
  backgroundImageUrl,
  header,
  description,
  href,
}: HackathonCardProps) {
  const cardContent = (
    <div className="hack-card relative h-90 rounded-xl overflow-hidden shadow-xl w-full flex flex-col justify-end p-5 bg-[#12100E]">
      <div
        className="absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${backgroundImageUrl})` }}
      />
      <div
        className="absolute inset-0 z-0"
        style={{
          background:
            'linear-gradient(to top, rgba(8, 7, 6, 0.90) 0%, rgba(8, 7, 6, 0.56) 44%, rgba(8, 7, 6, 0.14) 100%)',
        }}
      />
      <div className="absolute inset-0 z-0 bg-black/0 transition-colors duration-200 group-hover/card:bg-black/35" />
      {href && (
        <span
          aria-hidden="true"
          className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-black/60 text-[#FFFAF0] border border-white/15 backdrop-blur-xs transition-colors duration-150 group-hover/card:bg-black/80"
        >
          GitHub ↗
        </span>
      )}
      <div className="relative z-10">
        <h3 className="hack-card-title font-bold text-balance m-0">{header}</h3>
        <p className="hack-card-sub font-normal text-pretty mt-2.5 mb-0">{description}</p>
      </div>
    </div>
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${header} — ${description} (opens GitHub repository)`}
        className="block w-full group/card rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {cardContent}
      </a>
    );
  }

  return <div className="w-full group/card">{cardContent}</div>;
}

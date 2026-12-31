type PageLogoProps = { image: string; username: string };

export function PageLogo({ image, username }: PageLogoProps) {
  return (
    <section className="mt-10 mb-8 flex w-full items-center justify-center">
      <a
        href="https://lynkfire.com"
        target="_blank"
        rel="noopener noreferrer"
        className="transition delay-100 duration-300 hover:scale-110"
      >
        <img src={image} alt={username} className="h-[80px] w-[80px]" />
      </a>
    </section>
  );
}

import { PageCarousel } from "./page-carousel";

type PageCoverProps = { images: string[]; username: string };

const IMAGE_CLASS = "aspect-[4/1] w-full object-cover";

export function PageCover({ images, username }: PageCoverProps) {
  return (
    <section className="overflow-hidden rounded-t-2xl bg-white dark:bg-black">
      {images.length > 1 ? (
        <PageCarousel images={images} alt={username} imageClassName={IMAGE_CLASS} />
      ) : (
        <img src={images[0]} alt={username} className={IMAGE_CLASS} />
      )}
    </section>
  );
}

import { PageCarousel } from "./page-carousel";

type PageLinkImageProps = { image: string; images: string[]; alt: string };

const IMAGE_CLASS = "h-full w-full object-cover";

export function PageLinkImage({ image, images, alt }: PageLinkImageProps) {
  if (images.length > 1) return <PageCarousel images={images} alt={alt} imageClassName={IMAGE_CLASS} />;
  const source = images[0] ?? image;
  return source ? <img src={source} alt={alt} className={IMAGE_CLASS} /> : null;
}

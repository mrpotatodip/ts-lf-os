type PageAvatarProps = { image: string; username: string };

export function PageAvatar({ image, username }: PageAvatarProps) {
  return (
    <section className="relative flex">
      <div className="absolute -top-[50px] left-8">
        <div className="z-50 flex h-[100px] w-[100px] items-center justify-center overflow-hidden rounded-full bg-white transition delay-100 duration-300 hover:scale-110 dark:bg-black">
          <img src={image} alt={username} className="h-[100px] w-[100px] object-cover" />
        </div>
      </div>
    </section>
  );
}

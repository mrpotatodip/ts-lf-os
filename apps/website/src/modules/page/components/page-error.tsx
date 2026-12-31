import { SharedLogoMark } from "#/modules/shared";

export function PageError() {
  return (
    <section className="m-auto mt-8 max-w-[800px] p-2 md:p-0">
      <section className="flex w-full items-center justify-center">
        <div className="my-8 flex items-start gap-8">
          <SharedLogoMark className="mt-2 h-16 w-16" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-wide lg:text-3xl">
              <span className="tracking-wider">Oops</span>
            </h1>
            <p className="leading-7 tracking-wider">Something went wrong with the requested page.</p>
            <br />
            <p className="flex items-center gap-2 text-sm leading-7 tracking-wider">
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z"
                />
              </svg>
              <a href="/">Return to Home</a>
            </p>
          </div>
        </div>
      </section>
    </section>
  );
}

import { useCopy } from "../hooks/use-copy";
import { pageAddress, tweetAddress } from "../utils/page-address";

type PageShareProps = { username: string };

const ITEM =
  "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm tracking-wider text-gray-400 hover:bg-gray-100 dark:text-gray-600 dark:hover:bg-gray-900";

export function PageShare({ username }: PageShareProps) {
  const { copied, copy } = useCopy(pageAddress(username));

  return (
    <details className="relative mt-1">
      <summary aria-label="Share" className="cursor-pointer list-none text-gray-600">
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-6 w-6">
          <path d="M10 3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM10 8.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM11.5 15.5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0Z" />
        </svg>
      </summary>
      <div className="absolute left-0 z-30 flex w-44 flex-col gap-1 rounded-md border border-gray-100 bg-white p-1 shadow-md dark:border-gray-800 dark:bg-black">
        <a href={tweetAddress(username)} target="_blank" rel="noopener noreferrer" className={ITEM}>
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4">
            <path d="M13 4.5a2.5 2.5 0 1 1 .702 1.737L6.97 9.604a2.518 2.518 0 0 1 0 .792l6.733 3.367a2.5 2.5 0 1 1-.671 1.341l-6.733-3.367a2.5 2.5 0 1 1 0-3.475l6.733-3.366A2.52 2.52 0 0 1 13 4.5Z" />
          </svg>
          Share profile
        </a>
        <button type="button" onClick={copy} className={ITEM}>
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M13.887 3.182c.396.037.79.08 1.183.128C16.194 3.45 17 4.414 17 5.517V16.75A2.25 2.25 0 0 1 14.75 19h-9.5A2.25 2.25 0 0 1 3 16.75V5.517c0-1.103.806-2.068 1.93-2.207.393-.048.787-.09 1.183-.128A3.001 3.001 0 0 1 9 1h2c1.373 0 2.531.923 2.887 2.182ZM7.5 4A1.5 1.5 0 0 1 9 2.5h2A1.5 1.5 0 0 1 12.5 4v.5h-5V4Z"
            />
          </svg>
          {copied ? "Copied!" : "Copy link"}
        </button>
      </div>
    </details>
  );
}

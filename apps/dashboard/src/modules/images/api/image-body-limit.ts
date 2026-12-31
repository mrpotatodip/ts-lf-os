import { MAX_IMAGE_BYTES } from "@repo/contracts";
import { bodyLimit } from "hono/body-limit";

import { AppError } from "#/lib/errors";

export default bodyLimit({
  maxSize: MAX_IMAGE_BYTES,
  onError: () => {
    throw new AppError(413, "IMAGE_TOO_LARGE", "The image must be under 2.1 MB");
  },
});

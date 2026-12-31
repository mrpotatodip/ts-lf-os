import { FailureAnswerSchema } from "@repo/contracts";

export const readFailure = async (response: Response) => FailureAnswerSchema.parse(await response.json()).error;

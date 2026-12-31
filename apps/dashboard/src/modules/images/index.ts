import { Hono } from "hono";

import type { AppEnv } from "#/types/app-env";

import {
  addLinkImage,
  addPageImage,
  listPageImages,
  removeLinkImage,
  removePageImage,
  resetLinkImage,
  setLinkImage,
} from "./api";

const images = new Hono<AppEnv>();
for (const route of [listPageImages, addPageImage, removePageImage]) images.route("/", route);
for (const route of [setLinkImage, resetLinkImage, addLinkImage, removeLinkImage]) images.route("/", route);

export default images;

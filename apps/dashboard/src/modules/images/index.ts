import { Hono } from "hono";

import type { AppEnv } from "#/types/app-env";

import {
  addLinkImage,
  addPageImage,
  listPageImages,
  removeBackgroundImage,
  removeBrandImage,
  removeLinkImage,
  removePageImage,
  reorderLinkImages,
  resetLinkImage,
  setBackgroundImage,
  setBrandImage,
  setLinkImage,
} from "./api";

const images = new Hono<AppEnv>();
for (const route of [listPageImages, addPageImage, removePageImage]) images.route("/", route);
for (const route of [setLinkImage, resetLinkImage, addLinkImage, removeLinkImage]) images.route("/", route);
images.route("/", reorderLinkImages);
for (const route of [setBackgroundImage, removeBackgroundImage]) images.route("/", route);
for (const route of [setBrandImage, removeBrandImage]) images.route("/", route);

export default images;

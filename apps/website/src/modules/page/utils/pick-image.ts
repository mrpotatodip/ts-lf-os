export const pickImage = (images: string[], roll: number) => images[Math.floor(roll * images.length)] ?? "";

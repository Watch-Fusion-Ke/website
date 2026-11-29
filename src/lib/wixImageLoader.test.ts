import { describe, expect, it } from "vitest";
import wixImageLoader from "@/lib/wixImageLoader";

const media = "https://static.wixstatic.com/media/6e72d8_a44972374c1a4064b6e57bb1a467c609~mv2.jpg";

describe("wixImageLoader", () => {
  it("asks Wix for the width wanted, as webp, with room for a tall picture", () => {
    expect(wixImageLoader({ src: media, width: 640 })).toBe(`${media}/v1/fit/w_640,h_1280/file.webp`);
  });

  it("never asks for more than the 5000 pixels Wix allows", () => {
    expect(wixImageLoader({ src: media, width: 3840 })).toBe(`${media}/v1/fit/w_3840,h_5000/file.webp`);
    expect(wixImageLoader({ src: media, width: 9000 })).toBe(`${media}/v1/fit/w_5000,h_5000/file.webp`);
  });

  it("turns a png into webp too, and keeps a gif a gif", () => {
    const png = "https://static.wixstatic.com/media/6e72d8_1cf74c1eb4c5414fbf0e2d83b0c70189~mv2.png";
    expect(wixImageLoader({ src: png, width: 256 })).toBe(`${png}/v1/fit/w_256,h_512/file.webp`);
    const gif = "https://static.wixstatic.com/media/abc~mv2.gif";
    expect(wixImageLoader({ src: gif, width: 256 })).toBe(`${gif}/v1/fit/w_256,h_512/file.gif`);
  });

  it("leaves a Wix address that is already sized alone", () => {
    const sized = `${media}/v1/fill/w_100,h_130,al_c,q_85/file.jpg`;
    expect(wixImageLoader({ src: sized, width: 640 })).toBe(sized);
  });

  it("leaves another host's picture alone", () => {
    const other = "https://images.pexels.com/photos/1/photo.jpeg";
    expect(wixImageLoader({ src: other, width: 640 })).toBe(other);
  });

  it("serves a picture from /public as it is, with the width as a harmless note", () => {
    expect(wixImageLoader({ src: "/product.png", width: 384 })).toBe("/product.png?w=384");
  });

  it("returns something that is not an address as it was given", () => {
    expect(wixImageLoader({ src: "not a url", width: 640 })).toBe("not a url");
  });
});

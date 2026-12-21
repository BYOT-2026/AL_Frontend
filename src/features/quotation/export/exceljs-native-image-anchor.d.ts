import "exceljs";
import type { IAnchor } from "exceljs";

type NativeImageAnchor = Pick<
  IAnchor,
  "nativeCol" | "nativeRow" | "nativeColOff" | "nativeRowOff"
>;

declare module "exceljs" {
  interface Worksheet {
    addImage(
      imageId: number,
      range: {
        tl: NativeImageAnchor;
        br: NativeImageAnchor;
        editAs?: string;
      }
    ): void;
  }
}

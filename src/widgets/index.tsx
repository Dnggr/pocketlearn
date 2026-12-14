import type { Widget } from "@/content/types";
import { Bug } from "./Bug";
import { Fill } from "./Fill";
import { Order } from "./Order";
import { Predict } from "./Predict";
import { Trace } from "./Trace";

export function WidgetView({ w }: { w: Widget }) {
  switch (w.kind) {
    case "predict":
      return <Predict w={w} />;
    case "order":
      return <Order w={w} />;
    case "trace":
      return <Trace w={w} />;
    case "fill":
      return <Fill w={w} />;
    case "bug":
      return <Bug w={w} />;
  }
}

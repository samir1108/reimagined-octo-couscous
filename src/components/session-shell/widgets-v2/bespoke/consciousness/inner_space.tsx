import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { TimedPractice } from "../attention/TimedPractice";

export function InnerSpaceWidget(props: WidgetProps) {
  return (
    <TimedPractice
      {...props}
      variant="sky"
      title="Inner Space"
      detail="Space inside, space outside."
      presets={[3, 5, 10]}
      extra={{ practice: "inner_space" }}
    />
  );
}

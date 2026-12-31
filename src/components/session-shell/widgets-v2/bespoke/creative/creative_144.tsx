import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative144Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Collage 3" detail="No image to make." />;
}
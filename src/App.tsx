import { Toasty } from "@cloudflare/kumo";
import SplitTripWorkspace from "./pages/SplitTripWorkspace";

export default function App() {
  return (
    <Toasty>
      <SplitTripWorkspace />
    </Toasty>
  );
}

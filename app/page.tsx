import { SceneCanvas } from "@/components/canvas/SceneCanvas";
import { ActOverlays } from "@/components/ui/ActOverlays";
import { NavigationHeader } from "@/components/ui/NavigationHeader";
import { OrangeWipeTransition } from "@/components/ui/OrangeWipeTransition";
import { ScrollHUD } from "@/components/ui/ScrollHUD";
import { ScrollProvider } from "@/components/ui/ScrollProvider";
import { ScrollSections } from "@/components/ui/ScrollSections";
import { TunnelDarkenOverlay } from "@/components/ui/TunnelDarkenOverlay";

export default function HomePage() {
  return (
    <ScrollProvider>
      <SceneCanvas />
      <TunnelDarkenOverlay />
      <ActOverlays />
      <OrangeWipeTransition />
      <NavigationHeader />
      <ScrollSections />
      <ScrollHUD />
    </ScrollProvider>
  );
}

import React from "react";
import { Composition } from "remotion";
import { Video, TOTAL, Outro, OUTRO_DUR } from "./Video";
import { VFPS } from "./kit";
export const Root: React.FC = () => (<>
  <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={VFPS} width={1080} height={1920} />
  <Composition id="Outro" component={Outro} durationInFrames={Math.round(OUTRO_DUR * VFPS)} fps={VFPS} width={1080} height={1920} />
</>);

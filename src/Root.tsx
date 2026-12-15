import React from "react";
import { Composition } from "remotion";
import { Video, TOTAL } from "./Video";
import { VFPS } from "./kit";
export const Root: React.FC = () => (<>
  <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={VFPS} width={1080} height={1920} />
</>);

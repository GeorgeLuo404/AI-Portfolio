import { createScene, type Step } from "./scene";

let advance: ReturnType<typeof createScene> | undefined;
self.onmessage = ({ data }: MessageEvent<Step>) => {
  advance ??= createScene(data);
  self.postMessage(advance(data));
};

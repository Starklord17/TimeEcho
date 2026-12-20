type XYZ = [number, number, number]
export type VictoryBox = (
  material: string,
  position: XYZ,
  size: XYZ,
  roll?: number,
  yaw?: number,
) => void
export function victory(
  wallBox: VictoryBox,
  floorBox: VictoryBox,
  wall: number,
  exit: { x: number; z: number },
  approach?: number,
  scale?: number,
): void

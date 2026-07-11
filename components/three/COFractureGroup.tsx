'use client';

/**
 * COFractureGroup — convenience wrapper over CoMark3D for the Act II
 * climax. The fracture itself lives inside CoMark3D so the same chrome
 * material/geometry powers both states. This component just forwards a
 * ref so the SpatialScrollSystem can drive fracture + lift directly.
 *
 * Why a separate component name?
 *   - The brief calls for a COFractureGroup component name.
 *   - Future passes may split the fracture logic out (e.g. real
 *     geometric CSG split), and this is the natural home for it.
 */

import { forwardRef } from 'react';
import { CoMark3D, type CoMarkHandle } from './CoMark3D';

interface Props {
  position?: [number, number, number];
  scale?: number;
}

export const COFractureGroup = forwardRef<CoMarkHandle, Props>(function COFractureGroup(
  props,
  ref,
) {
  return <CoMark3D ref={ref} {...props} />;
});

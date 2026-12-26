// A procedurally generated ribbon in 3D world coordinates (x, elevation, z).
// Orthographic oblique camera: z is foreshortened, elevation rises off the ground.
// Geometry is shared by the canvas road and interactive HTML landmarks.
export function roadGeometry(width, count) {
  const w = Math.max(260, width);
  const compact = w < 560;
  const gap = compact ? 166 : 190;
  const pad = 112;
  const total = Math.max(1, count - 1);
  const height = pad * 2 + total * gap;
  const tilt = .76;
  const lift = .68;
  const half = compact ? 22 : Math.min(45, w * .055);
  function world(t) {
    t = Math.max(-.45, Math.min(total + .45, t));
    const swing = Math.cos(Math.PI * t);
    return {
      x: compact ? w * (.224 + .066 * swing) : w * .5 + Math.min(108, w * .126) * swing,
      y: 23 + 33 * (.5 + .5 * Math.cos(Math.PI * (t - .35))) + 16 * Math.sin(Math.PI * t / total),
      z: (pad + gap * t) / tilt,
    };
  }
  const project = (p) => ({x:p.x,y:p.z*tilt-p.y*lift});
  function point(t) { return project(world(t)); }
  function edge(t, side, heightOffset = 0, inset = 0) {
    const p = world(t), a = world(t-.002), b = world(t+.002);
    const dx = b.x-a.x, dz = b.z-a.z, len = Math.hypot(dx,dz)||1;
    const radius = (half-inset) * (.86+.14*t/total);
    return project({ x:p.x+side*dz/len*radius, z:p.z-side*dx/len*radius, y:p.y+heightOffset });
  }
  return {width:w,height,count,compact,gap,pad,total,half,world,project,point,edge};
}

export function roadProgress(stations) {
  // Only the continuous completed/review prefix is painted as travelled road.
  let reached = 0;
  for(let i=1;i<stations.length;i++){
    if(!["completed","review"].includes(stations[i].status))break;
    reached=i;
  }
  return reached;
}

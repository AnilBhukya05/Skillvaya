import { orderModules, isEligible } from "./planner.mjs";

export function buildJourney(role, plan, topicIndex) {
  const modules = new Map(role.modules.map(module => [module.id, module]));
  const steps = plan
    ? plan.steps.filter(step => modules.has(step.id))
    : orderModules(role.modules).map((module, index, ordered) => ({
        id: module.id,
        effort: module.hours,
        prerequisites: module.prerequisites ?? (index ? [ordered[index - 1].id] : []),
        status: "preview",
      }));
  const current = plan && steps.find(step =>
    !["completed", "review"].includes(step.status) && isEligible(plan, step)
  );
  const nodes = steps.map((step, index) => {
    const module = modules.get(step.id);
    let status = plan ? step.status : "preview";
    const ready = !plan || isEligible(plan, step);
    if (plan && !["completed", "review"].includes(status)) {
      status = ready ? (status === "in-progress" ? "in-progress" : "ready") : "locked";
    }
    return {
      id: module.id,
      kind: "module",
      number: index + 1,
      title: module.name,
      objective: module.objective,
      exercise: module.exercise,
      hours: step.effort,
      week: step.week || 0,
      status,
      current: current?.id === step.id,
      topics: topicIndex[role.id + ":" + module.id] || [],
      prerequisites: (step.prerequisites || []).map(id => ({id, name: modules.get(id)?.name || id})),
      canStudy: ready,
    };
  });
  const done = !!plan && nodes.every(node => ["completed", "review"].includes(node.status));
  const markers = [
    {id: "__start", kind:"start", title:"Start here", status:plan ? "completed":"preview", objective: "Start with the foundations and follow the arrows in order.", current: false},
    ...nodes,
    {id:"__finish", kind:"finish", title:"Finish the learning path", status:done?"completed":plan?"locked":"preview", objective:role.outcome, current:done},
  ];
  return {
    modules: nodes,
    stations: markers.map((node, index) => {
      // On wide screens the route snakes across two columns. Mobile uses the same DOM order vertically.
      const row = Math.floor(index / 2);
      const column = row % 2 === 0 ? index % 2 : 1 - index % 2;
      const direction = index === markers.length - 1 ? null
        : index % 2 ? "down" : column === 0 ? "right" : "left";
      const next = markers[index + 1];
      return { ...node, row: row + 1, column: column + 1, direction, nextActive: !!next?.current };
    }),
    currentId: current?.id || (done ? "__finish" : nodes[0]?.id || "__start"),
    done,
  };
}

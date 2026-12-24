export const orderModules = (modules) => {
    const ids = new Set(modules.map(m => m.id));
    if (ids.size !== modules.length)
        throw new Error('Duplicate module');
    const previous = new Map(modules.map((m, i) => [m.id, m.prerequisites ?? (i ? [modules[i - 1].id] : [])]));
    const seen = new Set(), visiting = new Set(), ordered = [];
    const visit = id => { if (visiting.has(id))
        throw new Error('Circular dependency'); if (seen.has(id))
        return; if (!ids.has(id))
        throw new Error('Missing prerequisite'); visiting.add(id); for (const p of previous.get(id))
        visit(p); visiting.delete(id); seen.add(id); ordered.push(modules.find(m => m.id === id)); };
    for (const m of modules)
        visit(m.id);
    return ordered;
};
export const createPlan = (role, hours, known = [], preference = 'Mixed', previous = null) => {
    if (!role || !Number.isFinite(hours) || hours < 2 || hours > 40)
        throw new Error('Choose between 2 and 40 study hours per week.');
    const knownSet = new Set(known);
    const ordered = orderModules(role.modules);
    let allocated = 0;
    const steps = ordered.map((m, i) => {
        const prior = previous?.steps?.find(s => s.id === m.id);
        const review = knownSet.has(m.id);
        const status = prior?.status === 'completed' ? 'completed' : review ? 'review' : 'not-started';
        const week = status === 'completed' || status === 'review' ? 0 : Math.floor(allocated / hours) + 1;
        const effort = review ? Math.min(m.hours, 2) : m.hours;
        if (status === 'not-started')
            allocated += effort;
        return { id: m.id, status, week, review, effort, originalHours: m.hours, prerequisites: m.prerequisites ?? (i ? [ordered[i - 1].id] : []) };
    });
    return { id: previous?.id ?? globalThis.crypto?.randomUUID?.() ?? String(Date.now()), roleId: role.id, hours, preference, steps, createdAt: previous?.createdAt ?? new Date().toISOString() };
};
export const progressOf = plan => {
    if (!plan)
        return { total: 0, completed: 0, percent: 0, remaining: 0, weeks: 0 };
    const required = plan.steps.filter(s => s.status !== 'review');
    const completed = required.filter(s => s.status === 'completed').length;
    const remaining = required.filter(s => s.status !== 'completed').reduce((a, s) => a + s.effort, 0);
    return { total: required.length, completed, percent: required.length ? Math.round(100 * completed / required.length) : 100, remaining, weeks: Math.ceil(remaining / plan.hours) };
};
export const isEligible = (plan, step) => { const visited = new Set(); const check = id => { if (visited.has(id))
    return true; visited.add(id); const s = plan.steps.find(x => x.id === id); return !!s && ['completed', 'review'].includes(s.status) && s.prerequisites.every(check); }; return step.prerequisites.every(check); };
export const changeStatus = (plan, id, status) => {
    if (!['completed', 'not-started', 'in-progress', 'review'].includes(status))
        throw new Error('Invalid status');
    const step = plan.steps.find(s => s.id === id);
    if (!step)
        throw new Error('Module not found.');
    if (['completed', 'in-progress'].includes(status) && !isEligible(plan, step))
        throw new Error('Complete or review the earlier prerequisite first.');
    const depends = (s, seen = new Set()) => s.prerequisites.some(p => { if (p === id)
        return true; if (seen.has(p))
        return false; seen.add(p); const parent = plan.steps.find(x => x.id === p); return parent && depends(parent, seen); });
    if (status === 'not-started' && plan.steps.some(s => s.status === 'completed' && depends(s)))
        throw new Error('Reopen dependent completed modules first.');
    let allocated = 0;
    const steps = plan.steps.map(s => s.id === id ? { ...s, status, review: status === 'review', effort: status === 'review' ? Math.min(s.originalHours ?? s.effort, 2) : s.originalHours ?? s.effort } : s).map(s => { const week = ['completed', 'review'].includes(s.status) ? 0 : Math.floor(allocated / plan.hours) + 1; if (!['completed', 'review'].includes(s.status))
        allocated += s.effort; return { ...s, week }; });
    return { ...plan, steps };
};

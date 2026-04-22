import { useAppStore } from '../../shared/state/appStore';

export const PlanResults = () => {
  const plan = useAppStore((state) => state.currentPlan);

  return (
    <section className="glass-card p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="pill mb-3">Results</p>
          <h2 className="panel-title">Ranked session plan</h2>
          <p className="mt-2 text-sm text-spruce/70">
            Ordered actions, prep steps, gifts, route pickups, and explicit skips.
          </p>
        </div>
        {plan ? (
          <div className="rounded-2xl bg-mist px-4 py-3 text-right text-sm text-spruce">
            <div className="font-semibold">{plan.estimatedUsedMinutes} min planned</div>
            <div className="text-spruce/65">{new Date(plan.generatedAt).toLocaleString()}</div>
          </div>
        ) : null}
      </div>

      {!plan ? (
        <div className="rounded-[28px] border border-dashed border-spruce/20 bg-mist/60 p-8 text-sm text-spruce/70">
          Build a session above to see the plan output blocks.
        </div>
      ) : (
        <div className="grid gap-4">
          {plan.sections.map((section) => (
            <article key={section.name} className="rounded-[28px] bg-mist/80 p-5">
              <div className="mb-4 flex items-center justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-spruce">{section.name}</h3>
                <span className="text-xs uppercase tracking-[0.18em] text-fern/70">
                  {section.steps.length} step{section.steps.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="grid gap-3">
                {section.steps.length === 0 ? (
                  <div className="rounded-2xl bg-white/70 px-4 py-3 text-sm text-spruce/65">
                    No actions landed in this block yet.
                  </div>
                ) : (
                  section.steps.map((step) => (
                    <div key={step.id} className="rounded-2xl bg-white px-4 py-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="font-medium text-spruce">{step.title}</div>
                          <div className="mt-1 text-sm text-spruce/65">
                            {step.rationale.join(' • ')}
                          </div>
                        </div>
                        <div className="text-right text-sm text-spruce">
                          <div className="font-semibold">{step.score} pts</div>
                          <div>{step.minutes} min</div>
                        </div>
                      </div>
                      {step.outcomes.length ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {step.outcomes.map((outcome) => (
                            <span
                              key={outcome}
                              className="rounded-full bg-spruce/6 px-3 py-1 text-xs font-medium text-fern"
                            >
                              {outcome}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

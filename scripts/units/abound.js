Events.run(Trigger.update, () => {
    if (!Vars.state.isGame() || Vars.state.isPaused()) return;

    const abound = Vars.content.unit("sand-stormv2-abound");
    if (abound == null) return;

    Groups.unit.each(u => {
        if (u.type == abound) {
            if (u.hasEffect(StatusEffects.unmoving)) {
                u.elevation = 0;
            } else {
                u.elevation = Mathf.approachDelta(u.elevation, 1, 0.03);
            }
        }
    });
});

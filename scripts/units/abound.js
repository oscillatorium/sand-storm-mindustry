Events.run(Trigger.update, () => {
    if (!Vars.state.isGame() || Vars.state.isPaused()) return;

    const abound = Vars.content.unit("sand-stormv2-abound");
    if (abound == null) return;

    Groups.unit.each(u => {
        if (u.type == abound) {
            if (u.hasEffect(StatusEffects.unmoving)) {
                u.shadowElevationScl = 0;
            } else {
                u.shadowElevationScl = Mathf.approachDelta(u.shadowElevationScl, 1, 0.03);
            }
        }
    });
});

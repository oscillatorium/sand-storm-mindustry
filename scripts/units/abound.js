const baseShadow = 0.06;

Events.run(Trigger.update, () => {
    if (!Vars.state.isGame() || Vars.state.isPaused()) return;

    const abound = Vars.content.unit("sand-stormv2-abound");
    if (abound == null) return;

    Groups.unit.each(u => {
        if (u.type == abound) {
            if (u._shadowScl === undefined) u._shadowScl = 1;

            if (u.hasEffect(StatusEffects.unmoving)) {
                u._shadowScl = 0;
            } else {
                u._shadowScl = Mathf.approachDelta(u._shadowScl, 1, 0.03);
            }
        }
    });
});

Events.run(Trigger.preDraw, () => {
    const abound = Vars.content.unit("sand-stormv2-abound");
    if (abound == null) return;

    Groups.unit.each(u => {
        if (u.type == abound && u._shadowScl !== undefined) {
            abound.shadowElevation = baseShadow * u._shadowScl;
        }
    });
});

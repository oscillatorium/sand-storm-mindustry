const baseShadow = 0.12;
const shadowMap = {};

Events.run(Trigger.update, () => {
    if (!Vars.state.isGame() || Vars.state.isPaused()) return;

    const abound = Vars.content.unit("sand-stormv2-abound");
    if (abound == null) return;

    let minScl = 1;

    Groups.unit.each(u => {
        if (u.type == abound) {
            let scl = shadowMap[u.id] !== undefined ? shadowMap[u.id] : 1;

            if (u.hasEffect(StatusEffects.unmoving)) {
                scl = 0;
            } else {
                scl = Mathf.approachDelta(scl, 1, 0.03);
            }

            shadowMap[u.id] = scl;
            if (scl < minScl) minScl = scl;
        }
    });

    abound.shadowElevation = baseShadow * minScl;
});

Events.on(ResetEvent, () => {
    for (let key in shadowMap) {
        delete shadowMap[key];
    }
});

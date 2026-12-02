const baseShadow = 0.3;
const shadowMap = {};

Events.run(Trigger.update, () => {
    if (!Vars.state.isGame() || Vars.state.isPaused()) return;

    const abound = Vars.content.unit("sand-stormv2-abound");
    if (abound == null) return;

    abound.shadowElevation = 0;

    Groups.unit.each(u => {
        if (u.type == abound) {
            let scl = shadowMap[u.id] !== undefined ? shadowMap[u.id] : 1;

            if (u.hasEffect(StatusEffects.unmoving)) {
                scl = 0;
            } else {
                scl = Mathf.approachDelta(scl, 1, 0.03);
            }

            shadowMap[u.id] = scl;
        }
    });
});

Events.run(Trigger.draw, () => {
    if (!Vars.state.isGame()) return;

    const abound = Vars.content.unit("sand-stormv2-abound");
    if (abound == null || abound.shadowRegion == null) return;

    Groups.unit.each(u => {
        if (u.type == abound && !u.dead) {
            let scl = shadowMap[u.id] !== undefined ? shadowMap[u.id] : 1;
            let elev = baseShadow * scl;

            Draw.z(Layer.groundUnit - 1);
            Draw.color(Pal.shadow);
            Draw.rect(
                abound.shadowRegion,
                u.x + UnitType.shadowTX * elev,
                u.y + UnitType.shadowTY * elev,
                u.rotation - 90
            );
            Draw.color();
        }
    });
});

Events.on(ResetEvent, () => {
    for (let key in shadowMap) {
        delete shadowMap[key];
    }
});

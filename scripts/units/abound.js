Events.on(ContentInitEvent, () => {
    const abound = Vars.content.unit("sand-stormv2-abound");

    if (abound != null) {
        const oldDrawShadow = abound.drawShadow;

        abound.drawShadow = function(u) {
            if (u.hasEffect(StatusEffects.unmoving)) {
                u.shadowElevationScl = 0;
            } else {
                u.shadowElevationScl = Mathf.approachDelta(u.shadowElevationScl, 1, 0.03);
            }

            oldDrawShadow.call(this, u);
        };
    }
});

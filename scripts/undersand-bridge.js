Events.on(BlockBuildEndEvent, event => {
    if (!event.breaking && event.tile != null && event.tile.block() != null) {
        if (event.tile.block().name === "sand-stormv2-undersand-bridge") {
            const floor = event.tile.floor();
            const isSand = floor == Floors.sand || floor == Floors.darksand;

            if (!isSand) {
                event.tile.build.kill();
                const warningText = "[scarlet]" + Core.bundle.get("bar.requires-sand", "Requires sand");
             Fx.pointHit.at(event.tile.worldx(), event.tile.worldy());
                Vars.ui.showLabel(warningText, 1.5, event.tile.worldx(), event.tile.worldy() + 8);
            }
        }
    }
});
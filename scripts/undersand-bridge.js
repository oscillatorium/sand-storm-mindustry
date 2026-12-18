Events.on(BlockBuildEndEvent, event => {
    if (!event.breaking && event.tile != null && event.tile.block() != null) {
        if (event.tile.block().name === "sand-stormv2-undersand-bridge") {
            const floor = event.tile.floor();
            const isSand = floor == Blocks.sand || floor == Blocks.darksand;
            if (!isSand) {
                event.tile.build.kill();
                const warningText = String("[scarlet]" + Core.bundle.get("bar.requires-sand", "Requires sand"));
                Fx.pointHit.at(event.tile.worldx(), event.tile.worldy());
                Call.label(warningText, 1.5, event.tile.worldx(), event.tile.worldy() + 8);
            }
        }
    }
});


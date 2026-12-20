// обкуре
require("mod/meta");
require("environment/quick-sand-floor");
require("units/DelayedBuilderAI");
require("units/abound");
require("undersand-bridge");
require("rope-arrow");
// жажом жиж жижа
Events.on(ContentInitEvent, () => {
    const conv = Vars.content.block("sand-stormv2-rope-conveyor");
    if (conv != null) {
        conv.junctionReplacement = null;
    }
});


// Тапок чтобы были тики процессоров после захвата сектора для секреток
Events.run(Trigger.update, () => {
    if (Vars.state.isGame() && !Vars.state.isPaused() && Vars.state.isCampaign()) {
        // Тики тики тики
        if (Vars.state.rules.disableWorldProcessors) {
            Vars.state.rules.disableWorldProcessors = false;
        }
        // Тики тики тики
        if (Vars.state.getSector() != null && Vars.state.getSector().isCaptured()) {
            Team.all.forEach(team => {
                Vars.indexer.eachBlock(team, Tmp.r1.set(0, 0, Vars.world.unitWidth(), Vars.world.unitHeight()), b => (b.block == Blocks.worldProcessor || b.block.privileged), b => {
                    b.enabled = true;
                    b.updateTile();
                });
            });
        }
    }
});

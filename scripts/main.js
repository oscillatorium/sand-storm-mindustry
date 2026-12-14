// абобіш
require("mod/meta");
require("environment/quick-sand-floor");
require("units/DelayedBuilderAI");
require("units/abound");

// Хамсин → Харматтан → Сирокко → Ифири → Скирон/Апелиот
Events.run(Trigger.update, () => {
    if (Vars.state.isGame() && !Vars.state.isPaused() && Vars.state.isCampaign() && Vars.state.getSector() != null && Vars.state.getSector().isCaptured()) {
        Vars.indexer.eachBlock(Team.sharded, Tmp.r1.set(0, 0, Vars.world.unitWidth(), Vars.world.unitHeight()), b => (b.block == Blocks.worldProcessor || b.block.privileged) && b.enabled, b => {
            if (b.executor != null && b.executor.initialized()) {
                let steps = Math.min(b.ipt || 8, 500);
                for (let i = 0; i < steps; i++) {
                    if (!b.enabled) break;
                    b.executor.runOnce();
                }
            }
        });
    }
});

Events.on(ClientLoadEvent, () => {
    const bridge = Vars.content.block("sand-stormv2-undersand-bridge");
    if (bridge != null) {
        bridge.canPlaceOn = function(tile, team, rotation) {
            if (tile == null) return false;
            const isSand = tile.floor() == Floors.sand || tile.floor() == Floors.darksand;
            return isSand && this.super$canPlaceOn(tile, team, rotation);
        };
    }
});

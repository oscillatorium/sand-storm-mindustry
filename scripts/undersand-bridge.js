const undersandBridge = extend(ItemBridge, "undersand-bridge", {
    canPlaceOn(tile, team, rotation) {
        if (tile == null) return false;
        const isSand = tile.floor() == Floors.sand || tile.floor() == Floors.darksand;
        return isSand && this.super$canPlaceOn(tile, team, rotation);
    },

    drawPlace(x, y, rotation, valid) {
        this.super$drawPlace(x, y, rotation, valid);

        const tile = Vars.world.tile(x, y);
        if (tile != null && tile.floor() != Floors.sand && tile.floor() != Floors.darksand) {
            this.drawPlaceText(Core.bundle.get("bar.requires-sand", "Requires sand"), x, y, valid);
        }
    }
});

// Азазатели
undersandBridge.health = 50;
undersandBridge.itemCapacity = 5;
undersandBridge.range = 3;
undersandBridge.transportTime = 5;
undersandBridge.hasPower = false;

const sandFabric = Vars.content.item("sand-stormv2-sand-fabric");

// Присваивание
undersandBridge.category = Category.distribution;
undersandBridge.requirements = ItemStack.with(sandFabric, 10);
undersandBridge.buildVisibility = BuildVisibility.shown;

Events.on(ContentInitEvent, () => {
    const parentBlock = Vars.content.block("sand-stormv2-rope-conveyor");
    if (parentBlock != null && parentBlock.techNode != null) {
        const node = TechTree.node(undersandBridge, ItemStack.with(sandFabric, 100), () => {});
        node.parent = parentBlock.techNode;
        parentBlock.techNode.children.add(node);
    }
});
Events.on(ContentInitEvent, () => {
    const setupCustomArrow = (blockName, mode) => {
        const block = Vars.content.block("sand-stormv2-" + blockName);
        if (block == null) return;

        block.buildType = () => extend(DuctRouter.DuctRouterBuild, block, {
            flipSide: false,

            targetSide(item) {
                if (mode === "left") {
                    const dir = (this.rotation + 1) % 4;
                    const target = this.nearby(dir);
                    return (target != null && target.acceptItem(this, item)) ? target : null;
                }

                if (mode === "right") {
                    const dir = (this.rotation + 3) % 4;
                    const target = this.nearby(dir);
                    return (target != null && target.acceptItem(this, item)) ? target : null;
                }

                if (mode === "sides") {
                    const leftDir = (this.rotation + 1) % 4;
                    const rightDir = (this.rotation + 3) % 4;

                    const firstDir = this.flipSide ? leftDir : rightDir;
                    const secondDir = this.flipSide ? rightDir : leftDir;

                    const firstTarget = this.nearby(firstDir);
                    if (firstTarget != null && firstTarget.acceptItem(this, item)) {
                        this.flipSide = !this.flipSide;
                        return firstTarget;
                    }

                    const secondTarget = this.nearby(secondDir);
                    if (secondTarget != null && secondTarget.acceptItem(this, item)) {
                        this.flipSide = !this.flipSide;
                        return secondTarget;
                    }

                    return null;
                }

                return null;
            }
        });
    };

    setupCustomArrow("rope-arrow-left", "left");
    setupCustomArrow("rope-arrow-right", "right");
    setupCustomArrow("rope-arrow-sides", "sides");
});

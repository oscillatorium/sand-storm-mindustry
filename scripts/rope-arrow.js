Events.on(ContentInitEvent, () => {
    const setupCustomArrow = (blockName, mode) => {
        const block = Vars.content.block("sand-stormv2-" + blockName);
        if (block == null) {
            Log.warn("[sand-stormv2] Блок не найден: " + blockName);
            return;
        }

        block.buildType = () => extend(DuctRouter.DuctRouterBuild, block, {
            flipSide: false,

            updateTile() {
                if (this.current != null) {
                    this.progress += this.edelta() / block.speed;

                    if (this.progress >= 1) {
                        let target = null;

                        if (mode === "left") {
                            const dir = (this.rotation + 1) % 4;
                            const cand = this.nearby(dir);
                            if (cand != null && cand.acceptItem(this, this.current)) {
                                target = cand;
                            }
                        } else if (mode === "right") {
                            const dir = (this.rotation + 3) % 4;
                            const cand = this.nearby(dir);
                            if (cand != null && cand.acceptItem(this, this.current)) {
                                target = cand;
                            }
                        } else if (mode === "sides") {
                            const leftDir = (this.rotation + 1) % 4;
                            const rightDir = (this.rotation + 3) % 4;

                            const firstDir = this.flipSide ? leftDir : rightDir;
                            const secondDir = this.flipSide ? rightDir : leftDir;

                            const firstCand = this.nearby(firstDir);
                            const secondCand = this.nearby(secondDir);

                            if (firstCand != null && firstCand.acceptItem(this, this.current)) {
                                target = firstCand;
                                this.flipSide = !this.flipSide;
                            } else if (secondCand != null && secondCand.acceptItem(this, this.current)) {
                                target = secondCand;
                                this.flipSide = !this.flipSide;
                            }
                        }

                        if (target != null) {
                            target.handleItem(this, this.current);
                            this.items.remove(this.current, 1);
                            this.current = null;
                            this.progress = 0;
                        }
                    }
                }
            }
        });

        Log.info("[sand-stormv2] Скрипт применён к: " + block.name);
    };

    setupCustomArrow("rope-arrow-left", "left");
    setupCustomArrow("rope-arrow-right", "right");
    setupCustomArrow("rope-arrow-sides", "sides");
});
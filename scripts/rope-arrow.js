Events.on(ContentInitEvent, () => {
    const setupCustomArrow = (blockName, mode) => {
        const block = Vars.content.block("sand-stormv2-" + blockName);
        if (block == null) {
            Log.warn("[sand-stormv2] Выв не найден: " + blockName);
            return;
        }

        block.buildType = () => extend(DuctRouter.DuctRouterBuild, block, {
            flipSide: false,

            updateTile() {
                if (this.current != null) {
                    this.progress += (this.edelta() / block.speed) * 2;

                    if (this.progress >= 1) {
                        let target = null;
                        const frontDir = this.rotation;
                        const leftDir = (this.rotation + 1) % 4;
                        const rightDir = (this.rotation + 3) % 4;

                        const pickAlternating = (dirA, dirB) => {
                            const firstDir = this.flipSide ? dirA : dirB;
                            const secondDir = this.flipSide ? dirB : dirA;

                            const firstCand = this.nearby(firstDir);
                            if (firstCand != null && firstCand.acceptItem(this, this.current)) {
                                this.flipSide = !this.flipSide;
                                return firstCand;
                            }

                            const secondCand = this.nearby(secondDir);
                            if (secondCand != null && secondCand.acceptItem(this, this.current)) {
                                this.flipSide = !this.flipSide;
                                return secondCand;
                            }

                            return null;
                        };

                        if (mode === "left") {
                            const cand = this.nearby(leftDir);
                            if (cand != null && cand.acceptItem(this, this.current)) target = cand;
                        } else if (mode === "right") {
                            const cand = this.nearby(rightDir);
                            if (cand != null && cand.acceptItem(this, this.current)) target = cand;
                        } else if (mode === "forward") {
                            const cand = this.nearby(frontDir);
                            if (cand != null && cand.acceptItem(this, this.current)) target = cand;
                        } else if (mode === "sides") {
                            target = pickAlternating(leftDir, rightDir);
                        } else if (mode === "forward-left") {
                            target = pickAlternating(frontDir, leftDir);
                        } else if (mode === "forward-right") {
                            target = pickAlternating(frontDir, rightDir);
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

        Log.info("[sand-stormv2] Задистрибутивился: " + block.name);
    };

    setupCustomArrow("rope-arrow-left", "left");
    setupCustomArrow("rope-arrow-right", "right");
    setupCustomArrow("rope-arrow-forward", "forward");
    setupCustomArrow("rope-arrow-sides", "sides");
    setupCustomArrow("rope-arrow-forward-left", "forward-left");
    setupCustomArrow("rope-arrow-forward-right", "forward-right");
});
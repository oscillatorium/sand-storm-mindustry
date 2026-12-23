const quicksandfloor = extend(Floor, "quick-sand-floor", {
    drawBase(tile) {
        let region = this.variantRegions[Math.abs(tile.pos()) % this.variants];
        Draw.rect(region, tile.drawx(), tile.drawy());
    }
});

quicksandfloor.isLiquid = true;
quicksandfloor.shallow = true;
quicksandfloor.supportsOverlay = true;
quicksandfloor.placeableOn = true;

quicksandfloor.speedMultiplier = 0.7;
quicksandfloor.drownTime = 600;
quicksandfloor.variants = 3;
quicksandfloor.walkEffect = Fx.ripple;
quicksandfloor.drownUpdateEffect = Fx.bubble;
quicksandfloor.liquidMultiplier = 0.4;
quicksandfloor.liquidDrop = Liquids.water;

Events.on(ContentInitEvent, () => {
    let found = Vars.content.liquids().find(l => l.name.includes("quicksand"));
    if (found) quicksandfloor.liquidDrop = found;

    Vars.content.blocks().each(b => {
        b.placeableLiquid = true;
    });
});

const CHUNK = 32;
const HALF = 4.4;
const TWO_PI = Math.PI * 2;

const vert = [
    "attribute vec4 a_position;",
    "attribute vec2 a_texCoord0;",
    "attribute float a_phase;",
    "uniform mat4 u_projTrans;",
    "uniform float u_time;",
    "varying vec2 v_texCoords;",
    "void main(){",
    "    vec4 pos = a_position;",
    "    pos.y += sin(u_time + a_phase) * 0.6;",
    "    v_texCoords = a_texCoord0;",
    "    gl_Position = u_projTrans * pos;",
    "}"
].join("\n");

const frag = [
    "uniform sampler2D u_texture;",
    "varying vec2 v_texCoords;",
    "void main(){",
    "    gl_FragColor = texture2D(u_texture, v_texCoords) * vec4(0.98, 0.98, 0.98, 1.0);",
    "}"
].join("\n");

let shader = null;
let meshes = [];
let needsBuild = false;
let failed = false;

let sandTiles = [];
let cursor = 0, budget = 0;

function isOther(x, y) {
    let t = Vars.world.tile(x, y);
    return t != null && t.floor() !== quicksandfloor;
}

function disposeMeshes() {
    for (let i = 0; i < meshes.length; i++) meshes[i].mesh.dispose();
    meshes = [];
}

function buildChunk(cx, cy) {
    let groups = [];
    let endX = Math.min(cx + CHUNK, Vars.world.width());
    let endY = Math.min(cy + CHUNK, Vars.world.height());

    for (let x = cx; x < endX; x++) {
        for (let y = cy; y < endY; y++) {
            let tile = Vars.world.tile(x, y);
            if (tile.floor() !== quicksandfloor) continue;

            let r = quicksandfloor.variantRegions[Math.abs(tile.pos()) % quicksandfloor.variants];
            let g = null;
            for (let i = 0; i < groups.length; i++) {
                if (groups[i].texture === r.texture) g = groups[i];
            }
            if (g == null) {
                g = { texture: r.texture, v: [], i: [], quads: 0 };
                groups.push(g);
            }

            let px = tile.drawx(), py = tile.drawy();
            let x1 = px - HALF, y1 = py - HALF, x2 = px + HALF, y2 = py + HALF;
            let ph = ((x + y) * 10 / 25) % TWO_PI;

            g.v.push(x1, y1, r.u,  r.v2, ph,
                     x1, y2, r.u,  r.v,  ph,
                     x2, y2, r.u2, r.v,  ph,
                     x2, y1, r.u2, r.v2, ph);

            let n = g.quads * 4;
            g.i.push(n, n + 1, n + 2, n + 2, n + 3, n);
            g.quads++;
        }
    }

    for (let k = 0; k < groups.length; k++) {
        let g = groups[k];
        let mesh = new Mesh(true, g.quads * 4, g.quads * 6,
            [VertexAttribute.position, VertexAttribute.texCoords, new VertexAttribute(1, "a_phase")]);
        mesh.setVertices(g.v);
        mesh.setIndices(g.i);

        meshes.push({
            mesh: mesh,
            texture: g.texture,
            x1: cx * 8 - 5, y1: cy * 8 - 6,
            x2: endX * 8 + 1, y2: endY * 8 + 1
        });
    }
}

function buildMeshes() {
    disposeMeshes();
    if (shader == null) shader = new Packages.arc.graphics.gl.Shader(vert, frag);

    for (let cx = 0; cx < Vars.world.width(); cx += CHUNK) {
        for (let cy = 0; cy < Vars.world.height(); cy += CHUNK) {
            buildChunk(cx, cy);
        }
    }
}

Events.on(WorldLoadEvent, () => {
    sandTiles = [];
    cursor = 0;
    budget = 0;
    needsBuild = true;

    Vars.world.tiles.eachTile(tile => {
        if (tile.floor() !== quicksandfloor) return;
        let x = tile.x, y = tile.y;
        sandTiles.push({
            tile: tile,
            edge: isOther(x - 1, y) || isOther(x + 1, y) ||
                  isOther(x, y - 1) || isOther(x, y + 1)
        });
    });
});

Events.run(Trigger.update, () => {
    if (!Vars.state.isPlaying() || sandTiles.length === 0) return;

    budget += sandTiles.length * Math.min(Time.delta, 30) / 30;
    let count = Math.min(Math.floor(budget), sandTiles.length);
    budget -= count;

    for (let i = 0; i < count; i++) {
        let entry = sandTiles[cursor];
        cursor = (cursor + 1) % sandTiles.length;

        let build = entry.tile.build;
        if (build == null) continue;

        let block = build.block;
        let isPump = block instanceof Pump || block.name.includes("pump");
        if (isPump && entry.edge) continue;

        if (!Vars.net.client()) build.damage(3);
        if (!Vars.headless && Math.random() < 0.5) {
            Fx.bubble.at(entry.tile.worldx(), entry.tile.worldy());
        }
    }
});

const drawWaves = run(() => {
    try {
        if (needsBuild) {
            buildMeshes();
            needsBuild = false;
        }

        Draw.flush();

        let Gl = Packages.arc.graphics.Gl;
        Gl.enable(Gl.blend);
        Gl.blendFunc(Gl.srcAlpha, Gl.oneMinusSrcAlpha);

        let cam = Core.camera;
        let left = cam.position.x - cam.width / 2, right = cam.position.x + cam.width / 2;
        let bottom = cam.position.y - cam.height / 2, top = cam.position.y + cam.height / 2;
        let steppedTime = Math.floor(Time.time / 6) * 6;

        shader.bind();
        shader.setUniformMatrix4("u_projTrans", cam.mat);
        shader.setUniformf("u_time", (steppedTime / 25) % TWO_PI);
        shader.setUniformi("u_texture", 0);

        for (let i = 0; i < meshes.length; i++) {
            let m = meshes[i];
            if (m.x2 < left || m.x1 > right || m.y2 < bottom || m.y1 > top) continue;
            m.texture.bind(0);
            m.mesh.render(shader, Packages.arc.graphics.Gl.triangles);
        }
    } catch (e) {
        failed = true;
        Log.err("quicksand waves: " + e);
    }
});

Events.run(Trigger.draw, () => {
    if (failed || !Vars.state.isGame() || sandTiles.length === 0) return;
    Draw.draw(Layer.floor + 0.01, drawWaves);
});

"""PS2 / RenderWare-Era Horror NPC Pipeline: Faceted Sculpted Student & Teacher GLBs + Painted 512px Atlas."""
import math
import random
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector

PROJECT_DIR = Path(__file__).resolve().parent
MODELS_DIR = PROJECT_DIR.parent / "public" / "assets" / "models"
RENDER_DIR = PROJECT_DIR / "renders" / "ps2_npcs"


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_ps2_packed_atlas(name: str = "Ps2NpcAtlas", size: int = 512) -> bpy.types.Image:
    """
    Create a crisp 512x512 PS2-style painted + baked-AO detail atlas packed inside the GLB:
      - Top-Left  (u 0.00..0.50, v 0.50..1.00): Face Front (sunken eye sockets, dark eyes, brows, nose, lips, jaw AO)
      - Top-Right (u 0.50..1.00, v 0.50..1.00): Hair & Skin/Hand Shading (subtle hair strands, neck/wrist AO)
      - Bot-Left  (u 0.00..0.50, v 0.00..0.50): Blazer / Trousers Weave + subtle vertical hem/crease AO (no loud stripes)
      - Bot-Right (u 0.50..1.00, v 0.00..0.50): White Shirt & Center Tie Placket (tie only when u in center strip)
    """
    img = bpy.data.images.new(name, width=size, height=size, alpha=False)
    rng = random.Random(199411)
    buf = [0.0] * (size * size * 4)
    half = size // 2

    def set_px(px: int, py: int, r: float, g: float, b: float) -> None:
        if 0 <= px < size and 0 <= py < size:
            idx = (py * size + px) * 4
            buf[idx] = max(0.05, min(1.0, r))
            buf[idx + 1] = max(0.05, min(1.0, g))
            buf[idx + 2] = max(0.05, min(1.0, b))
            buf[idx + 3] = 1.0

    for y in range(size):
        dith_y = y // 2
        for x in range(size):
            dith_x = x // 2
            bayer = ((dith_x & 1) * 2 + (dith_y & 1)) * 0.012 - 0.018
            noise = ((rng.random() - 0.5) * 0.038) if (x % 2 == 0 and y % 2 == 0) else 0.0

            if x < half and y >= half:
                # Top-Left: Face Front
                fu = (x / float(half)) * 2.0 - 1.0
                fv = ((y - half) / float(half)) * 2.0 - 1.0
                val = 0.94 + noise * 0.7

                for sx in (-0.34, 0.34):
                    dx_e = (fu - sx) / 0.23
                    dy_e = (fv - 0.14) / 0.18
                    d_socket = math.sqrt(dx_e * dx_e + dy_e * dy_e)
                    if d_socket < 1.15:
                        val -= 0.36 * max(0.0, 1.0 - d_socket / 1.15)
                    if abs(fu - sx) < 0.135 and abs(fv - 0.15) < 0.045:
                        val = 0.11 if abs(fu - sx) < 0.055 else 0.87
                    if abs(fu - sx) < 0.20 and 0.25 < fv < 0.32:
                        val = min(val, 0.26)
                    if abs(fu - sx) < 0.16 and -0.01 < fv < 0.03:
                        val -= 0.16

                if abs(fu) < 0.09 and -0.18 < fv < 0.18:
                    val += 0.06 * (1.0 - abs(fu) / 0.09)
                if 0.035 < abs(fu) < 0.125 and -0.24 < fv < -0.16:
                    val -= 0.22

                for sx in (-0.54, 0.54):
                    if abs(fu - sx) < 0.24 and -0.45 < fv < 0.05:
                        val -= 0.14 * (1.0 - abs(fu - sx) / 0.24)
                if fv < -0.66:
                    val -= 0.26 * min(1.0, (-0.66 - fv) / 0.34)
                if fv > 0.74:
                    val -= 0.18 * min(1.0, (fv - 0.74) / 0.26)

                if abs(fu) < 0.21 and abs(fv - (-0.44)) < 0.030:
                    val = 0.40 - 0.12 * (1.0 - abs(fu) / 0.21)

                set_px(x, y, val, val * 0.96, val * 0.93)

            elif x >= half and y >= half:
                # Top-Right: Hair & Limbs/Neck
                lu = (x - half) / float(half)
                lv = (y - half) / float(half)
                strand = 0.05 * math.sin(lu * 54.0) + 0.03 * math.cos(lv * 14.0)
                val = 0.84 + strand + noise
                if lv < 0.18:
                    val *= 0.75 + 0.25 * (lv / 0.18)
                set_px(x, y, val, val, val)

            elif x < half and y < half:
                # Bottom-Left: Blazer & Trousers Cloth (clean weave + soft hem/top AO)
                bu = x / float(half)
                bv = y / float(half)
                weave = 0.025 * math.sin(bu * 88.0) * math.cos(bv * 88.0)
                ao = 0.86 + 0.12 * math.sin(bv * math.pi * 0.85)
                val = (0.90 + bayer + noise) * ao + weave
                set_px(x, y, val, val, val)

            else:
                # Bottom-Right: Shirt & Tie (left half = clean shirt, right half = tie stripe)
                su = (x - half) / float(half)
                sv = y / float(half)
                if su >= 0.60:
                    # Dark striped school tie texture
                    diag = ((int(su * 36) + int(sv * 36)) % 4 == 0)
                    val = 0.26 if diag else 0.16
                else:
                    val = 0.93 + noise * 0.4
                    if sv > 0.85:
                        val -= 0.10
                set_px(x, y, val, val * 0.99, val * 0.97)

    img.pixels.foreach_set(buf)
    tmp_png = RENDER_DIR / f"{name}.png"
    img.filepath_raw = str(tmp_png)
    img.file_format = "PNG"
    img.save()
    packed = bpy.data.images.load(str(tmp_png))
    packed.name = name
    packed.pack()
    try:
        tmp_png.unlink()
    except OSError:
        pass
    return packed


def make_ps2_mat(
    name: str,
    rgba: tuple[float, float, float, float],
    roughness: float = 0.92,
    metallic: float = 0.0,
    atlas: bpy.types.Image | None = None,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Specular IOR Level" in bsdf.inputs:
            bsdf.inputs["Specular IOR Level"].default_value = 0.10
        if atlas is not None:
            tex_node = nt.nodes.new("ShaderNodeTexImage")
            tex_node.image = atlas
            tex_node.interpolation = "Closest"
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            mix.blend_type = "MULTIPLY"
            mix.inputs["Factor"].default_value = 1.0
            mix.inputs[6].default_value = rgba
            nt.links.new(tex_node.outputs["Color"], mix.inputs[7])
            nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
        else:
            bsdf.inputs["Base Color"].default_value = rgba
    return mat


def add_faceted_prism(
    bm: bmesh.types.BMesh,
    p0: Vector,
    p1: Vector,
    r0_xy: tuple[float, float],
    r1_xy: tuple[float, float],
    segs: int = 8,
    rings: int = 4,
    mat_idx: int = 0,
    uv_quadrant: tuple[float, float, float, float] = (0.04, 0.04, 0.46, 0.46),
) -> None:
    axis = p1 - p0
    length = axis.length
    if length < 1e-5:
        return
    z_dir = axis.normalized()
    up_ref = Vector((0.0, 1.0, 0.0)) if abs(z_dir.y) < 0.9 else Vector((1.0, 0.0, 0.0))
    x_dir = z_dir.cross(up_ref).normalized()
    y_dir = z_dir.cross(x_dir).normalized()

    uv_layer = bm.loops.layers.uv.verify()
    ring_verts = []
    for r in range(rings + 1):
        t = r / float(rings)
        center = p0.lerp(p1, t)
        rx = r0_xy[0] + (r1_xy[0] - r0_xy[0]) * t
        ry = r0_xy[1] + (r1_xy[1] - r0_xy[1]) * t
        verts = []
        for s in range(segs):
            ang = (2.0 * math.pi * s) / segs + math.pi / segs
            offset = x_dir * (math.cos(ang) * rx) + y_dir * (math.sin(ang) * ry)
            verts.append(bm.verts.new(center + offset))
        ring_verts.append(verts)

    u0, v0, u1, v1 = uv_quadrant
    for r in range(rings):
        row_a = ring_verts[r]
        row_b = ring_verts[r + 1]
        va_t = r / float(rings)
        vb_t = (r + 1) / float(rings)
        for s in range(segs):
            ns = (s + 1) % segs
            f = bm.faces.new((row_a[s], row_a[ns], row_b[ns], row_b[s]))
            f.material_index = mat_idx
            ua = u0 + (u1 - u0) * (s / float(segs))
            ub = u0 + (u1 - u0) * ((s + 1) / float(segs))
            va = v0 + (v1 - v0) * va_t
            vb = v0 + (v1 - v0) * vb_t
            for loop, uv in zip(f.loops, ((ua, va), (ub, va), (ub, vb), (ua, vb))):
                loop[uv_layer].uv = uv

    f_bot = bm.faces.new(list(reversed(ring_verts[0])))
    f_bot.material_index = mat_idx
    for loop in f_bot.loops:
        loop[uv_layer].uv = ((u0 + u1) * 0.5, v0 + 0.04)
    f_top = bm.faces.new(ring_verts[-1])
    f_top.material_index = mat_idx
    for loop in f_top.loops:
        loop[uv_layer].uv = ((u0 + u1) * 0.5, v1 - 0.04)


def add_faceted_box(
    bm: bmesh.types.BMesh,
    center: Vector,
    size: Vector,
    mat_idx: int,
    taper_top: float = 1.0,
    taper_bot: float = 1.0,
    uv_quadrant: tuple[float, float, float, float] = (0.04, 0.04, 0.46, 0.46),
) -> None:
    uv_layer = bm.loops.layers.uv.verify()
    hx, hy, hz = size.x * 0.5, size.y * 0.5, size.z * 0.5
    coords = [
        (-hx * taper_bot, -hy * taper_bot, -hz),
        (hx * taper_bot, -hy * taper_bot, -hz),
        (hx * taper_bot, hy * taper_bot, -hz),
        (-hx * taper_bot, hy * taper_bot, -hz),
        (-hx * taper_top, -hy * taper_top, hz),
        (hx * taper_top, -hy * taper_top, hz),
        (hx * taper_top, hy * taper_top, hz),
        (-hx * taper_top, hy * taper_top, hz),
    ]
    vs = [bm.verts.new(center + Vector(c)) for c in coords]
    u0, v0, u1, v1 = uv_quadrant
    quads = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    for q in quads:
        f = bm.faces.new([vs[i] for i in q])
        f.material_index = mat_idx
        for loop, uv in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
            loop[uv_layer].uv = uv


def add_ps2_sculpted_torso(
    bm: bmesh.types.BMesh,
    s: float,
    mat_blazer: int,
    mat_shirt: int,
    mat_trousers: int,
) -> None:
    """
    Continuous sculpted 12-sided RenderWare-style torso (NO cardboard cubes!):
    pelvis hip flare -> tapered waist -> ribcage -> broad sloped blazer shoulders -> neck base.
    """
    uv_layer = bm.loops.layers.uv.verify()
    # z, cy, rx, ry_f, ry_b, mat
    rings_spec = [
        (0.80, 0.005, 0.145, 0.095, 0.105, mat_trousers),  # 0: Pelvis bottom
        (0.89, 0.002, 0.155, 0.102, 0.110, mat_trousers),  # 1: Belt / Hip line
        (0.92, 0.000, 0.160, 0.105, 0.112, mat_blazer),    # 2: Blazer hem
        (1.04, -0.004, 0.146, 0.098, 0.104, mat_blazer),   # 3: Waist taper
        (1.18, -0.008, 0.168, 0.110, 0.112, mat_blazer),   # 4: Mid ribcage
        (1.31, -0.010, 0.198, 0.116, 0.114, mat_blazer),   # 5: Chest / Pectoral
        (1.40, -0.006, 0.212, 0.104, 0.104, mat_blazer),   # 6: Sloped broad shoulders
        (1.44, -0.004, 0.095, 0.072, 0.075, mat_blazer),   # 7: Collar trap slope
    ]
    segs = 12
    rings_v: list[list[bmesh.types.BMVert]] = []

    for r_idx, (rz, cy, rx, ry_f, ry_b, _) in enumerate(rings_spec):
        row = []
        for si in range(segs):
            ang = (2.0 * math.pi * si) / segs
            sx = math.sin(ang)
            sy = -math.cos(ang)
            ry = ry_f if sy < 0 else ry_b
            # Flatten front/back slightly & curve shoulders down gently at outer edges
            z_drop = -0.025 * (abs(sx) ** 2) if r_idx in (6, 7) else 0.0
            row.append(bm.verts.new(Vector((sx * rx, cy + sy * ry, rz + z_drop)) * s))
        rings_v.append(row)

    for r_idx in range(len(rings_v) - 1):
        ra = rings_v[r_idx]
        rb = rings_v[r_idx + 1]
        mat = rings_spec[r_idx + 1][5]
        for si in range(segs):
            ns = (si + 1) % segs
            f = bm.faces.new((ra[si], ra[ns], rb[ns], rb[si]))
            f.material_index = mat
            # Clean narrow V-neck shirt inset ONLY at center upper chest (rings 5..6)
            ang_mid = (2.0 * math.pi * (si + 0.5)) / segs
            if r_idx in (5, 6) and math.cos(ang_mid) > 0.91:
                f.material_index = mat_shirt
                for loop, uv in zip(f.loops, ((0.54, 0.06), (0.74, 0.06), (0.74, 0.44), (0.54, 0.44))):
                    loop[uv_layer].uv = uv
            else:
                for loop, uv in zip(f.loops, ((0.06, 0.06), (0.44, 0.06), (0.44, 0.44), (0.06, 0.44))):
                    loop[uv_layer].uv = uv

    # Cap pelvis bottom & shoulder top
    f_bot = bm.faces.new(list(reversed(rings_v[0])))
    f_bot.material_index = mat_trousers
    for loop in f_bot.loops:
        loop[uv_layer].uv = (0.25, 0.15)
    f_top = bm.faces.new(rings_v[-1])
    f_top.material_index = mat_shirt
    for loop in f_top.loops:
        loop[uv_layer].uv = (0.64, 0.30)

    # Clean tapered V-neck White Shirt Triangle + Blazers Lapels
    add_faceted_box(
        bm,
        Vector((0.0, -0.114 * s, 1.325 * s)),
        Vector((0.088 * s, 0.010 * s, 0.165 * s)),
        mat_idx=mat_shirt,
        taper_top=1.10,
        taper_bot=0.22,
        uv_quadrant=(0.54, 0.06, 0.74, 0.44),
    )
    for side in (-1.0, 1.0):
        add_faceted_box(
            bm,
            Vector((side * 0.044 * s, -0.117 * s, 1.325 * s)),
            Vector((0.032 * s, 0.010 * s, 0.160 * s)),
            mat_idx=mat_blazer,
            taper_top=1.10,
            taper_bot=0.40,
            uv_quadrant=(0.06, 0.06, 0.44, 0.44),
        )
    # Center Tie on front chest
    add_faceted_box(
        bm,
        Vector((0.0, -0.121 * s, 1.315 * s)),
        Vector((0.025 * s, 0.010 * s, 0.165 * s)),
        mat_idx=mat_shirt,
        taper_top=0.78,
        taper_bot=1.15,
        uv_quadrant=(0.82, 0.06, 0.96, 0.44),
    )
    # Crisp clean white Collar around base of neck (clean shirt UV, zero tie stripes!)
    add_faceted_prism(
        bm,
        Vector((0.0, -0.004 * s, 1.415 * s)),
        Vector((0.0, -0.006 * s, 1.462 * s)),
        (0.072 * s, 0.074 * s),
        (0.060 * s, 0.062 * s),
        segs=10,
        rings=1,
        mat_idx=mat_shirt,
        uv_quadrant=(0.54, 0.08, 0.74, 0.36),
    )


def add_ps2_sculpted_head(
    bm: bmesh.types.BMesh,
    s: float,
    mat_skin: int,
    mat_hair: int,
    is_teacher: bool,
) -> None:
    """
    Build a genuine PS2 / GTA:SA RenderWare angular 10-sided human head + fitted boxy hair shell.
    """
    uv_layer = bm.loops.layers.uv.verify()
    rings_spec = [
        (1.505, 0.005, 0.048, 0.052, 0.054),   # 0: Neck top
        (1.535, -0.015, 0.068, 0.094, 0.065),  # 1: Chin / Jawline
        (1.580, -0.012, 0.082, 0.103, 0.086),  # 2: Mouth / Lower cheek
        (1.622, -0.010, 0.086, 0.105, 0.096),  # 3: Cheekbone / Orbital hollow
        (1.668, -0.008, 0.088, 0.107, 0.102),  # 4: Brow ridge
        (1.716, 0.002, 0.081, 0.092, 0.095),   # 5: Forehead
        (1.744, 0.008, 0.056, 0.058, 0.062),   # 6: Crown
    ]
    segs = 10
    rings_v: list[list[bmesh.types.BMVert]] = []

    for r_idx, (rz, cy, rx, ry_f, ry_b) in enumerate(rings_spec):
        row = []
        for si in range(segs):
            ang = (2.0 * math.pi * si) / segs
            sx = math.sin(ang)
            sy = -math.cos(ang)
            ry = ry_f if sy < 0 else ry_b
            vx = sx * rx
            vy = cy + sy * ry
            vz = rz
            if r_idx == 3 and 0.25 < abs(sx) < 0.72 and sy < -0.55:
                vy += 0.015
            if r_idx == 4 and abs(sx) < 0.72 and sy < -0.55:
                vy -= 0.008
            if r_idx == 1 and abs(sx) < 0.35 and sy < -0.65:
                vy -= 0.009
                vz -= 0.005
            row.append(bm.verts.new(Vector((vx, vy, vz)) * s))
        rings_v.append(row)

    for r_idx in range(len(rings_v) - 1):
        ra = rings_v[r_idx]
        rb = rings_v[r_idx + 1]
        for si in range(segs):
            ns = (si + 1) % segs
            f = bm.faces.new((ra[si], ra[ns], rb[ns], rb[si]))
            ang_mid = (2.0 * math.pi * (si + 0.5)) / segs
            is_front = math.cos(ang_mid) > 0.30
            is_hair_area = r_idx >= 5 or math.cos(ang_mid) < -0.25

            if is_hair_area and not (is_front and r_idx == 4):
                f.material_index = mat_hair
                for loop, uv in zip(f.loops, ((0.54, 0.54), (0.94, 0.54), (0.94, 0.94), (0.54, 0.94))):
                    loop[uv_layer].uv = uv
            else:
                f.material_index = mat_skin
                if is_front:
                    for loop in f.loops:
                        co = loop.vert.co / s
                        u_face = 0.25 + max(-0.22, min(0.22, (co.x / 0.092) * 0.22))
                        v_face = 0.53 + max(0.0, min(0.43, ((co.z - 1.52) / 0.20) * 0.43))
                        loop[uv_layer].uv = (u_face, v_face)
                else:
                    for loop, uv in zip(f.loops, ((0.56, 0.56), (0.90, 0.56), (0.90, 0.90), (0.56, 0.90))):
                        loop[uv_layer].uv = uv

    f_crown = bm.faces.new(rings_v[-1])
    f_crown.material_index = mat_hair
    for loop in f_crown.loops:
        loop[uv_layer].uv = (0.75, 0.85)

    # Sculpted nose wedge & ears
    add_faceted_box(
        bm, Vector((0.0, -0.112 * s, 1.615 * s)), Vector((0.019 * s, 0.022 * s, 0.042 * s)),
        mat_idx=mat_skin, taper_top=0.55, taper_bot=1.05, uv_quadrant=(0.22, 0.68, 0.28, 0.78),
    )
    for side in (-1.0, 1.0):
        add_faceted_box(
            bm, Vector((side * 0.088 * s, -0.002 * s, 1.622 * s)), Vector((0.015 * s, 0.026 * s, 0.044 * s)),
            mat_idx=mat_skin, taper_top=0.85, taper_bot=0.72, uv_quadrant=(0.56, 0.58, 0.68, 0.72),
        )

    # Snug angular hair crown + hairline fringe tightly fitted to sculpted cranium
    add_faceted_box(
        bm, Vector((0.0, 0.008 * s, 1.724 * s)), Vector((0.158 * s, 0.194 * s, 0.048 * s)),
        mat_idx=mat_hair, taper_top=0.70, taper_bot=1.02, uv_quadrant=(0.54, 0.54, 0.94, 0.94),
    )
    add_faceted_box(
        bm, Vector((0.0, 0.088 * s, 1.644 * s)), Vector((0.156 * s, 0.042 * s, 0.138 * s)),
        mat_idx=mat_hair, taper_top=0.94, taper_bot=0.82, uv_quadrant=(0.54, 0.54, 0.94, 0.94),
    )
    if not is_teacher:
        add_faceted_box(
            bm, Vector((-0.012 * s, -0.076 * s, 1.702 * s)), Vector((0.136 * s, 0.042 * s, 0.032 * s)),
            mat_idx=mat_hair, taper_top=0.90, taper_bot=0.86, uv_quadrant=(0.54, 0.54, 0.94, 0.94),
        )


def build_ps2_humanoid_and_rig(
    name: str,
    height_scale: float,
    mats: list[bpy.types.Material],
    is_teacher: bool,
) -> tuple[bpy.types.Object, bpy.types.Object]:
    """
    Build a PS2 / GTA:SA RenderWare low-poly character (~1,400 tris, sharp 38° facets,
    sculpted continuous torso, chunky mitered hands, open wireframe teacher glasses)
    bound cleanly with exact deterministic bone weights (zero failed Bone Heat).
    """
    s = height_scale
    bm = bmesh.new()

    # Legs (8-sided faceted trousers + loafers)
    for side in (-1.0, 1.0):
        hip = Vector((side * 0.092 * s, 0.0, 0.84 * s))
        knee = Vector((side * 0.092 * s, -0.012 * s, 0.45 * s))
        ankle = Vector((side * 0.092 * s, 0.014 * s, 0.08 * s))
        add_faceted_prism(bm, hip, knee, (0.074 * s, 0.080 * s), (0.060 * s, 0.064 * s), segs=8, rings=4, mat_idx=4, uv_quadrant=(0.04, 0.04, 0.46, 0.46))
        add_faceted_prism(bm, knee, ankle, (0.058 * s, 0.062 * s), (0.046 * s, 0.050 * s), segs=8, rings=4, mat_idx=4, uv_quadrant=(0.04, 0.04, 0.46, 0.46))
        add_faceted_box(
            bm, Vector((side * 0.092 * s, -0.038 * s, 0.040 * s)), Vector((0.084 * s, 0.210 * s, 0.080 * s)),
            mat_idx=5, taper_top=0.80, taper_bot=1.02, uv_quadrant=(0.04, 0.04, 0.46, 0.46),
        )

    # Continuous Sculpted RenderWare Torso
    add_ps2_sculpted_torso(bm, s, mat_blazer=2, mat_shirt=3, mat_trousers=4)

    # Neck & Head
    add_faceted_prism(
        bm, Vector((0.0, -0.002 * s, 1.43 * s)), Vector((0.0, -0.008 * s, 1.525 * s)),
        (0.054 * s, 0.056 * s), (0.046 * s, 0.050 * s),
        segs=8, rings=2, mat_idx=0, uv_quadrant=(0.56, 0.56, 0.90, 0.72),
    )
    add_ps2_sculpted_head(bm, s, mat_skin=0, mat_hair=1, is_teacher=is_teacher)

    # Teacher Open Wire-Frame Glasses (eyes remain visible behind thin dark frames!)
    if is_teacher and len(mats) > 6:
        add_faceted_box(
            bm, Vector((0.0, -0.114 * s, 1.648 * s)), Vector((0.120 * s, 0.008 * s, 0.006 * s)),
            mat_idx=6, uv_quadrant=(0.54, 0.54, 0.94, 0.94),
        )
        for sx in (-0.056, -0.015, 0.015, 0.056):
            add_faceted_box(
                bm, Vector((sx * s, -0.114 * s, 1.635 * s)), Vector((0.005 * s, 0.008 * s, 0.024 * s)),
                mat_idx=6, uv_quadrant=(0.54, 0.54, 0.94, 0.94),
            )
        for side in (-1.0, 1.0):
            add_faceted_box(
                bm, Vector((side * 0.036 * s, -0.114 * s, 1.622 * s)), Vector((0.042 * s, 0.008 * s, 0.005 * s)),
                mat_idx=6, uv_quadrant=(0.54, 0.54, 0.94, 0.94),
            )

    # Sloped Shoulders -> UpperArm -> Forearm -> Mitered PS2 Hand Block
    for side in (-1.0, 1.0):
        sh = Vector((side * 0.182 * s, -0.005 * s, 1.365 * s))
        el = Vector((side * 0.290 * s, 0.015 * s, 1.135 * s))
        wr = Vector((side * 0.375 * s, -0.012 * s, 0.905 * s))
        hp = Vector((side * 0.402 * s, -0.022 * s, 0.800 * s))
        add_faceted_prism(bm, sh, el, (0.058 * s, 0.060 * s), (0.044 * s, 0.046 * s), segs=8, rings=4, mat_idx=2, uv_quadrant=(0.04, 0.04, 0.46, 0.46))
        add_faceted_prism(bm, el, wr, (0.044 * s, 0.046 * s), (0.035 * s, 0.036 * s), segs=8, rings=4, mat_idx=2, uv_quadrant=(0.04, 0.04, 0.46, 0.46))

        palm_c = wr.lerp(hp, 0.40)
        add_faceted_box(
            bm, palm_c, Vector((0.036 * s, 0.064 * s, 0.070 * s)),
            mat_idx=0, taper_top=0.95, taper_bot=0.88, uv_quadrant=(0.56, 0.56, 0.90, 0.72),
        )
        add_faceted_box(
            bm, hp, Vector((0.032 * s, 0.056 * s, 0.052 * s)),
            mat_idx=0, taper_top=0.95, taper_bot=0.72, uv_quadrant=(0.56, 0.56, 0.90, 0.72),
        )
        add_faceted_box(
            bm, palm_c + Vector((-side * 0.012 * s, -0.034 * s, -0.010 * s)), Vector((0.019 * s, 0.024 * s, 0.038 * s)),
            mat_idx=0, taper_top=0.90, taper_bot=0.70, uv_quadrant=(0.56, 0.56, 0.90, 0.72),
        )

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh_data = bpy.data.meshes.new(f"{name}_Mesh")
    bm.to_mesh(mesh_data)
    bm.free()

    for p in mesh_data.polygons:
        p.use_smooth = True
    mesh_data.validate(clean_customdata=False)

    mesh_obj = bpy.data.objects.new(name, mesh_data)
    bpy.context.scene.collection.objects.link(mesh_obj)
    for m in mats:
        mesh_data.materials.append(m)

    edge_split = mesh_obj.modifiers.new("Ps2Facets", "EDGE_SPLIT")
    edge_split.split_angle = math.radians(38.0)
    edge_split.use_edge_angle = True
    bpy.context.view_layer.objects.active = mesh_obj
    bpy.ops.object.modifier_apply(modifier=edge_split.name)
    mesh_obj.data.validate(clean_customdata=False)

    # 17-bone Armature
    arm_data = bpy.data.armatures.new(f"{name}Rig")
    arm_obj = bpy.data.objects.new(f"{name}Rig", arm_data)
    bpy.context.scene.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones

    def add_b(bname: str, head, tail, parent=None, connect=False):
        b = eb.new(bname)
        b.head = Vector(head) * s
        b.tail = Vector(tail) * s
        if parent:
            b.parent = parent
            b.use_connect = connect
        return b

    pelvis = add_b("Pelvis", (0, 0, 0.86), (0, 0, 0.99))
    spine = add_b("Spine", (0, 0, 0.99), (0, 0, 1.19), pelvis, True)
    chest = add_b("Chest", (0, 0, 1.19), (0, 0, 1.40), spine, True)
    neck = add_b("Neck", (0, 0, 1.40), (0, -0.01, 1.51), chest, True)
    add_b("Head", (0, -0.01, 1.51), (0, -0.015, 1.75), neck, True)

    for suffix, side in ((".L", 1.0), (".R", -1.0)):
        uarm = add_b(f"UpperArm{suffix}", (side * 0.195, -0.005, 1.375), (side * 0.295, 0.015, 1.135), chest)
        farm = add_b(f"Forearm{suffix}", (side * 0.295, 0.015, 1.135), (side * 0.375, -0.012, 0.905), uarm, True)
        add_b(f"Hand{suffix}", (side * 0.375, -0.012, 0.905), (side * 0.402, -0.022, 0.800), farm, True)

        thigh = add_b(f"Thigh{suffix}", (side * 0.092, 0, 0.84), (side * 0.092, -0.012, 0.45), pelvis)
        shin = add_b(f"Shin{suffix}", (side * 0.092, -0.012, 0.45), (side * 0.092, 0.014, 0.08), thigh, True)
        add_b(f"Foot{suffix}", (side * 0.092, 0.014, 0.08), (side * 0.092, -0.095, 0.025), shin, True)

    bpy.ops.object.mode_set(mode="OBJECT")

    # Attach armature modifier WITHOUT unreliable heat diffusion, then assign clean deterministic weights!
    mesh_obj.parent = arm_obj
    arm_mod = mesh_obj.modifiers.new("Armature", "ARMATURE")
    arm_mod.object = arm_obj

    bone_names = [b.name for b in arm_data.bones]
    vgs = {bn: mesh_obj.vertex_groups.new(name=bn) for bn in bone_names}

    def add_w(vi: int, weights: dict[str, float]) -> None:
        total = sum(weights.values())
        if total <= 1e-6:
            vgs["Pelvis"].add([vi], 1.0, "REPLACE")
            return
        for bn, w in weights.items():
            if w > 0.001:
                vgs[bn].add([vi], w / total, "REPLACE")

    for v in mesh_obj.data.vertices:
        x = v.co.x / s
        z = v.co.z / s
        ax = abs(x)
        suf = ".L" if x >= 0.0 else ".R"

        # 1. Head & Neck
        if z >= 1.50:
            add_w(v.index, {"Head": 1.0})
        elif z >= 1.435:
            t = (z - 1.435) / (1.50 - 1.435)
            add_w(v.index, {"Neck": 1.0 - t * 0.5, "Head": t * 0.5})
        # 2. Arms (clear lateral separation outside torso chest width)
        elif ax >= 0.215 or (z < 1.38 and ax >= 0.195 and z >= 0.72):
            if z >= 1.16:
                add_w(v.index, {f"UpperArm{suf}": 1.0})
            elif z >= 1.11:
                t = (z - 1.11) / 0.05
                add_w(v.index, {f"Forearm{suf}": 1.0 - t, f"UpperArm{suf}": t})
            elif z >= 0.925:
                add_w(v.index, {f"Forearm{suf}": 1.0})
            elif z >= 0.885:
                t = (z - 0.885) / 0.04
                add_w(v.index, {f"Hand{suf}": 1.0 - t, f"Forearm{suf}": t})
            else:
                add_w(v.index, {f"Hand{suf}": 1.0})
        # 3. Torso (Pelvis -> Spine -> Chest)
        elif z >= 1.19:
            add_w(v.index, {"Chest": 1.0})
        elif z >= 1.01:
            t = (z - 1.01) / 0.18
            add_w(v.index, {"Spine": 1.0 - t, "Chest": t})
        elif z >= 0.87:
            t = (z - 0.87) / 0.14
            add_w(v.index, {"Pelvis": 1.0 - t, "Spine": t})
        elif z >= 0.79:
            add_w(v.index, {"Pelvis": 1.0})
        # 4. Legs (Thigh -> Shin -> Foot)
        else:
            if z >= 0.48:
                add_w(v.index, {f"Thigh{suf}": 1.0})
            elif z >= 0.42:
                t = (z - 0.42) / 0.06
                add_w(v.index, {f"Shin{suf}": 1.0 - t, f"Thigh{suf}": t})
            elif z >= 0.11:
                add_w(v.index, {f"Shin{suf}": 1.0})
            elif z >= 0.065:
                t = (z - 0.065) / 0.045
                add_w(v.index, {f"Foot{suf}": 1.0 - t, f"Shin{suf}": t})
            else:
                add_w(v.index, {f"Foot{suf}": 1.0})

    return arm_obj, mesh_obj


def reset_pose(arm_obj: bpy.types.Object) -> None:
    for pb in arm_obj.pose.bones:
        pb.rotation_mode = "XYZ"
        pb.rotation_euler = (0.0, 0.0, 0.0)
        pb.location = (0.0, 0.0, 0.0)
        pb.scale = (1.0, 1.0, 1.0)
    bpy.context.view_layer.update()


def aim_bone_world(arm_obj: bpy.types.Object, bone_name: str, target_world_dir: Vector) -> None:
    bpy.context.view_layer.update()
    pb = arm_obj.pose.bones.get(bone_name)
    if not pb:
        return
    bone_w = (arm_obj.matrix_world @ pb.matrix).to_3x3()
    cur_y = (bone_w @ Vector((0.0, 1.0, 0.0))).normalized()
    des_y = target_world_dir.normalized()
    delta_q = cur_y.rotation_difference(des_y)
    new_w = delta_q.to_matrix() @ bone_w
    if pb.parent:
        parent_w = (arm_obj.matrix_world @ pb.parent.matrix).to_3x3()
        rest_rel = pb.parent.bone.matrix_local.to_3x3().inverted() @ pb.bone.matrix_local.to_3x3()
        local_mat = (parent_w @ rest_rel).inverted() @ new_w
    else:
        local_mat = new_w
    pb.rotation_mode = "XYZ"
    pb.rotation_euler = local_mat.to_euler("XYZ")
    bpy.context.view_layer.update()


def set_pelvis_offset(arm_obj: bpy.types.Object, world_delta: Vector) -> None:
    pb = arm_obj.pose.bones["Pelvis"]
    rest_inv = (arm_obj.matrix_world.to_3x3() @ pb.bone.matrix_local.to_3x3()).inverted()
    pb.location = rest_inv @ world_delta


def key_all(arm_obj: bpy.types.Object, frame: int) -> None:
    bpy.context.view_layer.update()
    for pb in arm_obj.pose.bones:
        pb.keyframe_insert("rotation_euler", frame=frame)
        if pb.name == "Pelvis":
            pb.keyframe_insert("location", frame=frame)


def smooth_curves(act: bpy.types.Action) -> None:
    if hasattr(act, "layers"):
        for layer in act.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for kp in fc.keyframe_points:
                            kp.interpolation = "BEZIER"
                            kp.handle_left_type = "AUTO_CLAMPED"
                            kp.handle_right_type = "AUTO_CLAMPED"


def begin_action(arm: bpy.types.Object, name: str) -> bpy.types.Action:
    if not arm.animation_data:
        arm.animation_data_create()
    act = bpy.data.actions.new(name=name)
    arm.animation_data.action = act
    reset_pose(arm)
    return act


def push_nla(arm: bpy.types.Object, act: bpy.types.Action, name: str) -> None:
    tr = arm.animation_data.nla_tracks.new()
    tr.name = name
    st = tr.strips.new(name, 1, act)
    st.name = name
    tr.mute = False
    arm.animation_data.action = None


def apply_seated_base(arm: bpy.types.Object, height_scale: float) -> None:
    s = height_scale
    set_pelvis_offset(arm, Vector((0.0, 0.06 * s, -0.41 * s)))
    for suf, side in ((".L", 1.0), (".R", -1.0)):
        aim_bone_world(arm, f"Thigh{suf}", Vector((side * 0.04, -0.98, -0.14)))
        aim_bone_world(arm, f"Shin{suf}", Vector((side * 0.02, -0.05, -0.99)))
        aim_bone_world(arm, f"Foot{suf}", Vector((0.0, -0.98, -0.12)))


def build_student_clips(arm: bpy.types.Object, s: float) -> list[tuple[str, bpy.types.Action]]:
    clips: list[tuple[str, bpy.types.Action]] = []

    def make_write_clip(clip_name: str, left_handed: bool) -> bpy.types.Action:
        act = begin_action(arm, clip_name)
        write_suf = ".L" if left_handed else ".R"
        rest_suf = ".R" if left_handed else ".L"
        ws = +1.0 if left_handed else -1.0
        rs = -ws
        keyframes = [
            (1, -10.0, 0.0, -14.0, 0.00),
            (25, -12.5, ws * 6.0, -16.0, 0.04),
            (49, -11.0, ws * -4.0, -15.0, -0.04),
            (73, -13.0, ws * 5.0, -17.0, 0.03),
            (97, -10.0, 0.0, -14.0, 0.00),
        ]
        for f, sp, hy, hp, stroke_x in keyframes:
            reset_pose(arm)
            apply_seated_base(arm, s)
            arm.pose.bones["Spine"].rotation_euler = (math.radians(sp * 0.5), 0.0, 0.0)
            arm.pose.bones["Chest"].rotation_euler = (math.radians(sp * 0.5), math.radians(hy * 0.4), 0.0)
            arm.pose.bones["Neck"].rotation_euler = (math.radians(hp * 0.45), math.radians(hy * 0.5), 0.0)
            arm.pose.bones["Head"].rotation_euler = (math.radians(hp * 0.55), math.radians(hy), 0.0)

            aim_bone_world(arm, f"UpperArm{write_suf}", Vector((ws * 0.10, -0.58, -0.80)))
            aim_bone_world(arm, f"Forearm{write_suf}", Vector((-ws * 0.35 + stroke_x, -0.92, -0.10)))
            aim_bone_world(arm, f"Hand{write_suf}", Vector((-ws * 0.25 + stroke_x * 1.4, -0.90, -0.32)))

            aim_bone_world(arm, f"UpperArm{rest_suf}", Vector((rs * 0.18, -0.36, -0.91)))
            aim_bone_world(arm, f"Forearm{rest_suf}", Vector((-rs * 0.22, -0.94, -0.22)))
            aim_bone_world(arm, f"Hand{rest_suf}", Vector((-rs * 0.16, -0.96, -0.24)))
            key_all(arm, f)
        smooth_curves(act)
        return act

    clips.append(("SeatedWrite", make_write_clip("SeatedWrite", False)))
    clips.append(("SeatedWriteLeft", make_write_clip("SeatedWriteLeft", True)))

    act_page = begin_action(arm, "SeatedPageTurn")
    for f, sp, lift, reach in [(1, -10, -0.10, 0.10), (20, -14, 0.32, 0.26), (38, -11, 0.18, -0.18), (58, -10, -0.10, 0.10)]:
        reset_pose(arm)
        apply_seated_base(arm, s)
        arm.pose.bones["Spine"].rotation_euler = (math.radians(sp * 0.5), 0.0, 0.0)
        arm.pose.bones["Chest"].rotation_euler = (math.radians(sp * 0.5), math.radians(-reach * 20), 0.0)
        arm.pose.bones["Head"].rotation_euler = (math.radians(-16), math.radians(reach * 18), 0.0)
        aim_bone_world(arm, "UpperArm.L", Vector((0.18, -0.52, -0.82)))
        aim_bone_world(arm, "Forearm.L", Vector((reach, -0.86, lift)))
        aim_bone_world(arm, "Hand.L", Vector((reach * 1.1, -0.90, lift * 0.8)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.14, -0.45, -0.88)))
        aim_bone_world(arm, "Forearm.R", Vector((0.28, -0.94, -0.18)))
        key_all(arm, f)
    smooth_curves(act_page)
    clips.append(("SeatedPageTurn", act_page))

    act_scan = begin_action(arm, "SeatedLookAround")
    for f, hy, hp, sp in [(1, 0, -4, -6), (26, -34, 4, -5), (54, 32, 2, -6), (82, 0, -4, -6)]:
        reset_pose(arm)
        apply_seated_base(arm, s)
        arm.pose.bones["Spine"].rotation_euler = (math.radians(sp), math.radians(hy * 0.2), 0.0)
        arm.pose.bones["Chest"].rotation_euler = (math.radians(sp * 0.4), math.radians(hy * 0.35), 0.0)
        arm.pose.bones["Neck"].rotation_euler = (math.radians(hp * 0.4), math.radians(hy * 0.4), 0.0)
        arm.pose.bones["Head"].rotation_euler = (math.radians(hp), math.radians(hy), 0.0)
        aim_bone_world(arm, "UpperArm.L", Vector((0.18, -0.35, -0.92)))
        aim_bone_world(arm, "Forearm.L", Vector((-0.24, -0.94, -0.22)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.18, -0.35, -0.92)))
        aim_bone_world(arm, "Forearm.R", Vector((0.24, -0.94, -0.22)))
        key_all(arm, f)
    smooth_curves(act_scan)
    clips.append(("SeatedLookAround", act_scan))

    act_fidget = begin_action(arm, "SeatedFidget")
    for f, hy, hp, sh_shrug, arm_up in [
        (1, 0, -2, 0.0, 0.0),
        (18, -16, -12, 4.0, 0.36),
        (36, 14, -8, -2.0, 0.28),
        (54, 0, -2, 0.0, 0.0),
    ]:
        reset_pose(arm)
        apply_seated_base(arm, s)
        arm.pose.bones["Spine"].rotation_euler = (math.radians(-6), math.radians(hy * 0.15), 0.0)
        arm.pose.bones["Chest"].rotation_euler = (math.radians(-4), math.radians(hy * 0.25), math.radians(sh_shrug))
        arm.pose.bones["Head"].rotation_euler = (math.radians(hp), math.radians(hy), math.radians(sh_shrug * 0.8))
        aim_bone_world(arm, "UpperArm.L", Vector((0.22, -0.45, -0.86)))
        aim_bone_world(arm, "Forearm.L", Vector((-0.12, -0.60, 0.35 + arm_up)))
        aim_bone_world(arm, "Hand.L", Vector((-0.18, -0.50, 0.45 + arm_up)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.20, -0.36, -0.91)))
        aim_bone_world(arm, "Forearm.R", Vector((0.26, -0.92, -0.20)))
        key_all(arm, f)
    smooth_curves(act_fidget)
    clips.append(("SeatedFidget", act_fidget))

    act_look = begin_action(arm, "SeatedLookAtPlayer")
    for f, yw, hp, lean in [(1, 0, 2, -3), (24, 14, 5, -5), (48, -10, 4, -4), (61, 0, 2, -3)]:
        reset_pose(arm)
        apply_seated_base(arm, s)
        arm.pose.bones["Spine"].rotation_euler = (math.radians(lean), math.radians(yw * 0.3), 0.0)
        arm.pose.bones["Chest"].rotation_euler = (math.radians(lean), math.radians(yw * 0.4), 0.0)
        arm.pose.bones["Head"].rotation_euler = (math.radians(hp), math.radians(yw), 0.0)
        aim_bone_world(arm, "UpperArm.L", Vector((0.20, -0.38, -0.90)))
        aim_bone_world(arm, "Forearm.L", Vector((-0.24, -0.94, -0.20)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.20, -0.38, -0.90)))
        aim_bone_world(arm, "Forearm.R", Vector((0.24, -0.94, -0.20)))
        key_all(arm, f)
    smooth_curves(act_look)
    clips.append(("SeatedLookAtPlayer", act_look))

    act_mimic = begin_action(arm, "SeatedMimicStare")
    for f, tilt, yaw in [(1, -18, 6), (38, -28, 10), (44, 14, -8), (50, -26, 8), (85, -18, 6)]:
        reset_pose(arm)
        apply_seated_base(arm, s)
        arm.pose.bones["Spine"].rotation_euler = (math.radians(4), 0.0, math.radians(tilt * 0.15))
        arm.pose.bones["Chest"].rotation_euler = (math.radians(4), math.radians(yaw * 0.25), math.radians(tilt * 0.2))
        arm.pose.bones["Neck"].rotation_euler = (0.0, math.radians(yaw * 0.4), math.radians(tilt * 0.45))
        arm.pose.bones["Head"].rotation_euler = (math.radians(5), math.radians(yaw), math.radians(tilt))
        aim_bone_world(arm, "UpperArm.L", Vector((0.16, -0.18, -0.96)))
        aim_bone_world(arm, "Forearm.L", Vector((-0.12, -0.88, -0.42)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.16, -0.18, -0.96)))
        aim_bone_world(arm, "Forearm.R", Vector((0.12, -0.88, -0.42)))
        key_all(arm, f)
    smooth_curves(act_mimic)
    clips.append(("SeatedMimicStare", act_mimic))

    return clips


def build_teacher_clips(arm: bpy.types.Object) -> list[tuple[str, bpy.types.Action]]:
    clips: list[tuple[str, bpy.types.Action]] = []

    act_idle = begin_action(arm, "TeacherIdle")
    for f, sp, hy, arm_raise in [(1, -4, 4, -0.12), (35, -6, -8, 0.18), (70, -3, 10, 0.05), (106, -4, 4, -0.12)]:
        reset_pose(arm)
        arm.pose.bones["Spine"].rotation_euler = (math.radians(sp), math.radians(hy * 0.3), 0.0)
        arm.pose.bones["Chest"].rotation_euler = (math.radians(sp * 0.5), math.radians(hy * 0.4), 0.0)
        arm.pose.bones["Head"].rotation_euler = (math.radians(-6), math.radians(hy), 0.0)
        aim_bone_world(arm, "UpperArm.L", Vector((0.20, -0.42, -0.88)))
        aim_bone_world(arm, "Forearm.L", Vector((-0.42, -0.86, 0.24)))
        aim_bone_world(arm, "Hand.L", Vector((-0.38, -0.88, 0.18)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.24, -0.35, -0.90)))
        aim_bone_world(arm, "Forearm.R", Vector((0.10, -0.90, arm_raise)))
        aim_bone_world(arm, "Hand.R", Vector((0.08, -0.94, arm_raise + 0.06)))
        key_all(arm, f)
    smooth_curves(act_idle)
    clips.append(("TeacherIdle", act_idle))

    act_walk = begin_action(arm, "TeacherWalk")
    walk_frames = [
        (1, 0.36, -0.12, -0.34, -0.26, -0.025, -4.0),
        (10, 0.02, -0.08, -0.04, -0.48, 0.010, 0.0),
        (19, -0.34, -0.26, 0.36, -0.12, -0.025, 4.0),
        (28, -0.04, -0.48, 0.02, -0.08, 0.010, 0.0),
        (37, 0.36, -0.12, -0.34, -0.26, -0.025, -4.0),
    ]
    for f, l_sw, l_sh, r_sw, r_sh, pz, ty in walk_frames:
        reset_pose(arm)
        set_pelvis_offset(arm, Vector((0.0, 0.0, pz)))
        arm.pose.bones["Spine"].rotation_euler = (math.radians(-4), math.radians(ty), 0.0)
        arm.pose.bones["Chest"].rotation_euler = (math.radians(-2), math.radians(ty * 0.8), 0.0)
        arm.pose.bones["Head"].rotation_euler = (math.radians(-2), math.radians(-ty * 0.6), 0.0)
        aim_bone_world(arm, "Thigh.L", Vector((0.03, -l_sw, -0.94)))
        aim_bone_world(arm, "Shin.L", Vector((0.02, -l_sh, -0.96)))
        aim_bone_world(arm, "Thigh.R", Vector((-0.03, -r_sw, -0.94)))
        aim_bone_world(arm, "Shin.R", Vector((-0.02, -r_sh, -0.96)))
        aim_bone_world(arm, "UpperArm.L", Vector((0.18, r_sw * 0.65, -0.92)))
        aim_bone_world(arm, "Forearm.L", Vector((-0.10, -0.35 + r_sw * 0.4, -0.92)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.18, l_sw * 0.65, -0.92)))
        aim_bone_world(arm, "Forearm.R", Vector((0.10, -0.35 + l_sw * 0.4, -0.92)))
        key_all(arm, f)
    smooth_curves(act_walk)
    clips.append(("TeacherWalk", act_walk))

    act_chalk = begin_action(arm, "TeacherChalkWrite")
    for f, cx, cz, hy in [
        (1, -0.18, 0.55, -8.0),
        (18, 0.08, 0.42, 4.0),
        (36, 0.24, 0.48, 8.0),
        (54, -0.04, 0.30, 0.0),
        (73, -0.18, 0.55, -8.0),
    ]:
        reset_pose(arm)
        arm.pose.bones["Spine"].rotation_euler = (math.radians(-6), math.radians(hy * 0.3), 0.0)
        arm.pose.bones["Chest"].rotation_euler = (math.radians(-5), math.radians(hy * 0.5), 0.0)
        arm.pose.bones["Head"].rotation_euler = (math.radians(8), math.radians(hy), 0.0)
        aim_bone_world(arm, "UpperArm.R", Vector((-0.24 + cx * 0.6, -0.78, 0.35 + cz * 0.4)))
        aim_bone_world(arm, "Forearm.R", Vector((cx, -0.76, cz)))
        aim_bone_world(arm, "Hand.R", Vector((cx * 1.1, -0.82, cz * 0.8)))
        aim_bone_world(arm, "UpperArm.L", Vector((0.18, -0.25, -0.94)))
        aim_bone_world(arm, "Forearm.L", Vector((-0.28, -0.88, 0.14)))
        key_all(arm, f)
    smooth_curves(act_chalk)
    clips.append(("TeacherChalkWrite", act_chalk))

    act_look = begin_action(arm, "TeacherLookAtPlayer")
    for f, hy, lean in [(1, 0, -2), (24, -12, -5), (48, 8, -3), (61, 0, -2)]:
        reset_pose(arm)
        arm.pose.bones["Chest"].rotation_euler = (math.radians(lean), math.radians(hy * 0.35), 0.0)
        arm.pose.bones["Head"].rotation_euler = (math.radians(4), math.radians(hy), 0.0)
        aim_bone_world(arm, "UpperArm.L", Vector((0.18, -0.30, -0.92)))
        aim_bone_world(arm, "Forearm.L", Vector((-0.32, -0.88, 0.12)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.22, -0.24, -0.94)))
        aim_bone_world(arm, "Forearm.R", Vector((-0.05, -0.52, -0.85)))
        key_all(arm, f)
    smooth_curves(act_look)
    clips.append(("TeacherLookAtPlayer", act_look))

    return clips


def setup_render_studio():
    scene = bpy.context.scene
    engines = ["BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"]
    avail = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
    scene.render.engine = next((c for c in engines if c in avail), "CYCLES")
    scene.render.resolution_x = 900
    scene.render.resolution_y = 900
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("NpcStudioWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background") if world.node_tree else None
    if bg:
        bg.inputs[0].default_value = (0.08, 0.09, 0.11, 1.0)
        bg.inputs[1].default_value = 0.85

    def add_light(name, loc, tgt, energy):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = 2.0
        lo = bpy.data.objects.new(name, ld)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(tgt) - Vector(loc)).normalized().to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(lo)

    add_light("Key", (1.6, -2.8, 2.2), (0, 0, 1.1), 175.0)
    add_light("Fill", (-1.8, -2.4, 1.6), (0, 0, 1.1), 90.0)
    cam_d = bpy.data.cameras.new("Cam")
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return cam


def shoot(cam, path: Path, loc: tuple[float, float, float], tgt: tuple[float, float, float], lens: float = 48.0) -> None:
    cam.location = Vector(loc)
    cam.data.lens = lens
    cam.rotation_euler = (Vector(tgt) - Vector(loc)).normalized().to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def verify_and_report_glb(glb_path: Path, expected_actions: list[str] | None = None) -> tuple[int, int, list[str]]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    bpy.context.view_layer.update()
    arms = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"]
    bone_shapes = {pb.custom_shape for a in arms for pb in a.pose.bones if pb.custom_shape}
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and o not in bone_shapes]
    tris = sum(max(1, len(p.vertices) - 2) for m in meshes for p in m.data.polygons)
    bones = len(arms[0].data.bones) if arms else 0
    actions = sorted(a.name for a in bpy.data.actions)
    if expected_actions:
        for req in expected_actions:
            if req not in actions:
                raise RuntimeError(f"{glb_path.name} missing action {req}: got {actions}")
    return tris, bones, actions


def main() -> None:
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    RENDER_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Build PS2 Faceted Student GLB
    clear_scene()
    bpy.context.scene.render.fps = 30
    atlas_s = make_ps2_packed_atlas("Ps2StudentAtlas", 512)
    student_mats = [
        make_ps2_mat("Mat_Skin", (0.76, 0.62, 0.54, 1.0), 0.92, atlas=atlas_s),
        make_ps2_mat("Mat_Hair", (0.14, 0.11, 0.09, 1.0), 0.94, atlas=atlas_s),
        make_ps2_mat("Mat_Blazer", (0.15, 0.19, 0.25, 1.0), 0.92, atlas=atlas_s),
        make_ps2_mat("Mat_Shirt", (0.78, 0.77, 0.72, 1.0), 0.90, atlas=atlas_s),
        make_ps2_mat("Mat_Trousers", (0.16, 0.17, 0.19, 1.0), 0.94, atlas=atlas_s),
        make_ps2_mat("Mat_Shoes", (0.10, 0.09, 0.08, 1.0), 0.85, atlas=atlas_s),
    ]
    arm_s, mesh_s = build_ps2_humanoid_and_rig("StudentNPC", 0.90, student_mats, is_teacher=False)
    s_clips = build_student_clips(arm_s, 0.90)

    cam_s = setup_render_studio()
    arm_s.animation_data.action = s_clips[0][1]
    bpy.context.scene.frame_set(25)
    bpy.context.view_layer.update()
    shoot(cam_s, RENDER_DIR / "student_three_quarter.png", (0.95, -1.55, 1.28), (0.0, 0.0, 0.84))
    arm_s.animation_data.action = s_clips[5][1]  # SeatedLookAtPlayer
    bpy.context.scene.frame_set(12)
    bpy.context.view_layer.update()
    shoot(cam_s, RENDER_DIR / "student_face_closeup.png", (0.16, -0.78, 1.15), (0.0, -0.04, 1.08), lens=60.0)
    arm_s.animation_data.action = None

    reset_pose(arm_s)
    for cname, cact in s_clips:
        push_nla(arm_s, cact, cname)

    bpy.ops.object.select_all(action="DESELECT")
    arm_s.select_set(True)
    mesh_s.select_set(True)
    bpy.context.view_layer.objects.active = arm_s
    stu_glb = MODELS_DIR / "npc_student.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(stu_glb),
        export_format="GLB",
        use_selection=True,
        export_skins=True,
        export_all_influences=False,
        export_animations=True,
        export_animation_mode="NLA_TRACKS",
        export_nla_strips=True,
        export_bake_animation=True,
        export_draco_mesh_compression_enable=True,
        export_yup=True,
        export_materials="EXPORT",
    )

    # 2. Build PS2 Faceted Teacher GLB
    clear_scene()
    bpy.context.scene.render.fps = 30
    atlas_t = make_ps2_packed_atlas("Ps2TeacherAtlas", 512)
    teacher_mats = [
        make_ps2_mat("Mat_Skin", (0.74, 0.60, 0.52, 1.0), 0.92, atlas=atlas_t),
        make_ps2_mat("Mat_Hair", (0.34, 0.33, 0.32, 1.0), 0.95, atlas=atlas_t),
        make_ps2_mat("Mat_Cardigan", (0.24, 0.21, 0.17, 1.0), 0.92, atlas=atlas_t),
        make_ps2_mat("Mat_Shirt", (0.76, 0.74, 0.68, 1.0), 0.90, atlas=atlas_t),
        make_ps2_mat("Mat_Trousers", (0.15, 0.15, 0.14, 1.0), 0.94, atlas=atlas_t),
        make_ps2_mat("Mat_Shoes", (0.12, 0.10, 0.08, 1.0), 0.85, atlas=atlas_t),
        make_ps2_mat("Mat_Glasses", (0.10, 0.10, 0.11, 1.0), 0.35, metallic=0.6),
    ]
    arm_t, mesh_t = build_ps2_humanoid_and_rig("TeacherNPC", 1.03, teacher_mats, is_teacher=True)
    t_clips = build_teacher_clips(arm_t)

    cam_t = setup_render_studio()
    arm_t.animation_data.action = t_clips[0][1]
    bpy.context.scene.frame_set(35)
    bpy.context.view_layer.update()
    shoot(cam_t, RENDER_DIR / "teacher_three_quarter.png", (0.88, -2.55, 1.40), (0.0, 0.0, 1.15))
    shoot(cam_t, RENDER_DIR / "teacher_face_closeup.png", (0.18, -0.78, 1.72), (0.0, -0.02, 1.66), lens=62.0)
    arm_t.animation_data.action = None

    reset_pose(arm_t)
    for cname, cact in t_clips:
        push_nla(arm_t, cact, cname)

    bpy.ops.object.select_all(action="DESELECT")
    arm_t.select_set(True)
    mesh_t.select_set(True)
    bpy.context.view_layer.objects.active = arm_t
    tch_glb = MODELS_DIR / "npc_teacher.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(tch_glb),
        export_format="GLB",
        use_selection=True,
        export_skins=True,
        export_all_influences=False,
        export_animations=True,
        export_animation_mode="NLA_TRACKS",
        export_nla_strips=True,
        export_bake_animation=True,
        export_draco_mesh_compression_enable=True,
        export_yup=True,
        export_materials="EXPORT",
    )

    s_tris, s_bones, s_acts = verify_and_report_glb(
        stu_glb,
        [
            "SeatedWrite",
            "SeatedWriteLeft",
            "SeatedPageTurn",
            "SeatedLookAround",
            "SeatedFidget",
            "SeatedLookAtPlayer",
            "SeatedMimicStare",
        ],
    )
    t_tris, t_bones, t_acts = verify_and_report_glb(
        tch_glb,
        ["TeacherIdle", "TeacherWalk", "TeacherChalkWrite", "TeacherLookAtPlayer"],
    )

    print(
        f"PS2_NPC_BUILD_OK | student: tris={s_tris} bones={s_bones} bytes={stu_glb.stat().st_size} acts={s_acts} | "
        f"teacher: tris={t_tris} bones={t_bones} bytes={tch_glb.stat().st_size} acts={t_acts}"
    )


if __name__ == "__main__":
    main()

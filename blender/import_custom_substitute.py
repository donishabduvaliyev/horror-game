"""Import a custom humanoid .glb/.fbx (Meshy, Tripo3D, Mixamo) into Blender 5.3, normalize height (~2.12m) & -Z front, pin a readable 1994 D. MERCER badge, add JawOpen facial morph, synthesize IdleStillness / ShoulderGrab / HeadSnap NLA clips, and export public/assets/models/the_substitute.glb."""
from __future__ import annotations

import argparse
import json
import math
import os
import sys
import bpy
from mathutils import Euler, Matrix, Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from common import (  # noqa: E402
    create_box,
    ensure_collection,
    link_to_collection,
    reset_scene,
    select_only,
)

# Minimal 3x5 bitmap glyphs for crisp baked text on the 1994 Staff ID badge
_GLYPHS_3X5: dict[str, tuple[str, ...]] = {
    "0": ("###", "#.#", "#.#", "#.#", "###"),
    "1": (".#.", "##.", ".#.", ".#.", "###"),
    "4": ("#.#", "#.#", "###", "..#", "..#"),
    "9": ("###", "#.#", "###", "..#", "###"),
    "A": (".#.", "#.#", "###", "#.#", "#.#"),
    "B": ("##.", "#.#", "##.", "#.#", "##."),
    "C": ("###", "#..", "#..", "#..", "###"),
    "D": ("##.", "#.#", "#.#", "#.#", "##."),
    "E": ("###", "#..", "##.", "#..", "###"),
    "I": ("###", ".#.", ".#.", ".#.", "###"),
    "M": ("#.#", "###", "###", "#.#", "#.#"),
    "R": ("##.", "#.#", "##.", "#.#", "#.#"),
    "S": ("###", "#..", "###", "..#", "###"),
    "T": ("###", ".#.", ".#.", ".#.", ".#."),
    "U": ("#.#", "#.#", "#.#", "#.#", "###"),
    ".": ("...", "...", "...", "...", ".#."),
    " ": ("...", "...", "...", "...", "..."),
}


def _draw_text(buf: list[float], w: int, h: int, text: str, x0: int, y0: int, scale: int, rgba: tuple[float, float, float, float]) -> None:
    cx = x0
    for ch in text.upper():
        rows = _GLYPHS_3X5.get(ch, _GLYPHS_3X5[" "])
        for ry, row in enumerate(rows):
            for rx, bit in enumerate(row):
                if bit != "#":
                    continue
                for py in range(scale):
                    for px in range(scale):
                        ix = cx + rx * scale + px
                        # Blender image buffer y=0 is bottom
                        iy = y0 - (ry * scale + py)
                        if 0 <= ix < w and 0 <= iy < h:
                            idx = (iy * w + ix) * 4
                            buf[idx : idx + 4] = rgba
        cx += 4 * scale


def _fill_rect(buf: list[float], w: int, h: int, x0: int, y0: int, rw: int, rh: int, rgba: tuple[float, float, float, float]) -> None:
    for iy in range(max(0, y0), min(h, y0 + rh)):
        for ix in range(max(0, x0), min(w, x0 + rw)):
            idx = (iy * w + ix) * 4
            buf[idx : idx + 4] = rgba


def _make_badge_material() -> bpy.types.Material:
    """Create packed RGBA laminated '1994 D. MERCER - SUBSTITUTE' ID card material."""
    w, h = 192, 288
    img = bpy.data.images.new("Badge1994DMercer", width=w, height=h, alpha=True)
    buf = [0.80, 0.77, 0.67, 1.0] * (w * h)

    # Dark card border & institutional slate header band
    border = (0.14, 0.14, 0.16, 1.0)
    _fill_rect(buf, w, h, 0, 0, w, 6, border)
    _fill_rect(buf, w, h, 0, h - 6, w, 6, border)
    _fill_rect(buf, w, h, 0, 0, 6, h, border)
    _fill_rect(buf, w, h, w - 6, 0, 6, h, border)
    _fill_rect(buf, w, h, 6, h - 54, w - 12, 48, (0.12, 0.18, 0.24, 1.0))

    # Lanyard punch slot + crimson '1994' year stamp
    _fill_rect(buf, w, h, w // 2 - 22, h - 22, 44, 8, (0.06, 0.06, 0.07, 1.0))
    _draw_text(buf, w, h, "1994", w // 2 - 34, h - 28, 4, (0.88, 0.85, 0.78, 1.0))

    # ID silhouette frame
    _fill_rect(buf, w, h, 46, 128, 100, 96, (0.64, 0.62, 0.56, 1.0))
    _fill_rect(buf, w, h, 76, 178, 40, 38, (0.16, 0.16, 0.18, 1.0))
    _fill_rect(buf, w, h, 62, 132, 68, 42, (0.12, 0.13, 0.15, 1.0))

    # Printed name & title
    ink = (0.10, 0.10, 0.12, 1.0)
    _draw_text(buf, w, h, "D.MERCER", 18, 106, 4, ink)
    _draw_text(buf, w, h, "SUBSTITUTE", 20, 62, 3, (0.48, 0.10, 0.10, 1.0))
    _draw_text(buf, w, h, "DIST.14", 44, 34, 3, ink)

    img.pixels.foreach_set(buf)
    img.pack()

    mat = bpy.data.materials.new("SubBadge1994DMercer")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    if bsdf:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = 0.42
    return mat


def _world_bounds(mesh_objs: list[bpy.types.Object]) -> tuple[Vector, Vector]:
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    for obj in mesh_objs:
        mw = obj.matrix_world
        for corner in obj.bound_box:
            wc = mw @ Vector(corner)
            mins.x = min(mins.x, wc.x)
            mins.y = min(mins.y, wc.y)
            mins.z = min(mins.z, wc.z)
            maxs.x = max(maxs.x, wc.x)
            maxs.y = max(maxs.y, wc.y)
            maxs.z = max(maxs.z, wc.z)
    return mins, maxs


def _match_bone(arm_obj: bpy.types.Object, candidates: tuple[str, ...]) -> str | None:
    bones = arm_obj.data.bones
    lower_map = {b.name.lower(): b.name for b in bones}
    for cand in candidates:
        if cand in lower_map:
            return lower_map[cand]
    # Substring fallback supporting prefixes like "mixamorig:", "CC_Base_", "Bip01_"
    for cand in candidates:
        for lname, orig in lower_map.items():
            stripped = lname.split(":")[-1].replace("mixamorig_", "").replace("mixamorig", "")
            if stripped == cand or lname.endswith(cand):
                return orig
    return None


def _resolve_humanoid_bones(arm_obj: bpy.types.Object) -> dict[str, str | None]:
    return {
        "root": _match_bone(arm_obj, ("hips", "root", "pelvis", "mixamorig:hips")),
        "spine_lower": _match_bone(arm_obj, ("spinelower", "spine", "abdomen")),
        "spine": _match_bone(arm_obj, ("spineupper", "spine2", "chest", "upperchest", "spine1", "spine")),
        "neck": _match_bone(arm_obj, ("neck", "neck1")),
        "head": _match_bone(arm_obj, ("head",)),
        "arm_r": _match_bone(arm_obj, ("upperarmr", "rightarm", "armr", "upperarm_r", "upper_arm.r", "r_upperarm", "shoulder.r")),
        "forearm_r": _match_bone(arm_obj, ("forearmr", "rightforearm", "forearm_r", "lower_arm.r", "r_forearm")),
        "hand_r": _match_bone(arm_obj, ("handr", "righthand", "hand_r")),
        "arm_l": _match_bone(arm_obj, ("upperarml", "leftarm", "arml", "upperarm_l", "upper_arm.l", "l_upperarm", "shoulder.l")),
        "forearm_l": _match_bone(arm_obj, ("forearml", "leftforearm", "forearm_l", "lower_arm.l", "l_forearm")),
        "hand_l": _match_bone(arm_obj, ("handl", "lefthand", "hand_l")),
        "leg_r": _match_bone(arm_obj, ("legr", "rightupleg", "thigh_r")),
        "leg_l": _match_bone(arm_obj, ("legl", "leftupleg", "thigh_l")),
    }


def _find_chest_badge_position(mesh_objs: list[bpy.types.Object]) -> tuple[float, float, float]:
    """Raycast front-to-back (+Y -> -Y) onto upper-left open jacket lapel cleanly above bottom-right UI."""
    deps = bpy.context.evaluated_depsgraph_get()
    target_x, target_z = -0.135, 1.59
    best_y = None
    for obj in mesh_objs:
        if "badge" in obj.name.lower():
            continue
        mw_inv = obj.matrix_world.inverted()
        origin_w = Vector((target_x, 0.90, target_z))
        dir_w = Vector((0.0, -1.0, 0.0))
        origin_l = mw_inv @ origin_w
        dir_l = (mw_inv.to_3x3() @ dir_w).normalized()
        hit, loc_l, _norm_l, _idx = obj.evaluated_get(deps).ray_cast(origin_l, dir_l)
        if hit:
            loc_w = obj.matrix_world @ loc_l
            if best_y is None or loc_w.y > best_y:
                best_y = loc_w.y
    if best_y is None:
        return (-0.135, 0.145, 1.59)
    return (target_x, best_y + 0.012, target_z)


def _add_badge_prop(arm_obj: bpy.types.Object | None, mesh_objs: list[bpy.types.Object], spine_bone: str | None, col: bpy.types.Collection) -> bpy.types.Object:
    # Remove any old procedural badge if re-importing
    for obj in list(mesh_objs):
        if "badge1994dmercer" in obj.name.lower():
            mesh_objs.remove(obj)
            bpy.data.objects.remove(obj, do_unlink=True)

    pos = _find_chest_badge_position(mesh_objs)
    mat = _make_badge_material()
    # 1994 school district badge anchored on left lapel facing +Y
    badge = create_box("Badge1994DMercer", (0.064, 0.005, 0.096), pos, mat, bevel=0.001, rotation_euler=(0.04, 0.0, 0.10), col=col)

    # Map clean front UV onto the +Y face (vertices with local +Y front face)
    me = badge.data
    if not me.uv_layers:
        me.uv_layers.new(name="UVMap")
    uv_layer = me.uv_layers.active.data
    coords = [v.co for v in me.vertices]
    xs = [c.x for c in coords]
    zs = [c.z for c in coords]
    min_x, max_x = min(xs), max(xs)
    min_z, max_z = min(zs), max(zs)
    span_x = max(1e-4, max_x - min_x)
    span_z = max(1e-4, max_z - min_z)
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index
            co = me.vertices[vi].co
            uv_layer[li].uv = (1.0 - (co.x - min_x) / span_x, (co.z - min_z) / span_z)

    if arm_obj and spine_bone:
        vg = badge.vertex_groups.new(name=spine_bone)
        vg.add([v.index for v in me.vertices], 1.0, "REPLACE")
        mod = badge.modifiers.new(name="Armature", type="ARMATURE")
        mod.object = arm_obj
        badge.parent = arm_obj
        badge.matrix_parent_inverse = arm_obj.matrix_world.inverted()
    return badge


def _add_facial_horror_shape_keys(primary_mesh: bpy.types.Object, mins: Vector, maxs: Vector) -> list[str]:
    """Create 'JawOpen' (deep shrieking drop) and 'ScreamSplit' (vertical head fissure widening) morph targets."""
    me = primary_mesh.data
    if me.shape_keys is None:
        primary_mesh.shape_key_add(name="Basis", from_mix=False)
    for kname in ("JawOpen", "ScreamSplit"):
        if kname in me.shape_keys.key_blocks:
            primary_mesh.shape_key_remove(me.shape_keys.key_blocks[kname])

    jaw = primary_mesh.shape_key_add(name="JawOpen", from_mix=False)
    split = primary_mesh.shape_key_add(name="ScreamSplit", from_mix=False)

    h = max(0.5, maxs.z - mins.z)
    cx = (mins.x + maxs.x) * 0.5
    cy = (mins.y + maxs.y) * 0.5
    mw = primary_mesh.matrix_world
    mw_inv_rot = mw.to_3x3().inverted()

    jaw_moved = 0
    split_moved = 0
    for i, v in enumerate(me.vertices):
        wv = mw @ v.co
        rel_z = (wv.z - mins.z) / h
        dx = wv.x - cx

        # JawOpen: pull lower jaw/chin violently downward & slightly forward
        if 0.815 <= rel_z <= 0.898 and wv.y > cy + 0.006 and abs(dx) < 0.098:
            u_z = 1.0 - abs((rel_z - 0.855) / 0.044)
            u_x = 1.0 - abs(dx / 0.098)
            w = max(0.0, min(1.0, u_z)) * max(0.0, min(1.0, u_x))
            if w > 0.02:
                delta_w = Vector((0.0, 0.020 * w, -0.086 * w))
                jaw.data[i].co = v.co + (mw_inv_rot @ delta_w)
                jaw_moved += 1

        # ScreamSplit: widen vertical eyeless skull fissure & pull upper snarl upward
        if 0.865 <= rel_z <= 0.968 and wv.y > cy + 0.008 and 0.004 < abs(dx) < 0.110:
            u_z = 1.0 - abs((rel_z - 0.916) / 0.052)
            u_x = 1.0 - abs(dx / 0.110)
            w = max(0.0, min(1.0, u_z)) * max(0.0, min(1.0, u_x))
            if w > 0.02:
                side = 1.0 if dx > 0 else -1.0
                delta_w = Vector((side * 0.026 * w, 0.008 * w, 0.016 * w))
                split.data[i].co = v.co + (mw_inv_rot @ delta_w)
                split_moved += 1

    created: list[str] = []
    if jaw_moved > 0:
        created.append("JawOpen")
    if split_moved > 0:
        created.append("ScreamSplit")
    return created


def _probe_arm_forward_euler(
    arm_obj: bpy.types.Object,
    arm_bone_name: str,
    forearm_bone_name: str | None,
    hand_bone_name: str | None,
) -> tuple[tuple[float, float, float], tuple[float, float, float], list[float]]:
    """Find UpperArm + ForeArm Euler angles bringing the clawed HandR smoothly forward into the 48deg close-up FOV."""
    pb = arm_obj.pose.bones[arm_bone_name]
    probe_name = hand_bone_name or forearm_bone_name or arm_bone_name
    pb.rotation_mode = "XYZ"

    best_euler = (math.radians(82.0), 0.0, 0.0)
    best_tail = [0.0, 0.0, 0.0]
    best_score = -1e9
    angles_x = (-115.0, -90.0, -65.0, -40.0, 0.0, 40.0, 65.0, 90.0, 115.0)
    angles_y = (-50.0, -25.0, 0.0, 25.0, 50.0)
    angles_z = (-65.0, -40.0, 0.0, 40.0, 65.0)
    for ax in angles_x:
        for ay in angles_y:
            for az in angles_z:
                if ax == 0.0 and ay == 0.0 and az == 0.0:
                    continue
                cand = (math.radians(ax), math.radians(ay), math.radians(az))
                pb.rotation_euler = cand
                bpy.context.view_layer.update()
                eval_arm = arm_obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
                t = arm_obj.matrix_world @ eval_arm.pose.bones[probe_name].tail
                score = t.y * 3.1 - abs(t.x - 0.17) * 2.1 - abs(t.z - 1.60) * 2.5
                if score > best_score:
                    best_score = score
                    best_euler = cand
                    best_tail = [round(float(t.x), 3), round(float(t.y), 3), round(float(t.z), 3)]

    best_forearm = (0.0, 0.0, 0.0)
    if forearm_bone_name and forearm_bone_name in arm_obj.pose.bones:
        pb_f = arm_obj.pose.bones[forearm_bone_name]
        pb_f.rotation_mode = "XYZ"
        pb.rotation_euler = best_euler
        best_f_score = -1e9
        for axis in (0, 1, 2):
            for deg in (-38.0, -22.0, 22.0, 38.0):
                fc = [0.0, 0.0, 0.0]
                fc[axis] = math.radians(deg)
                pb_f.rotation_euler = tuple(fc)
                bpy.context.view_layer.update()
                t = arm_obj.matrix_world @ arm_obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones[probe_name].tail
                sc = t.y * 3.0 - abs(t.x - 0.14) * 2.0 - abs(t.z - 1.62) * 2.2
                if sc > best_f_score:
                    best_f_score = sc
                    best_forearm = tuple(fc)
                    best_tail = [round(float(t.x), 3), round(float(t.y), 3), round(float(t.z), 3)]
        pb_f.rotation_euler = (0.0, 0.0, 0.0)

    pb.rotation_euler = (0.0, 0.0, 0.0)
    return best_euler, best_forearm, best_tail


def _set_action_bezier(action: bpy.types.Action) -> None:
    if not hasattr(action, "fcurves"):
        return
    for fc in action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = "AUTO_CLAMPED"
            kp.handle_right_type = "AUTO_CLAMPED"


def _build_nla_animations(arm_obj: bpy.types.Object, bones: dict[str, str | None]) -> tuple[list[str], list[float]]:
    if not arm_obj.animation_data:
        arm_obj.animation_data_create()
    for tr in list(arm_obj.animation_data.nla_tracks):
        arm_obj.animation_data.nla_tracks.remove(tr)
    arm_obj.animation_data.action = None
    for act in list(bpy.data.actions):
        bpy.data.actions.remove(act)

    for pb in arm_obj.pose.bones:
        pb.rotation_mode = "XYZ"
        pb.rotation_euler = (0.0, 0.0, 0.0)

    def set_rot(bname: str | None, eul: tuple[float, float, float], frame: int) -> None:
        if not bname or bname not in arm_obj.pose.bones:
            return
        pb = arm_obj.pose.bones[bname]
        pb.rotation_euler = eul
        pb.keyframe_insert(data_path="rotation_euler", frame=frame)

    def push_track(name: str, act: bpy.types.Action) -> None:
        _set_action_bezier(act)
        tr = arm_obj.animation_data.nla_tracks.new()
        tr.name = name
        st = tr.strips.new(name, 1, act)
        st.name = name

    root = bones["root"]
    sp_lo = bones.get("spine_lower")
    spine = bones["spine"]
    neck = bones["neck"]
    head = bones["head"]
    arm_r = bones["arm_r"]
    forearm_r = bones["forearm_r"]
    hand_r = bones.get("hand_r")
    arm_l = bones["arm_l"]
    forearm_l = bones.get("forearm_l")
    hand_l = bones.get("hand_l")
    leg_l = bones.get("leg_l")
    leg_r = bones.get("leg_r")

    # 1. IdleStillness (144f seamless loop: deep breathing, creepy neck/head twitches, flexed arms & curling claws)
    idle = bpy.data.actions.new(name="IdleStillness")
    arm_obj.animation_data.action = idle
    idle_frames = [
        (1,   0.0,  0.0,  0.0,  0.0,  0.0,  0.0,  10.0, 8.0),
        (36,  1.2,  3.2, -2.0,  3.5, 11.0,  4.0,  18.0, 14.0),
        (72, -1.0,  4.5,  3.0, -5.0, -14.0, -3.5, 12.0, 18.0),
        (108, 1.5,  2.2, -2.5,  6.5, 15.0,  5.0,  22.0, 11.0),
        (144, 0.0,  0.0,  0.0,  0.0,  0.0,  0.0,  10.0, 8.0),
    ]
    for f, root_z, sp_x, sp_y, hd_x, hd_z, arm_z, elb_x, claw_x in idle_frames:
        set_rot(root, (0.0, math.radians(root_z), 0.0), f)
        set_rot(sp_lo, (math.radians(sp_x * 0.55), 0.0, math.radians(-root_z * 0.7)), f)
        set_rot(spine, (math.radians(sp_x), math.radians(sp_y), 0.0), f)
        set_rot(neck, (math.radians(hd_x * 0.5), 0.0, math.radians(hd_z * 0.45)), f)
        set_rot(head, (math.radians(hd_x), math.radians(-hd_z * 0.25), math.radians(hd_z)), f)
        set_rot(arm_r, (math.radians(6.0), 0.0, math.radians(-arm_z)), f)
        set_rot(forearm_r, (math.radians(elb_x), 0.0, math.radians(-8.0)), f)
        set_rot(hand_r, (math.radians(claw_x), 0.0, math.radians(-10.0)), f)
        set_rot(arm_l, (math.radians(-4.0), 0.0, math.radians(arm_z)), f)
        set_rot(forearm_l, (math.radians(elb_x * 0.9), 0.0, math.radians(8.0)), f)
        set_rot(hand_l, (math.radians(claw_x * 1.1), 0.0, math.radians(10.0)), f)
        set_rot(leg_l, (math.radians(sp_x * 0.4), 0.0, 0.0), f)
        set_rot(leg_r, (math.radians(-sp_x * 0.4), 0.0, 0.0), f)
    push_track("IdleStillness", idle)

    # 2. ShoulderGrab (64f: fluid multi-joint lunge, articulated elbow/claw grasp + screaming convulsion)
    grab = bpy.data.actions.new(name="ShoulderGrab")
    arm_obj.animation_data.action = grab
    reach_arm, reach_forearm, grab_tail = (
        _probe_arm_forward_euler(arm_obj, arm_r, forearm_r, hand_r)
        if arm_r
        else ((0.0, 0.0, 0.0), (0.0, 0.0, 0.0), [0.0, 0.0, 0.0])
    )
    for b in (root, sp_lo, spine, neck, head, arm_r, forearm_r, hand_r, arm_l, forearm_l, hand_l):
        set_rot(b, (0.0, 0.0, 0.0), 1)

    # Frame 18: right arm & elbow surge forward, torso hunches, left arm lifts menacingly
    set_rot(sp_lo, (math.radians(4.0), 0.0, 0.0), 18)
    set_rot(spine, (math.radians(8.0), math.radians(-6.0), 0.0), 18)
    set_rot(neck, (math.radians(7.0), 0.0, math.radians(6.0)), 18)
    set_rot(head, (math.radians(3.0), math.radians(4.0), math.radians(14.0)), 18)
    set_rot(arm_r, reach_arm, 18)
    set_rot(forearm_r, reach_forearm, 18)
    set_rot(hand_r, (math.radians(22.0), math.radians(10.0), math.radians(-14.0)), 18)
    set_rot(arm_l, (math.radians(26.0), 0.0, math.radians(18.0)), 18)
    set_rot(forearm_l, (math.radians(24.0), 0.0, math.radians(14.0)), 18)

    # Frame 38: predatory lean + claw curl squeeze
    set_rot(sp_lo, (math.radians(6.0), 0.0, 0.0), 38)
    set_rot(spine, (math.radians(11.0), math.radians(5.0), 0.0), 38)
    set_rot(neck, (math.radians(10.0), 0.0, math.radians(-8.0)), 38)
    set_rot(head, (math.radians(-4.0), math.radians(-7.0), math.radians(-12.0)), 38)
    set_rot(arm_r, reach_arm, 38)
    set_rot(forearm_r, reach_forearm, 38)
    set_rot(hand_r, (math.radians(36.0), math.radians(-12.0), math.radians(-20.0)), 38)
    set_rot(arm_l, (math.radians(34.0), 0.0, math.radians(22.0)), 38)
    set_rot(forearm_l, (math.radians(32.0), 0.0, math.radians(16.0)), 38)

    # Frame 64: full screaming surge into player's face
    set_rot(sp_lo, (math.radians(8.0), 0.0, 0.0), 64)
    set_rot(spine, (math.radians(14.0), 0.0, 0.0), 64)
    set_rot(neck, (math.radians(12.0), 0.0, math.radians(5.0)), 64)
    set_rot(head, (math.radians(-8.0), math.radians(8.0), math.radians(16.0)), 64)
    set_rot(arm_r, reach_arm, 64)
    set_rot(forearm_r, reach_forearm, 64)
    set_rot(hand_r, (math.radians(42.0), math.radians(14.0), math.radians(-18.0)), 64)
    set_rot(arm_l, (math.radians(40.0), 0.0, math.radians(24.0)), 64)
    set_rot(forearm_l, (math.radians(38.0), 0.0, math.radians(18.0)), 64)
    push_track("ShoulderGrab", grab)

    # 3. HeadSnap (32f: violent screaming thrash layered at peak close-up reveal)
    snap = bpy.data.actions.new(name="HeadSnap")
    arm_obj.animation_data.action = snap
    snap_keys = [
        (1, 0.0, 0.0, 10.0),
        (5, -11.0, 9.0, -26.0),
        (10, 8.0, -10.0, 24.0),
        (16, -9.0, 8.0, -20.0),
        (23, 6.0, -7.0, 18.0),
        (32, -6.0, 4.0, 14.0),
    ]
    for f, dx, dy, dz in snap_keys:
        set_rot(head, (math.radians(dx), math.radians(dy), math.radians(dz)), f)
        set_rot(neck, (math.radians(dx * 0.5), math.radians(dy * 0.35), math.radians(dz * 0.4)), f)
    push_track("HeadSnap", snap)

    arm_obj.animation_data.action = None
    for pb in arm_obj.pose.bones:
        pb.rotation_euler = (0.0, 0.0, 0.0)

    return ["IdleStillness", "ShoulderGrab", "HeadSnap"], grab_tail


def _downscale_large_images(max_color: int = 1536, max_other: int = 1024) -> int:
    """Shrink oversized embedded 4K AI textures so desktop browser GPU/network loads stay fast."""
    resized = 0
    color_imgs: set[str] = set()
    for mat in bpy.data.materials:
        if not mat.use_nodes or not mat.node_tree:
            continue
        for node in mat.node_tree.nodes:
            if node.type == "TEX_IMAGE" and getattr(node, "image", None):
                for out in node.outputs:
                    for link in out.links:
                        if "base color" in link.to_socket.name.lower() or "color" == link.to_socket.name.lower():
                            color_imgs.add(node.image.name)

    for img in bpy.data.images:
        if img.name == "Badge1994DMercer":
            continue
        w, h = img.size[0], img.size[1]
        if w <= 0 or h <= 0:
            continue
        limit = max_color if img.name in color_imgs else max_other
        if max(w, h) > limit:
            scale = limit / max(w, h)
            img.scale(max(64, int(w * scale)), max(64, int(h * scale)))
            resized += 1
        if not img.packed_file:
            try:
                img.pack()
            except Exception:
                pass
    return resized


def _detect_torso_half_x(mesh_obj: bpy.types.Object, height_m: float) -> float:
    """Detect A-pose ribcage/shoulder seam between central torso and angled arms."""
    verts = mesh_obj.data.vertices
    z_lo, z_hi = 0.50 * height_m, 0.72 * height_m
    bins = [0] * 16  # 2cm bins covering x in [0.10, 0.42]
    for v in verts:
        if z_lo <= v.co.z <= z_hi and 0.10 <= abs(v.co.x) < 0.42:
            b = int((abs(v.co.x) - 0.10) / 0.02)
            if 0 <= b < 16:
                bins[b] += 1
    # Find lowest-density valley bin between 0.16 (idx 3) and 0.30 (idx 10)
    min_idx = min(range(3, 11), key=lambda i: bins[i])
    val = 0.10 + (min_idx + 0.5) * 0.02
    return max(0.165, min(0.25, val))


def _build_auto_humanoid_rig(mesh_objs: list[bpy.types.Object], height_m: float, col: bpy.types.Collection) -> bpy.types.Object:
    """Create a 12-bone articulated horror armature & smooth blended vertex weights for an unrigged mesh."""
    primary = max(mesh_objs, key=lambda m: len(m.data.vertices))
    shoulder_x = _detect_torso_half_x(primary, height_m)

    def arm_tip(side: float) -> Vector:
        cands = [
            v.co for v in primary.data.vertices
            if (v.co.x * side) > (shoulder_x + 0.04) and 0.08 * height_m < v.co.z < 0.80 * height_m
        ]
        if not cands:
            return Vector((side * 0.58, 0.04, 0.38 * height_m))
        cands.sort(key=lambda c: c.x * side, reverse=True)
        top_slice = cands[: max(10, len(cands) // 25)]
        avg = Vector((0.0, 0.0, 0.0))
        for c in top_slice:
            avg += c
        return avg / len(top_slice)

    sh_r = Vector((shoulder_x * 0.94, 0.0, 0.75 * height_m))
    tip_r = arm_tip(1.0)
    elb_r = sh_r.lerp(tip_r, 0.44)
    wrs_r = sh_r.lerp(tip_r, 0.80)

    sh_l = Vector((-shoulder_x * 0.94, 0.0, 0.75 * height_m))
    tip_l = arm_tip(-1.0)
    elb_l = sh_l.lerp(tip_l, 0.44)
    wrs_l = sh_l.lerp(tip_l, 0.80)

    arm_data = bpy.data.armatures.new("SubstituteRig")
    arm_obj = bpy.data.objects.new("SubstituteArmature", arm_data)
    col.objects.link(arm_obj)

    select_only([arm_obj])
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones

    root = eb.new("Root")
    root.head = Vector((0.0, 0.0, 0.0))
    root.tail = Vector((0.0, 0.0, 0.44 * height_m))

    sp_lo = eb.new("SpineLower")
    sp_lo.head = Vector((0.0, 0.0, 0.44 * height_m))
    sp_lo.tail = Vector((0.0, 0.0, 0.62 * height_m))
    sp_lo.parent = root

    sp_up = eb.new("SpineUpper")
    sp_up.head = Vector((0.0, 0.0, 0.62 * height_m))
    sp_up.tail = Vector((0.0, 0.0, 0.78 * height_m))
    sp_up.parent = sp_lo

    neck = eb.new("Neck")
    neck.head = Vector((0.0, 0.0, 0.78 * height_m))
    neck.tail = Vector((0.0, 0.0, 0.84 * height_m))
    neck.parent = sp_up

    head = eb.new("Head")
    head.head = Vector((0.0, 0.0, 0.84 * height_m))
    head.tail = Vector((0.0, 0.0, 0.99 * height_m))
    head.parent = neck

    uarm_r = eb.new("UpperArmR")
    uarm_r.head = sh_r
    uarm_r.tail = elb_r
    uarm_r.parent = sp_up

    farm_r = eb.new("ForeArmR")
    farm_r.head = elb_r
    farm_r.tail = wrs_r
    farm_r.parent = uarm_r

    hnd_r = eb.new("HandR")
    hnd_r.head = wrs_r
    hnd_r.tail = tip_r
    hnd_r.parent = farm_r

    uarm_l = eb.new("UpperArmL")
    uarm_l.head = sh_l
    uarm_l.tail = elb_l
    uarm_l.parent = sp_up

    farm_l = eb.new("ForeArmL")
    farm_l.head = elb_l
    farm_l.tail = wrs_l
    farm_l.parent = uarm_l

    hnd_l = eb.new("HandL")
    hnd_l.head = wrs_l
    hnd_l.tail = tip_l
    hnd_l.parent = farm_l

    leg_l = eb.new("LegL")
    leg_l.head = Vector((-0.11, 0.0, 0.44 * height_m))
    leg_l.tail = Vector((-0.11, 0.0, 0.04 * height_m))
    leg_l.parent = root

    leg_r = eb.new("LegR")
    leg_r.head = Vector((0.11, 0.0, 0.44 * height_m))
    leg_r.tail = Vector((0.11, 0.0, 0.04 * height_m))
    leg_r.parent = root

    bpy.ops.object.mode_set(mode="OBJECT")

    bone_names = (
        "Root", "SpineLower", "SpineUpper", "Neck", "Head",
        "UpperArmR", "ForeArmR", "HandR",
        "UpperArmL", "ForeArmL", "HandL",
        "LegL", "LegR",
    )
    vec_r = tip_r - sh_r
    len_sq_r = max(1e-6, vec_r.length_squared)
    vec_l = tip_l - sh_l
    len_sq_l = max(1e-6, vec_l.length_squared)

    def weight_arm(vidx: int, vco: Vector, dist_in: float, u_val: float, sp_name: str, ua: str, fa: str, ha: str, vgs: dict) -> None:
        t_sh = min(1.0, dist_in / 0.08)
        if u_val < 0.40:
            vgs[ua].add([vidx], t_sh, "REPLACE")
            if t_sh < 1.0:
                vgs[sp_name].add([vidx], 1.0 - t_sh, "REPLACE")
        elif u_val < 0.48:
            te = (u_val - 0.40) / 0.08
            vgs[fa].add([vidx], te * t_sh, "REPLACE")
            vgs[ua].add([vidx], (1.0 - te) * t_sh, "REPLACE")
            if t_sh < 1.0:
                vgs[sp_name].add([vidx], 1.0 - t_sh, "REPLACE")
        elif u_val < 0.76:
            vgs[fa].add([vidx], 1.0, "REPLACE")
        elif u_val < 0.84:
            tw = (u_val - 0.76) / 0.08
            vgs[ha].add([vidx], tw, "REPLACE")
            vgs[fa].add([vidx], 1.0 - tw, "REPLACE")
        else:
            vgs[ha].add([vidx], 1.0, "REPLACE")

    for m_obj in mesh_objs:
        me = m_obj.data
        vgs = {name: (m_obj.vertex_groups.get(name) or m_obj.vertex_groups.new(name=name)) for name in bone_names}
        for v in me.vertices:
            x, z = v.co.x, v.co.z
            rz = z / height_m
            if rz >= 0.84:
                t = min(1.0, (rz - 0.84) / 0.03)
                vgs["Head"].add([v.index], t, "REPLACE")
                if t < 1.0:
                    vgs["Neck"].add([v.index], 1.0 - t, "REPLACE")
            elif rz >= 0.78:
                t = (rz - 0.78) / 0.06
                vgs["Neck"].add([v.index], t, "REPLACE")
                vgs["SpineUpper"].add([v.index], 1.0 - t, "REPLACE")
            elif x >= shoulder_x and 0.06 <= rz < 0.795:
                u = max(0.0, min(1.0, (v.co - sh_r).dot(vec_r) / len_sq_r))
                weight_arm(v.index, v.co, x - shoulder_x, u, "SpineUpper", "UpperArmR", "ForeArmR", "HandR", vgs)
            elif x <= -shoulder_x and 0.06 <= rz < 0.795:
                u = max(0.0, min(1.0, (v.co - sh_l).dot(vec_l) / len_sq_l))
                weight_arm(v.index, v.co, -x - shoulder_x, u, "SpineUpper", "UpperArmL", "ForeArmL", "HandL", vgs)
            elif rz >= 0.62:
                t = min(1.0, (rz - 0.62) / 0.05)
                vgs["SpineUpper"].add([v.index], t, "REPLACE")
                if t < 1.0:
                    vgs["SpineLower"].add([v.index], 1.0 - t, "REPLACE")
            elif rz >= 0.44:
                t = min(1.0, (rz - 0.44) / 0.06)
                vgs["SpineLower"].add([v.index], t, "REPLACE")
                if t < 1.0:
                    vgs["Root"].add([v.index], 1.0 - t, "REPLACE")
            elif rz >= 0.06:
                leg_name = "LegR" if x >= 0 else "LegL"
                t_waist = min(1.0, (0.44 - rz) / 0.06)
                vgs[leg_name].add([v.index], t_waist, "REPLACE")
                if t_waist < 1.0:
                    vgs["Root"].add([v.index], 1.0 - t_waist, "REPLACE")
            else:
                vgs["Root"].add([v.index], 1.0, "REPLACE")

        mod = m_obj.modifiers.new(name="Armature", type="ARMATURE")
        mod.object = arm_obj
        m_obj.parent = arm_obj
        m_obj.matrix_parent_inverse = arm_obj.matrix_world.inverted()

    return arm_obj


def _auto_orient_to_plus_y(mesh_objs: list[bpy.types.Object], norm: bpy.types.Object, flip_front: bool, rotate_z_deg: float | None) -> None:
    """Align unrigged/custom sculpt so arm span lies along X and front faces Blender +Y (glTF -Z)."""
    if rotate_z_deg is not None:
        norm.rotation_euler = (0.0, 0.0, math.radians(rotate_z_deg + (180.0 if flip_front else 0.0)))
        bpy.context.view_layer.update()
        return

    mins, maxs = _world_bounds(mesh_objs)
    span_x = maxs.x - mins.x
    span_y = maxs.y - mins.y
    rot_z = 0.0
    if span_y > span_x * 1.25:
        rot_z = math.pi * 0.5
        norm.rotation_euler = (0.0, 0.0, rot_z)
        bpy.context.view_layer.update()

    # Check foot/toe overhang along Y (toes point in front direction relative to ankles)
    primary = max(mesh_objs, key=lambda m: len(m.data.vertices))
    mw = primary.matrix_world
    mins, maxs = _world_bounds(mesh_objs)
    h = max(0.1, maxs.z - mins.z)
    toe_ys: list[float] = []
    ankle_ys: list[float] = []
    step = max(1, len(primary.data.vertices) // 6000)
    for idx in range(0, len(primary.data.vertices), step):
        v = primary.data.vertices[idx]
        wz = (mw @ v.co).z
        rz = (wz - mins.z) / h
        wy = (mw @ v.co).y
        if 0.0 <= rz <= 0.055:
            toe_ys.append(wy)
        elif 0.09 <= rz <= 0.16:
            ankle_ys.append(wy)
    if toe_ys and ankle_ys:
        avg_toe_y = sum(toe_ys) / len(toe_ys)
        avg_ankle_y = sum(ankle_ys) / len(ankle_ys)
        if avg_toe_y < avg_ankle_y - 0.008:
            rot_z += math.pi

    if flip_front:
        rot_z += math.pi
    norm.rotation_euler = (0.0, 0.0, rot_z)
    bpy.context.view_layer.update()


def import_custom_substitute(
    input_path: str,
    output_path: str,
    flip_front: bool = False,
    max_tris: int = 28000,
    rotate_z_deg: float | None = None,
) -> dict:
    reset_scene()
    col = ensure_collection("the_substitute")

    ext = os.path.splitext(input_path)[1].lower()
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=input_path)
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=input_path)
    else:
        raise ValueError(f"Unsupported custom character format: {ext} (expected .glb or .fbx)")

    scene_objs = list(bpy.context.scene.objects)
    for o in scene_objs:
        link_to_collection(o, col)

    arm_objs = [o for o in scene_objs if o.type == "ARMATURE"]
    arm_obj = arm_objs[0] if arm_objs else None
    custom_bone_shapes = (
        {pb.custom_shape for pb in arm_obj.pose.bones if pb.custom_shape is not None}
        if arm_obj
        else set()
    )
    mesh_objs = [o for o in scene_objs if o.type == "MESH" and o not in custom_bone_shapes]
    if not mesh_objs:
        raise RuntimeError(f"No mesh objects found in {input_path}")

    # Normalize orientation, towering ~2.16m height, & bottom-center pivot via top-level parent wrapper
    target_height = 2.16
    roots = [o for o in scene_objs if o.parent is None]
    norm = bpy.data.objects.new("SubstituteNormRoot", None)
    col.objects.link(norm)
    for r in roots:
        r.parent = norm
        r.matrix_parent_inverse = Matrix.Identity(4)

    _auto_orient_to_plus_y(mesh_objs, norm, flip_front=flip_front, rotate_z_deg=rotate_z_deg)

    mins, maxs = _world_bounds(mesh_objs)
    cur_h = max(0.05, maxs.z - mins.z)
    scale = target_height / cur_h
    norm.scale = (scale, scale, scale)
    bpy.context.view_layer.update()

    mins, maxs = _world_bounds(mesh_objs)
    norm.location = Vector((
        -((mins.x + maxs.x) * 0.5),
        -((mins.y + maxs.y) * 0.5),
        -mins.z,
    ))
    bpy.context.view_layer.update()

    # Clear all parents (including imported Tripo/glTF helper empties) while preserving world transforms
    to_unparent = ([arm_obj] if arm_obj else []) + mesh_objs
    select_only(to_unparent)
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    bpy.data.objects.remove(norm, do_unlink=True)
    for empty in [o for o in list(bpy.context.scene.objects) if o.type == "EMPTY"]:
        bpy.data.objects.remove(empty, do_unlink=True)
    bpy.context.view_layer.update()

    # For unrigged AI sculpts, apply transforms squarely to mesh geometry before decimation/rigging
    if arm_obj is None:
        select_only(mesh_objs)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        bpy.context.view_layer.update()

    # Check triangle budget & decimate high-poly AI sculpt BEFORE adding shape keys & skin weights
    from common import count_triangles  # noqa: E402

    total_tris = sum(count_triangles(m) for m in mesh_objs)
    if total_tris > max_tris:
        primary = max(mesh_objs, key=count_triangles)
        ratio = max(0.005, min(0.95, (max_tris - 1200) / max(1, total_tris)))
        dec = primary.modifiers.new(name="DesktopDecimate", type="DECIMATE")
        dec.ratio = ratio
        dec.use_collapse_triangulate = True
        select_only([primary])
        bpy.ops.object.modifier_apply(modifier=dec.name)
        total_tris = sum(count_triangles(m) for m in mesh_objs)

    resized_imgs = _downscale_large_images()

    mins, maxs = _world_bounds(mesh_objs)
    actual_h = max(0.5, float(maxs.z - mins.z))
    if arm_obj is None:
        arm_obj = _build_auto_humanoid_rig(mesh_objs, actual_h, col)

    primary_mesh = max(mesh_objs, key=lambda m: len(m.data.vertices))
    shape_keys = _add_facial_horror_shape_keys(primary_mesh, mins, maxs)

    bones = _resolve_humanoid_bones(arm_obj)
    badge = _add_badge_prop(arm_obj, mesh_objs, bones.get("spine"), col)
    mesh_objs.append(badge)

    anim_names, grab_tail = _build_nla_animations(arm_obj, bones)

    bpy.context.scene.frame_start = 1
    bpy.context.scene.frame_end = 144

    export_objs = [arm_obj] + mesh_objs
    select_only(export_objs)
    raw_kwargs = {
        "filepath": output_path,
        "export_format": "GLB",
        "use_selection": True,
        "export_yup": True,
        "export_apply": False,
        "export_skins": True,
        "export_morph": True,
        "export_morph_normal": True,
        "export_normals": True,
        "export_animations": len(anim_names) > 0,
        "export_draco_mesh_compression_enable": True,
        "export_draco_mesh_compression_level": 6,
    }
    valid_props = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    safe_kwargs = {k: v for k, v in raw_kwargs.items() if k in valid_props}
    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    try:
        bpy.ops.export_scene.gltf(**safe_kwargs)
    except Exception:
        # Fallback if Draco conflicts with morph/skin on a given Blender build
        safe_kwargs.pop("export_draco_mesh_compression_enable", None)
        safe_kwargs.pop("export_draco_mesh_compression_level", None)
        bpy.ops.export_scene.gltf(**safe_kwargs)

    report = {
        "input": input_path,
        "output": output_path,
        "tris": sum(count_triangles(m) for m in mesh_objs),
        "bytes": os.path.getsize(output_path),
        "height_m": round(actual_h, 3),
        "resized_images": resized_imgs,
        "joints": len(arm_obj.data.bones),
        "shape_keys": shape_keys,
        "badge_attached": badge.name,
        "arm_grab_tail": grab_tail,
        "animations": anim_names,
        "matched_bones": {k: v for k, v in bones.items() if v is not None},
    }
    print("SUBSTITUTE_IMPORT_REPORT:", json.dumps(report, indent=2))
    return report


def _parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description="Import custom realistic Substitute into Blender 5.3 & export GLB")
    parser.add_argument("--input", default=None, help="Path to raw .glb/.fbx")
    parser.add_argument("--output", default=os.path.join(ROOT_DIR, "public", "assets", "models", "the_substitute.glb"))
    parser.add_argument("--flip-front", action="store_true", help="Rotate character 180deg around Z before exporting")
    parser.add_argument("--rotate-z", type=float, default=None, help="Explicit Z rotation in degrees before exporting")
    parser.add_argument("--max-tris", type=int, default=28000)
    return parser.parse_args(argv)


if __name__ == "__main__":
    args = _parse_args()
    inp = args.input
    if inp is None:
        for cand in (
            os.path.join(ROOT_DIR, "assets", "custom", "the_substitute_raw.glb"),
            os.path.join(ROOT_DIR, "assets", "custom", "the_substitute_raw.fbx"),
        ):
            if os.path.exists(cand):
                inp = cand
                break
    if not inp or not os.path.exists(inp):
        raise FileNotFoundError(
            "No custom Substitute file found. Drop assets/custom/the_substitute_raw.glb (or .fbx) first, or pass --input <file>."
        )
    import_custom_substitute(
        inp,
        args.output,
        flip_front=args.flip_front,
        max_tris=args.max_tris,
        rotate_z_deg=args.rotate_z,
    )

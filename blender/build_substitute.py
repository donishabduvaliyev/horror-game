"""Build THE SUBSTITUTE rigged horror entity (~2.14m gaunt figure with overcoat, crooked glasses, hollow eye sockets, chalk-dusted 5-finger hands, and IdleStillness + ShoulderGrab NLA clips)."""
from __future__ import annotations

import math
import os
import bpy
from mathutils import Vector

from common import (
    reset_scene,
    ensure_collection,
    make_pbr_material,
    create_box,
    create_cylinder,
    create_tapered_cylinder,
    create_uv_sphere,
    join_objects,
    set_origin_bottom_center,
    select_only,
    validate_and_export_glb,
)


def _assign_group(objs: list, group_name: str) -> list:
    """Assign all vertices of each part object to a named bone group before joining."""
    for obj in objs:
        vg = obj.vertex_groups.get(group_name) or obj.vertex_groups.new(name=group_name)
        indices = [v.index for v in obj.data.vertices]
        if indices:
            vg.add(indices, 1.0, "REPLACE")
    return objs


def _add_hand(parts: list, side: int, x_wrist: float, y_wrist: float, z_wrist: float, mats: dict, col) -> None:
    """Build slender gaunt palm + 5 articulated elongated fingers tipped with white chalk dust."""
    parts.append(
        create_box(
            f"palm_{side}",
            (0.022, 0.068, 0.092),
            (x_wrist, y_wrist + 0.008, z_wrist - 0.046),
            mats["skin"],
            bevel=0.003,
            col=col,
        )
    )
    # Four long slender fingers + thumb
    finger_specs = [
        (-0.002, -0.020, 0.098, 0.0),
        (0.001, -0.006, 0.112, 0.04),
        (0.002, 0.009, 0.106, 0.06),
        (0.003, 0.023, 0.088, 0.08),
    ]
    for i, (dx, dy, flen, curl) in enumerate(finger_specs):
        fx = x_wrist + side * (0.004 + abs(dx))
        fy = y_wrist + 0.010 + dy
        fz = z_wrist - 0.090 - flen * 0.45
        parts.append(
            create_tapered_cylinder(
                f"finger_{side}_{i}",
                0.0055,
                0.0032,
                flen,
                (fx, fy, fz),
                mats["skin"],
                segments=6,
                rotation_euler=(curl, -side * 0.06, 0),
                col=col,
            )
        )
        # Faint white chalk dust stained on fingertips
        parts.append(
            create_uv_sphere(
                f"chalk_tip_{side}_{i}",
                0.0042,
                (0.9, 0.9, 1.3),
                (fx, fy + 0.002, fz - flen * 0.46),
                mats["chalk_dust"],
                u_segments=6,
                v_segments=4,
                col=col,
            )
        )

    # Thumb angled slightly forward
    parts.append(
        create_tapered_cylinder(
            f"thumb_{side}",
            0.0065,
            0.0038,
            0.064,
            (x_wrist - side * 0.008, y_wrist + 0.040, z_wrist - 0.056),
            mats["skin"],
            segments=6,
            rotation_euler=(-0.38, side * 0.18, 0),
            col=col,
        )
    )


def build_substitute(out_dir: str) -> dict:
    """Construct The Substitute with uncanny facial hollows, glasses, coat, chalk hands, 5-bone rig, and two NLA clips."""
    reset_scene()
    col = ensure_collection("the_substitute")

    mats = {
        "cardigan": make_pbr_material("SubOvercoat", (0.085, 0.085, 0.095, 1.0), roughness=0.86),
        "lapel": make_pbr_material("SubLapel", (0.065, 0.065, 0.075, 1.0), roughness=0.82),
        "shirt": make_pbr_material("SubShirt", (0.30, 0.29, 0.25, 1.0), roughness=0.76),
        "tie": make_pbr_material("SubTie", (0.035, 0.035, 0.045, 1.0), roughness=0.68),
        "trousers": make_pbr_material("SubTrousers", (0.048, 0.048, 0.058, 1.0), roughness=0.80),
        "skin": make_pbr_material("SubSkinGaunt", (0.26, 0.23, 0.21, 1.0), roughness=0.84),
        "cheek_shadow": make_pbr_material("SubCheekShadow", (0.15, 0.13, 0.125, 1.0), roughness=0.92),
        "socket_dark": make_pbr_material("SubSocketShadow", (0.02, 0.018, 0.02, 1.0), roughness=0.95),
        "eye_catch": make_pbr_material(
            "SubEyeCatch",
            (0.62, 0.60, 0.54, 1.0),
            roughness=0.12,
            metallic=0.2,
            emission_color=(0.35, 0.36, 0.32, 1.0),
            emission_strength=0.45,
        ),
        "hair": make_pbr_material("SubHair", (0.05, 0.045, 0.045, 1.0), roughness=0.88),
        "shoes": make_pbr_material("SubShoes", (0.03, 0.03, 0.035, 1.0), roughness=0.34),
        "button": make_pbr_material("SubButton", (0.025, 0.025, 0.025, 1.0), roughness=0.35),
        "wire": make_pbr_material("SubGlassesWire", (0.20, 0.19, 0.15, 1.0), roughness=0.32, metallic=0.85),
        "lens_dark": make_pbr_material("SubLensDark", (0.02, 0.025, 0.03, 1.0), roughness=0.10, metallic=0.25),
        "lens_pale": make_pbr_material("SubLensPale", (0.18, 0.22, 0.21, 1.0), roughness=0.12, metallic=0.25),
        "badge_card": make_pbr_material("SubBadge1994", (0.76, 0.72, 0.60, 1.0), roughness=0.65),
        "chalk_dust": make_pbr_material("SubChalkDust", (0.82, 0.82, 0.78, 1.0), roughness=0.94),
    }

    root_parts = _assign_group(
        [
            # Tapered worn leather shoes, elongated trousers & lower coat skirt
            create_uv_sphere("shoe_l", 0.054, (0.95, 2.35, 0.65), (-0.105, 0.05, 0.035), mats["shoes"], u_segments=10, v_segments=6, col=col),
            create_uv_sphere("shoe_r", 0.054, (0.95, 2.35, 0.65), (0.105, 0.05, 0.035), mats["shoes"], u_segments=10, v_segments=6, col=col),
            create_tapered_cylinder("calf_l", 0.050, 0.066, 0.48, (-0.105, 0.0, 0.30), mats["trousers"], segments=10, col=col),
            create_tapered_cylinder("calf_r", 0.050, 0.066, 0.48, (0.105, 0.0, 0.30), mats["trousers"], segments=10, col=col),
            create_tapered_cylinder("thigh_l", 0.066, 0.086, 0.50, (-0.105, 0.0, 0.78), mats["trousers"], segments=10, col=col),
            create_tapered_cylinder("thigh_r", 0.066, 0.086, 0.50, (0.105, 0.0, 0.78), mats["trousers"], segments=10, col=col),
            create_uv_sphere("pelvis", 0.15, (1.05, 0.58, 0.65), (0.0, 0.0, 1.05), mats["trousers"], u_segments=12, v_segments=8, col=col),
            create_box("skirt_back", (0.42, 0.14, 0.44), (0.0, -0.072, 0.82), mats["cardigan"], bevel=0.012, col=col),
            create_box("skirt_l", (0.145, 0.19, 0.44), (-0.132, 0.015, 0.82), mats["cardigan"], bevel=0.012, col=col),
            create_box("skirt_r", (0.145, 0.19, 0.44), (0.132, 0.015, 0.82), mats["cardigan"], bevel=0.012, col=col),
        ],
        "Root",
    )

    spine_parts = [
        # Slim dingy inner torso & crooked tie inside narrowed overcoat V-opening
        create_tapered_cylinder("torso", 0.125, 0.145, 0.60, (0.0, 0.025, 1.42), mats["shirt"], segments=12, col=col),
        create_box("tie", (0.038, 0.014, 0.36), (0.008, 0.155, 1.46), mats["tie"], bevel=0.003, rotation_euler=(0, 0, -0.05), col=col),

        # Full wrapping 1980s long institutional overcoat (narrow V-neck so coat lapels frame tie & badge)
        create_box("coat_back", (0.40, 0.17, 0.72), (0.0, -0.068, 1.38), mats["cardigan"], bevel=0.016, col=col),
        create_box("coat_l", (0.175, 0.21, 0.72), (-0.105, 0.025, 1.38), mats["cardigan"], bevel=0.014, col=col),
        create_box("coat_r", (0.175, 0.21, 0.72), (0.105, 0.025, 1.38), mats["cardigan"], bevel=0.014, col=col),
        create_box("coat_belt", (0.41, 0.26, 0.042), (0.0, -0.01, 1.07), mats["lapel"], bevel=0.004, col=col),
        create_box("coat_collar_back", (0.20, 0.04, 0.11), (0.0, -0.095, 1.76), mats["lapel"], bevel=0.005, col=col),
        create_box("lapel_l", (0.055, 0.028, 0.26), (-0.075, 0.132, 1.60), mats["lapel"], bevel=0.004, rotation_euler=(0, 0.18, 0), col=col),
        create_box("lapel_r", (0.055, 0.028, 0.26), (0.075, 0.132, 1.60), mats["lapel"], bevel=0.004, rotation_euler=(0, -0.18, 0), col=col),
        create_uv_sphere("shoulder_l", 0.076, (1.1, 0.9, 0.85), (-0.215, 0.0, 1.69), mats["cardigan"], u_segments=10, v_segments=6, col=col),
        create_uv_sphere("shoulder_r", 0.076, (1.1, 0.9, 0.85), (0.215, 0.0, 1.69), mats["cardigan"], u_segments=10, v_segments=6, col=col),

        # Lanyard cord & 1994 laminated Staff ID badge on left chest
        create_box("lanyard_l", (0.010, 0.008, 0.24), (-0.065, 0.140, 1.56), mats["tie"], bevel=0.001, rotation_euler=(0, 0.14, 0), col=col),
        create_box("staff_badge", (0.058, 0.008, 0.082), (-0.088, 0.145, 1.40), mats["badge_card"], bevel=0.002, rotation_euler=(0.04, 0.0, 0.12), col=col),
    ]
    for bz in (1.52, 1.40, 1.28):
        spine_parts.append(create_box(f"btn_{bz}", (0.016, 0.012, 0.016), (-0.045, 0.132, bz), mats["button"], bevel=0.002, col=col))
    _assign_group(spine_parts, "Spine")

    head_parts = _assign_group(
        [
            # Gaunt neck & hollowed horror face (~2.10m crown)
            create_tapered_cylinder("neck", 0.054, 0.044, 0.12, (0.0, 0.01, 1.78), mats["skin"], segments=12, col=col),
            create_uv_sphere("head_ovoid", 0.100, (0.82, 1.00, 1.32), (0.0, 0.018, 1.945), mats["skin"], u_segments=16, v_segments=12, col=col),
            create_uv_sphere("hair_crown", 0.104, (0.86, 1.04, 0.88), (0.0, -0.005, 2.005), mats["hair"], u_segments=14, v_segments=8, col=col),
            create_box("brow_ridge", (0.125, 0.032, 0.022), (0.0, 0.104, 1.977), mats["skin"], bevel=0.006, col=col),
            create_box("nose_bridge", (0.020, 0.028, 0.055), (0.0, 0.114, 1.935), mats["skin"], bevel=0.004, col=col),
            create_box("mouth_crease", (0.044, 0.008, 0.0035), (0.0, 0.096, 1.878), mats["cheek_shadow"], bevel=0.001, rotation_euler=(0, 0.03, 0), col=col),

            # Deep sunken eye sockets + pinpoint pale gaze catches + subtle gaunt cheek hollows
            create_uv_sphere("socket_l", 0.022, (1.05, 0.55, 0.82), (-0.034, 0.102, 1.957), mats["socket_dark"], u_segments=10, v_segments=8, col=col),
            create_uv_sphere("socket_r", 0.022, (1.05, 0.55, 0.82), (0.034, 0.102, 1.957), mats["socket_dark"], u_segments=10, v_segments=8, col=col),
            create_uv_sphere("eye_dot_l", 0.0045, (1.0, 1.0, 1.0), (-0.034, 0.108, 1.958), mats["eye_catch"], u_segments=6, v_segments=4, col=col),
            create_uv_sphere("eye_dot_r", 0.0045, (1.0, 1.0, 1.0), (0.034, 0.108, 1.958), mats["eye_catch"], u_segments=6, v_segments=4, col=col),
            create_uv_sphere("cheek_l", 0.024, (0.7, 0.5, 1.3), (-0.048, 0.080, 1.905), mats["cheek_shadow"], u_segments=8, v_segments=6, col=col),
            create_uv_sphere("cheek_r", 0.024, (0.7, 0.5, 1.3), (0.048, 0.080, 1.905), mats["cheek_shadow"], u_segments=8, v_segments=6, col=col),

            # Crooked 1980s wire-rimmed glasses (aged dark brass & smoky reflective glass)
            create_box("glass_bridge", (0.022, 0.006, 0.005), (0.0, 0.114, 1.959), mats["wire"], bevel=0.001, rotation_euler=(0, 0.08, 0), col=col),
            create_box("glass_rim_l", (0.042, 0.007, 0.034), (-0.035, 0.113, 1.961), mats["wire"], bevel=0.001, rotation_euler=(0, 0.08, 0), col=col),
            create_box("glass_rim_r", (0.042, 0.007, 0.034), (0.035, 0.113, 1.956), mats["wire"], bevel=0.001, rotation_euler=(0, 0.08, 0), col=col),
            create_box("lens_l", (0.034, 0.009, 0.026), (-0.035, 0.114, 1.961), mats["lens_dark"], bevel=0.001, rotation_euler=(0, 0.08, 0), col=col),
            create_box("lens_r", (0.034, 0.009, 0.026), (0.035, 0.114, 1.956), mats["lens_pale"], bevel=0.001, rotation_euler=(0, 0.08, 0), col=col),
            create_box("temple_l", (0.004, 0.115, 0.004), (-0.056, 0.056, 1.961), mats["wire"], bevel=0.001, col=col),
            create_box("temple_r", (0.004, 0.115, 0.004), (0.056, 0.056, 1.956), mats["wire"], bevel=0.001, col=col),
        ],
        "Head",
    )

    arm_l_parts = [
        create_tapered_cylinder("uarm_l", 0.052, 0.044, 0.39, (-0.248, 0.0, 1.50), mats["cardigan"], segments=10, col=col),
        create_tapered_cylinder("farm_l", 0.044, 0.036, 0.39, (-0.252, 0.022, 1.13), mats["cardigan"], segments=10, rotation_euler=(0.08, 0, 0), col=col),
        create_cylinder("cuff_chalk_l", 0.037, 0.022, (-0.254, 0.036, 0.945), mats["chalk_dust"], segments=10, col=col),
    ]
    _add_hand(arm_l_parts, -1, -0.255, 0.040, 0.935, mats, col)
    _assign_group(arm_l_parts, "ArmL")

    arm_r_parts = [
        create_tapered_cylinder("uarm_r", 0.052, 0.044, 0.39, (0.248, 0.0, 1.50), mats["cardigan"], segments=10, col=col),
        create_tapered_cylinder("farm_r", 0.044, 0.036, 0.39, (0.252, 0.022, 1.13), mats["cardigan"], segments=10, rotation_euler=(0.08, 0, 0), col=col),
        create_cylinder("cuff_chalk_r", 0.037, 0.022, (0.254, 0.036, 0.945), mats["chalk_dust"], segments=10, col=col),
    ]
    _add_hand(arm_r_parts, 1, 0.255, 0.040, 0.935, mats, col)
    _assign_group(arm_r_parts, "ArmR")

    parts = root_parts + spine_parts + head_parts + arm_l_parts + arm_r_parts

    mesh_obj = join_objects("TheSubstituteMesh", parts, col=col)
    set_origin_bottom_center(mesh_obj)

    arm_data = bpy.data.armatures.new("SubstituteRig")
    arm_obj = bpy.data.objects.new("SubstituteArmature", arm_data)
    col.objects.link(arm_obj)

    select_only([arm_obj])
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones

    root = eb.new("Root")
    root.head = Vector((0.0, 0.0, 0.0))
    root.tail = Vector((0.0, 0.0, 0.25))

    spine = eb.new("Spine")
    spine.head = Vector((0.0, 0.0, 1.04))
    spine.tail = Vector((0.0, 0.0, 1.74))
    spine.parent = root

    head = eb.new("Head")
    head.head = Vector((0.0, 0.0, 1.74))
    head.tail = Vector((0.0, 0.0, 2.08))
    head.parent = spine

    arm_r = eb.new("ArmR")
    arm_r.head = Vector((0.23, 0.0, 1.67))
    arm_r.tail = Vector((0.255, 0.04, 0.86))
    arm_r.roll = 0.0
    arm_r.parent = spine

    arm_l = eb.new("ArmL")
    arm_l.head = Vector((-0.23, 0.0, 1.67))
    arm_l.tail = Vector((-0.255, 0.04, 0.86))
    arm_l.roll = 0.0
    arm_l.parent = spine

    bpy.ops.object.mode_set(mode="OBJECT")

    mod = mesh_obj.modifiers.new(name="Armature", type="ARMATURE")
    mod.object = arm_obj
    mesh_obj.parent = arm_obj

    arm_obj.animation_data_create()

    # Clip 1: IdleStillness (subtle breathing stoop + uncanny head sway)
    idle_act = bpy.data.actions.new(name="IdleStillness")
    arm_obj.animation_data.action = idle_act
    pb_head = arm_obj.pose.bones["Head"]
    pb_spine = arm_obj.pose.bones["Spine"]
    pb_arm_r = arm_obj.pose.bones["ArmR"]
    pb_arm_l = arm_obj.pose.bones["ArmL"]
    for pb in (pb_head, pb_spine, pb_arm_r, pb_arm_l):
        pb.rotation_mode = "XYZ"

    for f, deg_x, deg_z, spine_x in ((1, 0.0, 0.0, 0.0), (60, 1.8, 1.5, 0.9), (120, 0.0, 0.0, 0.0)):
        pb_head.rotation_euler = (math.radians(deg_x), 0.0, math.radians(deg_z))
        pb_head.keyframe_insert(data_path="rotation_euler", frame=f)
        pb_spine.rotation_euler = (math.radians(spine_x), 0.0, 0.0)
        pb_spine.keyframe_insert(data_path="rotation_euler", frame=f)

    track_idle = arm_obj.animation_data.nla_tracks.new()
    track_idle.name = "IdleStillness"
    strip_idle = track_idle.strips.new("IdleStillness", 1, idle_act)
    strip_idle.name = "IdleStillness"

    # Clip 2: ShoulderGrab (verify positive vs negative X bone rotation raises ArmR forward toward +Y!)
    grab_act = bpy.data.actions.new(name="ShoulderGrab")
    arm_obj.animation_data.action = grab_act
    for pb in (pb_head, pb_spine, pb_arm_r, pb_arm_l):
        pb.rotation_euler = (0.0, 0.0, 0.0)

    # Probe both rotX (forward +Y) and rotZ/rotY inward angle so ArmR chalk-dusted hand sits cleanly inside 48deg FOV
    test_sign = 1.0
    pb_arm_r.rotation_euler = (math.radians(82.0), 0.0, 0.0)
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    if arm_obj.evaluated_get(deps).pose.bones["ArmR"].tail.y < 0.30:
        test_sign = -1.0

    best_reach = (math.radians(82.0 * test_sign), 0.0, math.radians(10.0))
    best_score = 999.0
    for deg_z in (-16.0, -10.0, -6.0, 6.0, 10.0, 16.0):
        for deg_y in (-10.0, 0.0, 10.0):
            cand = (math.radians(80.0 * test_sign), math.radians(deg_y), math.radians(deg_z))
            pb_arm_r.rotation_euler = cand
            bpy.context.view_layer.update()
            t = arm_obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).pose.bones["ArmR"].tail
            if t.y >= 0.55 and 1.45 <= t.z <= 1.70:
                score = abs(t.x - 0.14)
                if score < best_score:
                    best_score = score
                    best_reach = cand

    # Keyframe frame 1 (hanging) -> frame 16 (lunging arm forward + spine lean + head tilt) -> frame 40 (hold menacing reach)
    pb_arm_r.rotation_euler = (0.0, 0.0, 0.0)
    pb_spine.rotation_euler = (0.0, 0.0, 0.0)
    pb_head.rotation_euler = (0.0, 0.0, 0.0)
    pb_arm_r.keyframe_insert(data_path="rotation_euler", frame=1)
    pb_spine.keyframe_insert(data_path="rotation_euler", frame=1)
    pb_head.keyframe_insert(data_path="rotation_euler", frame=1)

    pb_arm_r.rotation_euler = best_reach
    pb_spine.rotation_euler = (math.radians(6.0), 0.0, 0.0)
    pb_head.rotation_euler = (math.radians(4.0), 0.0, math.radians(14.0))
    pb_arm_r.keyframe_insert(data_path="rotation_euler", frame=16)
    pb_spine.keyframe_insert(data_path="rotation_euler", frame=16)
    pb_head.keyframe_insert(data_path="rotation_euler", frame=16)

    pb_arm_r.rotation_euler = best_reach
    pb_spine.rotation_euler = (math.radians(6.0), 0.0, 0.0)
    pb_head.rotation_euler = (math.radians(4.0), 0.0, math.radians(16.0))
    pb_arm_r.keyframe_insert(data_path="rotation_euler", frame=40)
    pb_spine.keyframe_insert(data_path="rotation_euler", frame=40)
    pb_head.keyframe_insert(data_path="rotation_euler", frame=40)

    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    reach_tail = arm_obj.evaluated_get(deps).pose.bones["ArmR"].tail
    reach_tail_y = reach_tail.y
    assert reach_tail_y > 0.55, f"ArmR ShoulderGrab failed forward check: tail={tuple(round(c, 3) for c in reach_tail)}"

    track_grab = arm_obj.animation_data.nla_tracks.new()
    track_grab.name = "ShoulderGrab"
    strip_grab = track_grab.strips.new("ShoulderGrab", 1, grab_act)
    strip_grab.name = "ShoulderGrab"

    arm_obj.animation_data.action = None
    bpy.context.scene.frame_start = 1
    bpy.context.scene.frame_end = 120

    out_path = os.path.join(out_dir, "the_substitute.glb")
    res = validate_and_export_glb(out_path, [arm_obj, mesh_obj], max_tris=9500, has_animations=True)
    res["arm_reach_tail"] = [round(float(c), 3) for c in reach_tail]
    return {"the_substitute": res}
